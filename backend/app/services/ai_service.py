"""AI Provider Abstraction Layer — Centralized AI Service.

Provides a unified interface for all AI operations across the Profound IQ AI Tutor.
Supports multiple providers (OpenAI, Azure, Anthropic, local), model selection,
token/cost tracking, retry with exponential backoff, timeouts, structured outputs,
and prompt versioning.

All AI modules (tutor, assessment, teaching studio, course generator, guidance)
use this single service — no duplicate AI integration logic.
"""

import asyncio
import json
import time
import uuid
from datetime import datetime, timezone
from typing import Any, AsyncGenerator, Dict, List, Optional, Union
from urllib.parse import urljoin

import httpx
from openai import AsyncOpenAI, APIError, APITimeoutError, RateLimitError
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import SessionLocal
from app.models import (
    AiProvider,
    AiModel,
    AiGovernanceLog,
    InsertAiGovernanceLog,
)
from app.dependencies import get_current_user_openid

settings = get_settings()


# ===== Data Models =====

class ModelConfig(BaseModel):
    """Configuration for a specific AI model."""
    provider: str
    model_name: str
    model_type: str = "chat"
    max_tokens: int = 4096
    temperature: float = 0.7
    top_p: float = 1.0
    frequency_penalty: float = 0.0
    presence_penalty: float = 0.0
    cost_per_prompt_token: int = 0  # micros
    cost_per_completion_token: int = 0  # micros
    capabilities: List[str] = Field(default_factory=list)


class AIRequest(BaseModel):
    """Standard AI request."""
    messages: List[Dict[str, str]]
    model_config: ModelConfig
    response_format: Optional[Dict[str, Any]] = None  # JSON schema for structured output
    max_tokens: Optional[int] = None
    temperature: Optional[float] = None
    stream: bool = False
    user_id: Optional[str] = None
    session_id: Optional[int] = None
    prompt_template_id: Optional[int] = None
    prompt_template_version: Optional[str] = None


class AIResponse(BaseModel):
    """Standard AI response."""
    content: str
    model: str
    provider: str
    usage: Dict[str, int]  # prompt_tokens, completion_tokens, total_tokens
    estimated_cost_usd: float
    finish_reason: Optional[str] = None
    request_id: str
    structured_data: Optional[Dict[str, Any]] = None  # parsed from structured output


class TokenUsageRecord(BaseModel):
    """Token usage tracking."""
    user_open_id: str
    session_id: Optional[int]
    model: str
    provider: str
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int
    estimated_cost_usd: float
    action: str
    target_type: Optional[str] = None
    target_id: Optional[str] = None


# ===== Provider Abstraction =====

class AIProviderBase:
    """Base class for AI provider adapters."""

    def __init__(self, provider: AiProvider, model: AiModel):
        self.provider = provider
        self.model = model

    async def chat_completion(
        self,
        messages: List[Dict[str, str]],
        config: ModelConfig,
        response_format: Optional[Dict[str, Any]] = None,
        stream: bool = False,
    ) -> AIResponse:
        raise NotImplementedError

    async def embeddings(
        self,
        texts: List[str],
        config: ModelConfig,
    ) -> List[List[float]]:
        raise NotImplementedError


class OpenAIProvider(AIProviderBase):
    """OpenAI-compatible provider adapter (also works with Azure OpenAI, local LLMs)."""

    def __init__(self, provider: AiProvider, model: AiModel):
        super().__init__(provider, model)
        import os
        api_key = os.environ.get(provider.api_key_ref, "")
        base_url = None
        if provider.base_url:
            base_url = provider.base_url.rstrip("/") + "/v1"
        self._client = AsyncOpenAI(
            api_key=api_key or settings.llm_api_key,
            base_url=base_url,
            organization=provider.organization or settings.openai_organization or None,
            timeout=httpx.Timeout(60.0, connect=10.0),
            max_retries=0,  # We handle retries ourselves
        )

    async def chat_completion(
        self,
        messages: List[Dict[str, str]],
        config: ModelConfig,
        response_format: Optional[Dict[str, Any]] = None,
        stream: bool = False,
    ) -> AIResponse:
        start_time = time.time()
        request_id = str(uuid.uuid4())

        # Build kwargs
        kwargs: Dict[str, Any] = {
            "model": config.model_name,
            "messages": messages,
            "temperature": config.temperature,
            "max_tokens": config.max_tokens or config.max_tokens,
            "top_p": config.top_p,
            "frequency_penalty": config.frequency_penalty,
            "presence_penalty": config.presence_penalty,
            "stream": stream,
        }

        if response_format:
            kwargs["response_format"] = response_format

        # Execute with retry
        response = await self._retry_with_backoff(
            self._client.chat.completions.create, **kwargs
        )

        choice = response.choices[0]
        content = choice.message.content or ""

        # Parse structured output if requested
        structured_data = None
        if response_format and content:
            try:
                structured_data = json.loads(content)
            except json.JSONDecodeError:
                pass

        usage = response.usage
        prompt_tokens = usage.prompt_tokens if usage else 0
        completion_tokens = usage.completion_tokens if usage else 0
        total_tokens = usage.total_tokens if usage else prompt_tokens + completion_tokens

        # Calculate cost
        cost = self._calculate_cost(prompt_tokens, completion_tokens, config)

        return AIResponse(
            content=content,
            model=response.model,
            provider=self.provider.provider_name,
            usage={
                "prompt_tokens": prompt_tokens,
                "completion_tokens": completion_tokens,
                "total_tokens": total_tokens,
            },
            estimated_cost_usd=cost / 1_000_000,  # micros to USD
            finish_reason=choice.finish_reason,
            request_id=request_id,
            structured_data=structured_data,
        )

    async def embeddings(
        self,
        texts: List[str],
        config: ModelConfig,
    ) -> List[List[float]]:
        start_time = time.time()

        response = await self._retry_with_backoff(
            self._client.embeddings.create,
            model=config.model_name,
            input=texts,
            encoding_format="float",
        )

        return [data.embedding for data in response.data]

    async def _retry_with_backoff(self, func, *args, **kwargs):
        """Execute with exponential backoff and jitter."""
        max_retries = 4
        base_delay = 0.5  # seconds
        max_delay = 30.0

        last_exception = None
        for attempt in range(max_retries + 1):
            try:
                return await func(*args, **kwargs)
            except RateLimitError as e:
                last_exception = e
                if attempt < max_retries:
                    retry_after = getattr(e, "retry_after", None)
                    delay = min(
                        max_delay,
                        base_delay * (2 ** attempt) + (0.1 * attempt),
                    )
                    if retry_after:
                        delay = max(delay, float(retry_after))
                    await asyncio.sleep(delay)
            except APITimeoutError as e:
                last_exception = e
                if attempt < max_retries:
                    delay = min(max_delay, base_delay * (2 ** attempt))
                    await asyncio.sleep(delay)
            except APIError as e:
                last_exception = e
                if attempt < max_retries and e.status_code in (429, 500, 502, 503, 504):
                    delay = min(max_delay, base_delay * (2 ** attempt))
                    await asyncio.sleep(delay)
                else:
                    raise

        raise last_exception

    def _calculate_cost(
        self,
        prompt_tokens: int,
        completion_tokens: int,
        config: ModelConfig,
    ) -> int:
        """Calculate estimated cost in micros (USD * 1e6)."""
        return (
            prompt_tokens * config.cost_per_prompt_token
            + completion_tokens * config.cost_per_completion_token
        )


# ===== Provider Registry =====

class AIProviderRegistry:
    """Registry of AI providers and models."""

    def __init__(self):
        self._providers: Dict[str, AiProvider] = {}
        self._models: Dict[str, AiModel] = {}
        self._adapters: Dict[str, AIProviderBase] = {}
        self._initialized = False

    async def initialize(self, db: Session):
        """Load providers and models from database."""
        if self._initialized:
            return

        providers = db.query(AiProvider).filter(AiProvider.is_active == True).all()
        for p in providers:
            self._providers[p.provider_name] = p

        models = db.query(AiModel).filter(AiModel.is_active == True).all()
        for m in models:
            self._models[f"{m.provider_id}:{m.model_name}"] = m

        # Create adapters for default provider
        default_provider = db.query(AiProvider).filter(
            AiProvider.is_default == True,
            AiProvider.is_active == True,
        ).first()

        if default_provider:
            default_models = db.query(AiModel).filter(
                AiModel.provider_id == default_provider.id,
                AiModel.is_active == True,
            ).all()
            for m in default_models:
                adapter = OpenAIProvider(default_provider, m)
                self._adapters[m.model_name] = adapter

        self._initialized = True

    def get_provider(self, name: str) -> Optional[AiProvider]:
        return self._providers.get(name)

    def get_model(self, provider_id: int, model_name: str) -> Optional[AiModel]:
        return self._models.get(f"{provider_id}:{model_name}")

    def get_adapter(self, model_name: str) -> Optional[AIProviderBase]:
        return self._adapters.get(model_name)

    def get_default_model_config(self) -> Optional[ModelConfig]:
        """Get configuration for the default model."""
        adapter = None
        model = None
        for name, adj in self._adapters.items():
            adapter = adj
            model = adj.model
            break

        if not adapter or not model:
            return None

        return ModelConfig(
            provider=adapter.provider.provider_name,
            model_name=model.model_name,
            model_type=model.model_type,
            max_tokens=model.max_tokens,
            cost_per_prompt_token=model.cost_per_prompt_token,
            cost_per_completion_token=model.cost_per_completion_token,
            capabilities=model.capabilities or [],
        )


# Global registry instance
_registry: Optional[AIProviderRegistry] = None


async def get_ai_registry(db: Session) -> AIProviderRegistry:
    """Get or initialize the AI provider registry."""
    global _registry
    if _registry is None:
        _registry = AIProviderRegistry()
        await _registry.initialize(db)
    return _registry


# ===== Token Usage Tracking =====

async def track_token_usage(
    record: TokenUsageRecord,
    db: Session,
) -> None:
    """Record token usage for cost monitoring and governance."""
    try:
        from app.models.ai_infrastructure import InsertAiGovernanceLog
        log = AiGovernanceLog(
            user_open_id=record.user_open_id,
            session_id=record.session_id,
            action="token_usage",
            target_type=record.target_type or "model_usage",
            target_id=record.target_id,
            model_used=record.model,
            prompt_tokens=record.prompt_tokens,
            completion_tokens=record.completion_tokens,
            total_tokens=record.total_tokens,
            estimated_cost_usd=record.estimated_cost_usd,
            created_at=datetime.now(timezone.utc),
        )
        db.add(log)
        db.commit()
    except Exception:
        # Don't fail the request if tracking fails
        db.rollback()


# ===== Main AI Service =====

class AIService:
    """Centralized AI service for all AI Tutor modules.

    Provides:
    - Provider abstraction (OpenAI, Azure, Anthropic, local)
    - Model configuration and selection
    - Token usage tracking and cost monitoring
    - Retry mechanisms with exponential backoff
    - Timeouts
    - Structured outputs (JSON schema)
    - Prompt versioning integration
    """

    def __init__(self, db: Session, user_open_id: Optional[str] = None):
        self.db = db
        self.user_open_id = user_open_id
        self.registry: Optional[AIProviderRegistry] = None

    async def _ensure_registry(self):
        if self.registry is None:
            self.registry = await get_ai_registry(self.db)

    async def chat_completion(
        self,
        request: AIRequest,
    ) -> AIResponse:
        """Generate a chat completion using the configured AI provider."""
        await self._ensure_registry()

        # Resolve model config
        model_config = request.model_config
        if not model_config:
            default = self.registry.get_default_model_config()
            if not default:
                raise ValueError("No default AI model configured")
            model_config = default

        # Get adapter
        adapter = self.registry.get_adapter(model_config.model_name)
        if not adapter:
            # Try to create adapter on the fly
            provider = self.registry.get_provider(model_config.provider)
            model = self.registry.get_model(
                provider.id if provider else 0,
                model_config.model_name,
            )
            if provider and model:
                adapter = OpenAIProvider(provider, model)
            else:
                raise ValueError(
                    f"No AI provider adapter available for model {model_config.model_name}"
                )

        # Apply overrides
        if request.max_tokens:
            model_config.max_tokens = request.max_tokens
        if request.temperature is not None:
            model_config.temperature = request.temperature

        # Execute
        response = await adapter.chat_completion(
            messages=request.messages,
            config=model_config,
            response_format=request.response_format,
            stream=request.stream,
        )

        # Track usage
        if self.user_open_id:
            await track_token_usage(
                TokenUsageRecord(
                    user_open_id=self.user_open_id,
                    session_id=request.session_id,
                    model=model_config.model_name,
                    provider=adapter.provider.provider_name,
                    prompt_tokens=response.usage["prompt_tokens"],
                    completion_tokens=response.usage["completion_tokens"],
                    total_tokens=response.usage["total_tokens"],
                    estimated_cost_usd=response.estimated_cost_usd,
                    action="chat_completion",
                    target_type=request.prompt_template_id and "prompt_template" or None,
                    target_id=str(request.prompt_template_id) if request.prompt_template_id else None,
                ),
                self.db,
            )

        # Log governance
        await self._log_governance(
            action="generate",
            target_type="completion",
            target_id=response.request_id,
            prompt_template_id=request.prompt_template_id,
            prompt_template_version=request.prompt_template_version,
            model_used=model_config.model_name,
            prompt_tokens=response.usage["prompt_tokens"],
            completion_tokens=response.usage["completion_tokens"],
            total_tokens=response.usage["total_tokens"],
            estimated_cost_usd=response.estimated_cost_usd,
        )

        return response

    async def embeddings(
        self,
        texts: List[str],
        model_name: Optional[str] = None,
    ) -> List[List[float]]:
        """Generate embeddings using the configured provider."""
        await self._ensure_registry()

        # Resolve embedding model
        if not model_name:
            # Find default embedding model
            for name, adapter in self.registry._adapters.items():
                if adapter.model.model_type == "embedding":
                    model_name = name
                    break

        if not model_name:
            raise ValueError("No embedding model configured")

        adapter = self.registry.get_adapter(model_name)
        if not adapter:
            raise ValueError(f"No adapter for embedding model {model_name}")

        config = ModelConfig(
            provider=adapter.provider.provider_name,
            model_name=adapter.model.model_name,
            model_type="embedding",
        )

        return await adapter.embeddings(texts, config)

    async def _log_governance(
        self,
        action: str,
        target_type: str,
        target_id: Optional[str],
        prompt_template_id: Optional[int],
        prompt_template_version: Optional[str],
        model_used: str,
        prompt_tokens: int,
        completion_tokens: int,
        total_tokens: int,
        estimated_cost_usd: float,
    ) -> None:
        """Log AI operation for governance and audit."""
        try:
            log = AiGovernanceLog(
                user_open_id=self.user_open_id or "system",
                action=action,
                target_type=target_type,
                target_id=target_id,
                prompt_template_id=prompt_template_id,
                prompt_template_version=prompt_template_version,
                model_used=model_used,
                prompt_tokens=prompt_tokens,
                completion_tokens=completion_tokens,
                total_tokens=total_tokens,
                estimated_cost_usd=estimated_cost_usd / 1_000_000,  # micros to USD
                created_at=datetime.now(timezone.utc),
            )
            self.db.add(log)
            self.db.commit()
        except Exception:
            self.db.rollback()


# ===== Convenience Functions =====

async def get_ai_service(
    db: Session,
    user_open_id: Optional[str] = None,
) -> AIService:
    """Get an AI service instance."""
    return AIService(db=db, user_open_id=user_open_id)


async def simple_chat_completion(
    db: Session,
    messages: List[Dict[str, str]],
    user_open_id: Optional[str] = None,
    model_name: Optional[str] = None,
    temperature: float = 0.7,
    max_tokens: int = 1500,
    response_format: Optional[Dict[str, Any]] = None,
) -> AIResponse:
    """Simple convenience function for chat completion."""
    service = AIService(db=db, user_open_id=user_open_id)
    await service._ensure_registry()

    # Resolve model
    if model_name:
        adapter = service.registry.get_adapter(model_name)
        if not adapter:
            raise ValueError(f"No adapter for model {model_name}")
        model_config = ModelConfig(
            provider=adapter.provider.provider_name,
            model_name=model_name,
            model_type=adapter.model.model_type,
            max_tokens=adapter.model.max_tokens,
            temperature=temperature,
            cost_per_prompt_token=adapter.model.cost_per_prompt_token,
            cost_per_completion_token=adapter.model.cost_per_completion_token,
            capabilities=adapter.model.capabilities or [],
        )
    else:
        default = service.registry.get_default_model_config()
        if not default:
            raise ValueError("No default AI model configured")
        model_config = default
        model_config.temperature = temperature
        model_config.max_tokens = max_tokens

    request = AIRequest(
        messages=messages,
        model_config=model_config,
        response_format=response_format,
    )
    return await service.chat_completion(request)

from openai import AsyncOpenAI
from app.config import get_settings

settings = get_settings()

# Global client instance
_client: AsyncOpenAI | None = None


def get_openai_client() -> AsyncOpenAI:
    global _client
    if _client is None:
        _client = AsyncOpenAI(
            api_key=settings.llm_api_key,
            base_url=settings.llm_api_url.rstrip("/") + "/v1" if settings.llm_api_url != "https://api.openai.com" else None,
            organization=settings.openai_organization or None,
        )
    return _client


async def close_openai_client():
    global _client
    if _client is not None:
        await _client.close()
        _client = None
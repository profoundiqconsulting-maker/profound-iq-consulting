from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    # Database
    database_url: str = Field(
        default="mysql+pymysql://user:pass@localhost:3306/profound_iq",
        description="SQLAlchemy MySQL connection URL (pymysql driver)",
    )

    # Session & Auth
    session_secret: str = "change-me"
    admin_email: str = "admin@profoundiq.com"

    # Storage (DigitalOcean Spaces)
    do_spaces_endpoint: str = ""
    do_spaces_region: str = ""
    do_spaces_bucket: str = ""
    do_spaces_access_key: str = ""
    do_spaces_secret_key: str = ""
    do_spaces_base_url: str = ""

    # Paystack
    paystack_secret_key: str = ""

    # Email (Resend)
    resend_api_key: str = ""
    email_from: str = "noreply@profoundiq.com"

    # LLM / OpenAI
    llm_api_url: str = "https://api.openai.com"
    llm_api_key: str = ""
    openai_organization: str = ""

    # AI Tutor — ChromaDB + OpenAI embeddings
    chroma_db_url: str = "http://localhost:8000"
    chroma_collection_prefix: str = "piq_"
    embedding_model: str = "text-embedding-3-small"
    chat_model: str = "gpt-4o-mini"

    # FastAPI
    fastapi_host: str = "0.0.0.0"
    fastapi_port: int = 8000
    fastapi_reload: bool = True
    environment: str = "development"

    # CORS
    frontend_origin: str = "http://localhost:3000"

    @property
    def is_production(self) -> bool:
        return self.environment == "production"

    @property
    def is_development(self) -> bool:
        return self.environment == "development"

    @property
    def cors_origins(self) -> list[str]:
        return [self.frontend_origin]


@lru_cache
def get_settings() -> Settings:
    return Settings()
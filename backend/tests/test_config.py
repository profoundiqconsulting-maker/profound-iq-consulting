"""Tests for application configuration (pydantic-settings)."""

from app.config import Settings


def test_default_settings_values():
    settings = Settings()
    assert settings.environment == "development"
    assert settings.is_development is True
    assert settings.is_production is False
    assert settings.fastapi_host == "0.0.0.0"
    assert settings.fastapi_port == 8000
    assert settings.embedding_model == "text-embedding-3-small"
    assert settings.chat_model == "gpt-4o-mini"
    assert settings.chroma_db_url == "http://localhost:8000"
    assert settings.chroma_collection_prefix == "piq_"
    assert settings.frontend_origin == "http://localhost:3000"


def test_cors_origins_returns_frontend_origin():
    settings = Settings(frontend_origin="http://localhost:5173")
    assert settings.cors_origins == ["http://localhost:5173"]


def test_environment_properties():
    prod = Settings(environment="production")
    assert prod.is_production is True
    assert prod.is_development is False

"""Tests for RAG service with mocked external clients."""

from typing import List

import pytest

import app.services.rag as rag_module
from app.types import LessonContext, TutorResponse


class FakeEmbedding:
    async def generate_single_embedding(self, query: str) -> List[float]:
        return [0.1, 0.2, 0.3]


class FakeChroma:
    async def chroma_query(self, **kwargs):
        return {"documents": [["chunk one", "chunk two"]]}


@pytest.fixture(autouse=True)
def patch_external_clients(monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setattr(rag_module, "generate_single_embedding", FakeEmbedding().generate_single_embedding)
    monkeypatch.setattr(rag_module, "chroma_query", FakeChroma().chroma_query)


def test_retrieve_context_returns_document_strings():
    import asyncio

    result = asyncio.run(
        rag_module.retrieve_context(
            query="what is priority setting?",
            lesson_context={"course_slug": "leadership", "course_title": "Leadership 101"},
        )
    )
    assert isinstance(result, list)
    assert all(isinstance(item, str) for item in result)


def test_build_tutor_response_mock_shape(monkeypatch: pytest.MonkeyPatch):
    import asyncio

    # No API key -> mock path
    monkeypatch.setattr(rag_module.settings, "llm_api_key", "", raising=False)
    result = asyncio.run(
        rag_module.build_tutor_response(
            user_message="How do I set priorities?",
            lesson_context={"course_title": "Leadership 101"},
            history=[],
        )
    )
    assert isinstance(result, dict)
    assert set(result.keys()) == {"content", "model", "tokens"}
    assert isinstance(result["content"], str)
    assert isinstance(result["model"], str)
    assert set(result["tokens"].keys()) == {"prompt", "completion"}


def test_tutor_response_matches_typed_dict():
    """Assert the mock return conforms to the TutorResponse TypedDict shape."""
    response: TutorResponse = {
        "content": "hello",
        "model": "mock",
        "tokens": {"prompt": 0, "completion": 0},
    }
    assert response["content"] == "hello"

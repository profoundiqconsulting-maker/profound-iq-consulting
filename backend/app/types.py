"""Shared type aliases for the AI tutor backend."""

from typing import TypedDict


class LessonContext(TypedDict, total=False):
    course_slug: str
    course_title: str
    lesson_id: str
    lesson_title: str


class TokenUsage(TypedDict):
    prompt: int
    completion: int


class TutorResponse(TypedDict):
    content: str
    model: str
    tokens: TokenUsage

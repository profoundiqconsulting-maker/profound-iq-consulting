from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime


class LessonContext(BaseModel):
    course_slug: str = Field(..., min_length=1)
    lesson_id: str = Field(..., min_length=1)
    lesson_title: Optional[str] = None
    course_title: Optional[str] = None


class ChatSessionCreate(BaseModel):
    lesson_context: LessonContext


class ChatSessionResponse(BaseModel):
    id: int
    user_open_id: str
    lesson_context: Dict[str, Any]
    title: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ChatMessageCreate(BaseModel):
    content: str = Field(..., min_length=1, max_length=4000)


class ChatMessageResponse(BaseModel):
    id: int
    session_id: int
    role: str
    content: str
    model: Optional[str] = None
    prompt_tokens: Optional[int] = None
    completion_tokens: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


class ChatHistoryResponse(BaseModel):
    session_id: int
    messages: List[ChatMessageResponse]


class FeedbackCreate(BaseModel):
    message_id: int = Field(..., gt=0)
    rating: int = Field(..., ge=-1, le=1)  # -1 = unhelpful, 1 = helpful
    comment: Optional[str] = None


class FeedbackResponse(BaseModel):
    id: int
    message_id: int
    user_open_id: str
    rating: int
    comment: Optional[str]
    created_at: str
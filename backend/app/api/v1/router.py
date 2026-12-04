from fastapi import APIRouter

from app.api.v1 import chat, ingest, feedback

api_router = APIRouter()

api_router.include_router(chat.router, prefix="/v1/chat", tags=["chat"])
api_router.include_router(ingest.router, prefix="/v1/ingest", tags=["ingest"])
api_router.include_router(feedback.router, prefix="/v1/feedback", tags=["feedback"])
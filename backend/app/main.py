from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.database import lifespan_db
from app.api.v1.router import api_router

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    async with lifespan_db():
        print(f"[FastAPI] Starting {settings.environment} server on {settings.fastapi_host}:{settings.fastapi_port}")
        yield
    # Shutdown
    print("[FastAPI] Server shutting down")


app = FastAPI(
    title="Profound IQ Consulting - AI Tutor API",
    description="FastAPI backend for AI Course Tutor with ChromaDB RAG and OpenAI",
    version="0.1.0",
    lifespan=lifespan,
    docs_url="/docs" if settings.is_development else None,
    redoc_url="/redoc" if settings.is_development else None,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    import traceback
    traceback.print_exc()
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error", "error": str(exc)},
    )


# Include API routes
app.include_router(api_router, prefix="/api")


@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "profound-iq-ai-tutor"}


@app.get("/")
async def root():
    return {
        "service": "Profound IQ Consulting AI Tutor API",
        "version": "0.1.0",
        "docs": "/docs" if settings.is_development else "disabled in production",
    }
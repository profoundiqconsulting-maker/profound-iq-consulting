from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.database import lifespan_db
from app.logging import configure_logging, get_logger
from app.api.v1.router import api_router

configure_logging()
logger = get_logger("app.main")

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    async with lifespan_db():
        logger.info(
            "fastapi.starting",
            environment=settings.environment,
            host=settings.fastapi_host,
            port=settings.fastapi_port,
        )
        yield
    # Shutdown
    logger.info("fastapi.shutting_down")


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
    logger.exception(
        "unhandled_exception",
        path=request.url.path,
        method=request.method,
    )
    detail = "Internal server error"
    if settings.is_development:
        detail = f"{detail}: {type(exc).__name__}"
    return JSONResponse(
        status_code=500,
        content={"detail": detail},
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
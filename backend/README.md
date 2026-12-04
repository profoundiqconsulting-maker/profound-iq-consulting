# Profound IQ Consulting - AI Tutor Backend

FastAPI service providing AI-powered course tutoring with ChromaDB RAG and OpenAI integration.

## Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Frontend   │────▶│   FastAPI   │────▶│   MySQL     │
│  (React)    │     │  (Python)   │     │  (Existing) │
└─────────────┘     └──────┬──────┘     └─────────────┘
                           │
                    ┌──────▼──────┐
                    │  ChromaDB   │
                    │  (Vector DB)│
                    └─────────────┘
                           │
                    ┌──────▼──────┐
                    │   OpenAI    │
                    │  (Chat/Emb) │
                    └─────────────┘
```

## Quick Start

### Prerequisites
- Python 3.11+
- MySQL 8.0+
- ChromaDB (via Docker)
- OpenAI API key

### Local Development

```bash
cd backend

# Create virtual environment
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate

# Install dependencies (single source of truth: pyproject.toml)
pip install --upgrade pip
pip install -e ".[dev]"

# Copy environment file
cp .env.example .env
# Edit .env with your credentials

# Run migrations (adds new AI tables only)
alembic upgrade head

# Start server
uvicorn app.main:app --reload --port 8000
```

### Docker (Full Stack)

```bash
# From project root
docker-compose up -d

# Services:
# - MySQL: localhost:3306
# - ChromaDB: localhost:8000
# - FastAPI: localhost:8001
# - Frontend: localhost:3000
```

## API Endpoints

### Chat (AI Tutor)
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/chat/sessions` | Create new chat session |
| GET | `/api/v1/chat/sessions` | List user's sessions |
| GET | `/api/v1/chat/sessions/{id}/messages` | Get message history |
| POST | `/api/v1/chat/sessions/{id}/messages` | Send message, get AI response |

### Ingestion (Admin)
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/ingest/course/{slug}` | Trigger course material ingestion |
| GET | `/api/v1/ingest/status/{job_id}` | Check ingestion job status |
| GET | `/api/v1/ingest/jobs` | List all ingestion jobs |

### Feedback
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/feedback` | Submit thumbs up/down |
| GET | `/api/v1/feedback/message/{id}` | Get feedback for message |

## Database

Uses **existing MySQL schema** (managed by Drizzle ORM in Node backend). SQLAlchemy models mirror all 70+ tables.

**Additive tables created by Alembic:**
- `ai_chat_feedback` — Thumbs up/down on tutor responses
- `ai_knowledge_ingestion_log` — Course → ChromaDB sync audit
- `ai_model_usage` — Token/cost tracking (optional)

Run migrations:
```bash
alembic upgrade head
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | MySQL connection (pymysql) |
| `LLM_API_KEY` | Yes | OpenAI API key |
| `LLM_API_URL` | No | OpenAI base URL (default: https://api.openai.com) |
| `CHROMA_DB_URL` | Yes | ChromaDB HTTP endpoint |
| `CHAT_MODEL` | No | Chat model (default: gpt-4o-mini) |
| `EMBEDDING_MODEL` | No | Embedding model (default: text-embedding-3-small) |
| `FRONTEND_ORIGIN` | No | CORS origin (default: http://localhost:3000) |

## Frontend Integration

Update `vite.config.ts` to proxy AI calls:

```typescript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8001',
      changeOrigin: true,
    }
  }
}
```

Then in `AITutorWidget.tsx`, replace tRPC calls with `fetch('/api/v1/chat/...')`.

## Project Structure

```
backend/
├── app/
│   ├── main.py              # FastAPI app + lifespan
│   ├── config.py            # Pydantic Settings
│   ├── database.py          # SQLAlchemy engine/session
│   ├── dependencies.py      # Auth dependency
│   ├── models/              # SQLAlchemy models (all tables)
│   ├── schemas/             # Pydantic request/response
│   ├── services/
│   │   ├── openai_client.py # Official OpenAI SDK
│   │   ├── chroma_client.py # ChromaDB HTTP client
│   │   ├── embedding.py     # Embedding generation
│   │   ├── rag.py           # Retrieval + prompt building
│   │   └── ingestion.py     # Course → ChromaDB pipeline
│   └── api/v1/
│       ├── chat.py          # Chat endpoints
│       ├── ingest.py        # Ingestion endpoints
│       └── feedback.py      # Feedback endpoints
├── alembic/                 # SQLAlchemy migrations
├── requirements.txt
├── pyproject.toml
├── Dockerfile
└── .env.example
```
# PROFUND IQ AI TUTOR — SYSTEM ARCHITECTURE DOCUMENTATION

**Date:** December 2026  
**Version:** 1.0  
**Scope:** AI Tutor Modules 1-16 (Prompts 1-11)

---

## 1. SYSTEM OVERVIEW

Profound IQ AI Tutor is an AI-powered Learning Management System (LMS) that provides personalized tutoring, curriculum management, assessment, adaptive learning, teaching intelligence, course creation, pathway guidance, teacher workspace, and institutional management capabilities.

The system follows a microservices-inspired monorepo architecture with:
- **Frontend:** React + TypeScript + Vite (client/src/)
- **API Gateway:** Express + tRPC + http-proxy-middleware (server/_core/)
- **AI Backend:** FastAPI + SQLAlchemy (backend/app/)
- **Database:** MySQL (Drizzle ORM schema for frontend, SQLAlchemy models for backend)
- **AI Provider:** OpenAI (via centralized AI service abstraction)

---

## 2. ARCHITECTURE DIAGRAM (TEXT)

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT (React + Vite)                   │
│  client/src/pages/  •  client/src/components/  •  client/src/lib/│
└─────────────────────────────────────────────────────────────────┘
                              │ HTTPS
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    EXPRESS GATEWAY (Port 3000)                  │
│  server/_core/index.ts                                          │
│  • CSP, HSTS, CORS, CSP Nonce                                   │
│  • /api/v1/* → FastAPI Proxy (port 8000)                        │
│  • /api/trpc → tRPC Router                                      │
│  • /api/checkout → Paystack                                     │
│  • Static file serving (production)                             │
└─────────────────────────────────────────────────────────────────┘
                              │ HTTP
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   FASTAPI BACKEND (Port 8000)                   │
│  backend/app/                                                   │
│  • api/v1/  •  models/  •  services/  •  database.py            │
│  • AI Service Abstraction (OpenAI)                              │
│  • Governance & Audit Logging                                   │
│  • Rate Limiting                                                │
└─────────────────────────────────────────────────────────────────┘
                              │ SQL
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      MYSQL DATABASE                             │
│  • Existing LMS tables (unchanged)                              │
│  • 57 new AI Tutor tables (additive)                            │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. MODULE ARCHITECTURE (Prompts 1-11)

### Module 1-3: Foundation
- **Repository Audit:** Complete codebase analysis
- **Architecture Design:** Express + tRPC + FastAPI pattern
- **AI Infrastructure:** Provider abstraction, RAG, document processing, governance
  - `ai_providers`, `ai_models`, `ai_prompt_templates`, `ai_document_uploads`, `ai_access_controls`, `ai_governance_logs`, `ai_response_validations`

### Module 4: AI Personal Tutor
- Chat sessions, messages, knowledge sources
- Tutor modes, framework context, feedback
- Tables: `ai_chat_sessions`, `ai_chat_messages`, `ai_knowledge_sources`, `ai_chat_feedback`, `ai_knowledge_ingestion_log`, `ai_model_usage`

### Module 5: AI Document Tutor
- Document upload, Q&A, summaries, flashcards
- Tables: `ai_document_collections`, `ai_document_chunks`

### Module 6: AI Assessment Engine + Adaptive Learning
- Question banks, questions, templates, instances, attempts, rubrics
- Mastery paths, remediation recommendations
- Tables: 14 tables (question_banks through ai_remediation_recommendations)

### Module 7: AI Teaching Intelligence Studio
- Scheme of work, lesson plans, teaching resources, authentic assessments
- Assessment analysis, teaching reports
- Tables: 9 tables (schemes through ai_teaching_reports)

### Module 8: AI Course Creation & Commercialization Studio
- Course creation wizard, AI generation, learning materials, QA review
- Commercialization, publishing, version control, analytics
- Tables: 10 tables (projects through ai_course_analytics)

### Module 9: AI Pathway & Tertiary Course Guidance
- Junior→Senior pathway recommendations (STEM, Social Sciences, Arts & Sports)
- Senior→Tertiary programme matching with 4 eligibility states
- Multi-tenancy, guardian access, preparation plans
- Tables: 10 tables (profiles through ai_guardian_access)

### Module 10: Teacher Workspace & Institutional Management
- Teacher dashboard, classes, learners, progress, assignments
- Institutions, campuses, departments, faculties, schools, programmes
- Multi-tenancy with strict isolation
- Tables: 18 tables (institutions through ai_institutional_analytics)

### Module 11: Integration, QA, Deployment
- This documentation and final report

---

## 4. DATABASE ARCHITECTURE

### ORM Strategy
- **Frontend-facing tables:** Drizzle ORM (`drizzle/schema.ts`) — MySQL
- **Backend AI tables:** SQLAlchemy (`backend/app/models/`) — MySQL
- **All changes additive:** No existing tables modified
- **No migrations:** Per project decision

### Key Design Patterns
1. **Additive Only:** All new tables prefixed with `ai_` to avoid conflicts
2. **JSON Columns:** Flexible content storage (learning_objectives, generated_content, etc.)
3. **Audit Trail:** `ai_audit_log` table tracks all write operations
4. **Rate Limiting:** `ai_rate_limit_state` table enforces per-endpoint limits
5. **Multi-tenancy:** `ai_institution_users` maps users to institutions with roles
6. **Version Control:** `ai_course_versions` with `is_frozen` flag prevents silent changes to published content

### Indexing Strategy
- All foreign keys indexed
- User + institution combinations indexed for tenant queries
- Status fields indexed for filtering
- Unique constraints on business-logic uniqueness

---

## 5. SECURITY ARCHITECTURE

### Authentication
- Session-based via `user_sessions` table
- Token hash validation
- Revocation and expiry support
- All API endpoints require `Depends(get_current_user_openid)`

### Authorization
- Role-based: 8 roles with hierarchy
- Institution-scoped access via `ai_institution_users`
- `_can_access_institution()` guard on all institution-scoped operations
- `_has_role()` guard for role-based operations

### Rate Limiting
- Per-endpoint, per-user limits
- `ai_rate_limit_state` table tracks request counts
- HTTP 429 with retry-after on violation

### Data Protection
- Private AI tutor conversations never shared (`can_view_private_conversations` = False)
- Guardian consent required for minors
- Age-appropriate privacy protections
- All queries filtered by user_id or institution_id

### Content Security Policy
- Nonce-based script execution
- HSTS, X-Frame-Options, CSP headers
- Paystack domain allowlisted for payments

---

## 6. API ARCHITECTURE

### Route Structure
```
/api/v1/ai-tutor/personal/        — AI Personal Tutor
/api/v1/ai-tutor/curriculum/      — Curriculum Management
/api/v1/ai-tutor/lessons/         — AI Lesson Generator
/api/v1/ai-tutor/documents/       — AI Document Tutor
/api/v1/ai-tutor/assessment/      — AI Assessment Engine
/api/v1/ai-tutor/adaptive/        — Adaptive Learning
/api/v1/ai-tutor/study-plan/      — Study Planner
/api/v1/ai-tutor/teaching/        — Teaching Studio (legacy)
/api/v1/ai-tutor/courses/         — Course Creation Studio
/api/v1/ai-tutor/guidance/        — Pathway Guidance
/api/v1/ai-tutor/teacher/         — Teacher Workspace
/api/v1/ai-tutor/institution/     — Institutional Management
/api/v1/ai-tutor/analytics/       — AI Analytics
/api/v1/ai-tutor/gamification/    — Gamification
/api/v1/ai-tutor/voice/           — Voice Tutor (future)
/api/v1/ai-tutor/teaching-studio/ — Teaching Intelligence Studio
```

### Proxy Configuration
- Express at port 3000 proxies `/api/v1/*` to FastAPI at port 8000
- Path rewrite: `/api/v1/` → `/api/v1/`
- tRPC at `/api/trpc` for existing LMS functionality
- Checkout at `/api/checkout/initialize`

---

## 7. DEPLOYMENT ARCHITECTURE

### Development
1. Start Express server: `npm run dev` (port 3000)
2. Start FastAPI: `uvicorn backend.app.main:app` (port 8000)
3. Express proxies `/api/v1/*` to FastAPI
4. Vite dev server for frontend HMR

### Production
1. Build frontend: `npm run build`
2. Express serves static files from `server/_core/public/`
3. FastAPI runs on port 8000
4. Express proxies API requests to FastAPI

### Environment Variables
| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 3000 | Express server port |
| `NODE_ENV` | development | Node environment |
| `FASTAPI_URL` | http://127.0.0.1:8000 | FastAPI backend URL |
| `OPENAI_API_KEY` | (required) | OpenAI API key |
| `PUBLISHED_SITE_ORIGIN` | — | Public site origin |

---

## 8. AI GOVERNANCE

### Audit Logging
- All AI operations logged in `ai_governance_logs`
- Token usage, cost, model, prompt/completion tokens tracked
- Hallucination risk assessment
- Validation status tracking
- Source attribution for RAG operations

### Content Safety
- AI-generated content marked as `advisory`
- Teachers/creators retain control and approval
- No silent changes to published content (`is_frozen` flag)
- Quality reviews required before publishing

### Rate Limiting for AI
- Per-endpoint rate limits
- Cost tracking in micros (USD * 1e6)
- Model usage analytics

---

## 9. KNOWN LIMITATIONS

1. No file upload security (not implemented in Prompts 7-11)
2. No real-time features (WebSocket/SSE)
3. No PDF export for guidance reports
4. No E2E browser tests
5. No performance/load testing
6. No penetration testing
7. AI output not automatically fact-checked

---

## 10. SUPPORT AND MAINTENANCE

### Backup Strategy
- Database backups via MySQL native tools
- Code versioned in Git
- Schema definitions versioned in `drizzle/schema.ts`

### Monitoring
- Audit logs in `ai_governance_logs`
- Rate limit state in `ai_rate_limit_state`
- Model usage in `ai_model_usage`
- Error logging via Python logging module

### Update Procedure
1. Pull latest code
2. Review new schema definitions in `drizzle/schema.ts`
3. Deploy new code to Express and FastAPI
4. Run `drizzle-kit push` if new tables need creation
5. Verify with test suite

---

**End of Architecture Documentation**

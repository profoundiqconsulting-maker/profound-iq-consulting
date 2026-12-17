from fastapi import APIRouter

from app.api.v1 import (
    chat,
    ingest,
    feedback,
    curriculum,
    lessons,
    documents,
    assessment,
    adaptive,
    study_plan,
    teaching,
    course_creation,
    guidance,
    teacher,
    institution,
    analytics,
    gamification,
    voice,
    curriculum_governance,
    curriculum_cbe,
    curriculum_cbet,
    curriculum_university,
    ai_infrastructure,
    ai_personal_tutor,
    ai_study_assistant,
    ai_document_tutor,
    ai_assessment_engine,
    ai_adaptive_learning,
    ai_teaching_studio,
)

api_router = APIRouter()

# Existing AI Tutor endpoints
api_router.include_router(chat.router, prefix="/v1/chat", tags=["chat"])
api_router.include_router(ingest.router, prefix="/v1/ingest", tags=["ingest"])
api_router.include_router(feedback.router, prefix="/v1/feedback", tags=["feedback"])

# AI Tutor Module 2: Curriculum Management
api_router.include_router(
    curriculum.router, prefix="/v1/ai-tutor/curriculum", tags=["ai-tutor-curriculum"]
)

# AI Tutor Module 3: AI Lesson Generator
api_router.include_router(
    lessons.router, prefix="/v1/ai-tutor/lessons", tags=["ai-tutor-lessons"]
)

# AI Tutor Module 5: AI Document Tutor
api_router.include_router(
    documents.router, prefix="/v1/ai-tutor/documents", tags=["ai-tutor-documents"]
)

# AI Tutor Module 6: AI Assessment Engine
api_router.include_router(
    assessment.router, prefix="/v1/ai-tutor/assessment", tags=["ai-tutor-assessment"]
)

# AI Tutor Module 7: Adaptive Learning
api_router.include_router(
    adaptive.router, prefix="/v1/ai-tutor/adaptive", tags=["ai-tutor-adaptive"]
)

# AI Tutor Module 8: Study Planner
api_router.include_router(
    study_plan.router, prefix="/v1/ai-tutor/study-plan", tags=["ai-tutor-study-plan"]
)

# AI Tutor Module 9: AI Teaching Intelligence Studio
api_router.include_router(
    teaching.router, prefix="/v1/ai-tutor/teaching", tags=["ai-tutor-teaching"]
)

# AI Tutor Module 10: AI Course Creation Studio
api_router.include_router(
    course_creation.router,
    prefix="/v1/ai-tutor/courses",
    tags=["ai-tutor-course-creation"],
)

# AI Tutor Module 11: AI Pathway Guidance
api_router.include_router(
    guidance.router, prefix="/v1/ai-tutor/guidance", tags=["ai-tutor-guidance"]
)

# AI Tutor Module 12: Teacher Workspace
api_router.include_router(
    teacher.router, prefix="/v1/ai-tutor/teacher", tags=["ai-tutor-teacher-workspace"]
)

# AI Tutor Module 13: Institutional Management
api_router.include_router(
    institution.router,
    prefix="/v1/ai-tutor/institution",
    tags=["ai-tutor-institution"],
)

# AI Tutor Module 14: AI Analytics
api_router.include_router(
    analytics.router, prefix="/v1/ai-tutor/analytics", tags=["ai-tutor-analytics"]
)

# AI Tutor Module 15: Gamification
api_router.include_router(
    gamification.router,
    prefix="/v1/ai-tutor/gamification",
    tags=["ai-tutor-gamification"],
)

# AI Tutor Module 16: Future Voice Tutor
api_router.include_router(
    voice.router, prefix="/v1/ai-tutor/voice", tags=["ai-tutor-voice"]
)

# Curriculum Framework Engine — Governance
api_router.include_router(
    curriculum_governance.router,
    prefix="/v1/curriculum",
    tags=["curriculum-governance"],
)

# Curriculum Framework Engine — CBE (Kenyan Competency-Based Education)
api_router.include_router(
    curriculum_cbe.router,
    prefix="/v1/curriculum/cbe",
    tags=["curriculum-cbe"],
)

# Curriculum Framework Engine — CBET (TVET Competency-Based Education)
api_router.include_router(
    curriculum_cbet.router,
    prefix="/v1/curriculum/cbet",
    tags=["curriculum-cbet"],
)

# Curriculum Framework Engine — University / Higher Education
api_router.include_router(
    curriculum_university.router,
    prefix="/v1/curriculum/university",
    tags=["curriculum-university"],
)

# AI Infrastructure — Core AI service, RAG, document processing, governance
api_router.include_router(
    ai_infrastructure.router,
    prefix="/v1/ai-infrastructure",
    tags=["ai-infrastructure"],
)

# AI Personal Tutor — Core tutoring with modes, curriculum awareness, adaptation
api_router.include_router(
    ai_personal_tutor.router,
    prefix="/v1/ai-tutor/personal",
    tags=["ai-tutor-personal"],
)

# AI Study Assistant — Study notes, summaries, flashcards, revision questions, etc.
api_router.include_router(
    ai_study_assistant.router,
    prefix="/v1/ai-tutor/study-assistant",
    tags=["ai-study-assistant"],
)

# AI Document Tutor — Document Q&A, summaries, key points, flashcards with citations
api_router.include_router(
    ai_document_tutor.router,
    prefix="/v1/ai-tutor/document",
    tags=["ai-document-tutor"],
)

# AI Assessment Engine — Question banks, assessments, attempts, rubrics
api_router.include_router(
    ai_assessment_engine.router,
    prefix="/v1/ai-tutor/assessment-engine",
    tags=["ai-assessment-engine"],
)

# AI Adaptive Learning — Mastery tracking, remediation recommendations
api_router.include_router(
    ai_adaptive_learning.router,
    prefix="/v1/ai-tutor/adaptive-learning",
    tags=["ai-adaptive-learning"],
)

# AI Teaching Intelligence Studio — Comprehensive teaching support
api_router.include_router(
    ai_teaching_studio.router,
    prefix="/v1/ai-tutor/teaching-studio",
    tags=["ai-teaching-studio"],
)

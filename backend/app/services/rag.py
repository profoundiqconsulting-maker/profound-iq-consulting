from typing import List

from app.services.chroma_client import chroma_query
from app.services.embedding import generate_single_embedding
from app.config import get_settings
from app.services.openai_client import get_openai_client
from app.types import LessonContext, TutorResponse

settings = get_settings()


async def retrieve_context(
    query: str,
    lesson_context: LessonContext,
    n_results: int = 4,
) -> List[str]:
    """Retrieve relevant course context from ChromaDB."""
    collection = f"{settings.chroma_collection_prefix}{lesson_context.get('course_slug', '')}"

    try:
        query_embedding = await generate_single_embedding(query)
        result = await chroma_query(
            collection=collection,
            query_embedding=query_embedding,
            n_results=n_results,
            include=["documents"],
        )
        documents = result.get("documents", [[]])[0]
        return [doc for doc in documents if doc]
    except Exception:
        # ChromaDB unavailable or collection doesn't exist
        return []


async def build_tutor_response(
    user_message: str,
    lesson_context: LessonContext,
    history: List[dict[str, str]],
) -> TutorResponse:
    """Build AI tutor response using RAG + OpenAI chat completion."""
    # Retrieve relevant context
    context_chunks = await retrieve_context(user_message, lesson_context)

    context_block = ""
    if context_chunks:
        context_block = "\nRelevant course material:\n" + "\n---\n".join(context_chunks)

    system_prompt = f"""You are Profound IQ's AI Course Tutor — an expert, encouraging learning coach.
You help learners understand the current lesson deeply, answer their questions, and guide them to apply concepts.

Context:
- Course: {lesson_context.get('course_title') or lesson_context.get('course_slug', 'Unknown')}
- Lesson: {lesson_context.get('lesson_title') or lesson_context.get('lesson_id', 'Unknown')}
{context_block}

Rules:
- Be concise, accurate, and grounded in the course material above.
- If the material doesn't cover a question, say so honestly and suggest where to look.
- Encourage the learner. Use clear language. Avoid jargon without explanation.
- Never fabricate facts or citations."""

    messages = [
        {"role": "system", "content": system_prompt},
        *history,
        {"role": "user", "content": user_message},
    ]

    # If no API key configured, return mock response
    if not settings.llm_api_key:
        return {
            "content": f"[Mock response] I understand you're asking about '{user_message}' in the context of {lesson_context.get('course_title', 'your course')}. This is a mock response since no OpenAI API key is configured. In production, the AI tutor would provide a detailed, contextual answer.",
            "model": "mock",
            "tokens": {
                "prompt": 0,
                "completion": 0,
            },
        }

    client = get_openai_client()
    response = await client.chat.completions.create(
        model=settings.chat_model,
        messages=messages,
        temperature=0.7,
        max_tokens=1500,
    )

    choice = response.choices[0]
    return {
        "content": choice.message.content or "I couldn't generate a response.",
        "model": response.model,
        "tokens": {
            "prompt": response.usage.prompt_tokens if response.usage else 0,
            "completion": response.usage.completion_tokens if response.usage else 0,
        },
    }
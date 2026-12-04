import httpx
from app.config import get_settings

settings = get_settings()

_chroma_base_url = settings.chroma_db_url.rstrip("/")


async def chroma_ensure_collection(collection: str) -> None:
    """Ensure a ChromaDB collection exists."""
    async with httpx.AsyncClient(timeout=30.0) as client:
        await client.post(
            f"{_chroma_base_url}/api/v1/collections",
            json={"name": collection, "get_or_create": True},
        )


async def chroma_upsert(
    collection: str,
    ids: list[str],
    documents: list[str],
    embeddings: list[list[float]],
    metadatas: list[dict] | None = None,
) -> None:
    """Upsert documents with embeddings into ChromaDB."""
    async with httpx.AsyncClient(timeout=60.0) as client:
        payload = {
            "ids": ids,
            "documents": documents,
            "embeddings": embeddings,
        }
        if metadatas:
            payload["metadatas"] = metadatas
        response = await client.post(
            f"{_chroma_base_url}/api/v1/collections/{collection}/upsert",
            json=payload,
        )
        response.raise_for_status()


async def chroma_query(
    collection: str,
    query_embedding: list[float],
    n_results: int = 4,
    include: list[str] | None = None,
) -> dict:
    """Query ChromaDB for similar documents."""
    if include is None:
        include = ["documents", "metadatas", "distances"]

    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(
            f"{_chroma_base_url}/api/v1/collections/{collection}/query",
            json={
                "query_embeddings": [query_embedding],
                "n_results": n_results,
                "include": include,
            },
        )
        response.raise_for_status()
        return response.json()


async def chroma_delete_collection(collection: str) -> None:
    """Delete a ChromaDB collection."""
    async with httpx.AsyncClient(timeout=30.0) as client:
        await client.delete(f"{_chroma_base_url}/api/v1/collections/{collection}")
import { ENV } from "../_core/env";

const CHROMA = ENV.chromaDbUrl.replace(/\/$/, "");

export async function chromaQuery(
  collection: string,
  queryText: string,
  nResults = 4
): Promise<string[]> {
  // Embed via OpenAI
  const embedRes = await fetch(`${ENV.llmApiUrl.replace(/\/$/, "")}/v1/embeddings`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${ENV.llmApiKey}`,
    },
    body: JSON.stringify({ input: queryText, model: ENV.embeddingModel }),
  });
  if (!embedRes.ok) throw new Error("Embedding failed");
  const embedData = (await embedRes.json()) as { data: { embedding: number[] }[] };
  const queryEmbedding = embedData.data[0].embedding;

  // Query ChromaDB
  const res = await fetch(`${CHROMA}/api/v1/collections/${collection}/query`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      query_embeddings: [queryEmbedding],
      n_results: nResults,
      include: ["documents"],
    }),
  });
  if (!res.ok) return [];
  const data = (await res.json()) as { documents?: string[][] };
  return (data.documents?.[0] ?? []).filter(Boolean);
}

export async function chromaUpsert(
  collection: string,
  ids: string[],
  documents: string[],
  embeddings: number[][]
): Promise<void> {
  await fetch(`${CHROMA}/api/v1/collections/${collection}/upsert`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ids, documents, embeddings }),
  });
}

export async function chromaEnsureCollection(collection: string): Promise<void> {
  await fetch(`${CHROMA}/api/v1/collections`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: collection, get_or_create: true }),
  });
}
import { Document } from "langchain/document";
import { assertGeminiConfigured, gemini } from "./gemini";

const BATCH_SIZE = 100;
const EMBEDDING_MODEL = "text-embedding-004";

/**
 * Embed a slice of documents starting at `startIndex`.
 * Returns an array of embedding vectors corresponding to the batch.
 */
export const getEmbeddingBatch = async (
  splitDocs: Document<Record<string, any>>[],
  startIndex: number,
) => {
  const batch = splitDocs.slice(startIndex, startIndex + BATCH_SIZE);
  if (!batch.length) return [];

  assertGeminiConfigured();
  const res = await gemini.models.embedContent({
    model: EMBEDDING_MODEL,
    contents: batch.map((doc) => doc.pageContent),
    config: {
      taskType: "RETRIEVAL_DOCUMENT",
      outputDimensionality: 768,
    },
  });

  return (res.embeddings ?? []).map((e) => e.values ?? []);
};

export const getEmbedding = async (text: string) => {
  try {
    assertGeminiConfigured();
    const query = text.replace(/\n/g, " ");
    const res = await gemini.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: query,
      config: {
        taskType: "RETRIEVAL_QUERY",
        outputDimensionality: 768,
      },
    });
    return res.embeddings?.[0]?.values ?? null;
  } catch (error) {
    console.error("Error generating embedding:", error);
    return null;
  }
};

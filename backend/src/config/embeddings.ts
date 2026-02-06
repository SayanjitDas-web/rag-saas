import "dotenv/config";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import type { EmbeddingFunction } from "chromadb";

const gemini = new GoogleGenerativeAIEmbeddings({
  model: "gemini-embedding-001",
  apiKey: process.env.GEMINI_API_KEY!,
});

export const geminiEmbeddingFunction: EmbeddingFunction = {
  async generate(texts: string[]): Promise<number[][]> {
    return await gemini.embedDocuments(texts);
  },
};

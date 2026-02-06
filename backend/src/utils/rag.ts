import fs from "fs";
import path from "path";
import pdf from "pdf-parse";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Document } from "@langchain/core/documents";
import { vectorStore } from "../config/vectorDb";
import { geminiEmbeddingFunction } from "../config/embeddings";

export const ingestFile = async (url: string, collectionName: string) => {
  let tempFilePath = "";

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Failed to download PDF");
    }

    const buffer = Buffer.from(await response.arrayBuffer());

    tempFilePath = path.join(
      process.cwd(),
      "tmp",
      `${Date.now()}-${collectionName}.pdf`
    );

    fs.mkdirSync(path.dirname(tempFilePath), { recursive: true });
    fs.writeFileSync(tempFilePath, buffer);

    // ✅ STRONG PDF TEXT EXTRACTION
    const pdfData = await pdf(buffer);

    if (!pdfData.text || !pdfData.text.trim()) {
      throw new Error("No text could be extracted from the PDF");
    }

    // Convert to LangChain Document
    const docs = [
      new Document({
        pageContent: pdfData.text,
        metadata: { source: collectionName },
      }),
    ];

    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 500,
      chunkOverlap: 100,
    });

    const chunks = await splitter.splitDocuments(docs);

    const collection = await vectorStore.getCollection({
      name: collectionName,
      embeddingFunction: geminiEmbeddingFunction,
    });

    await collection.add({
      ids: chunks.map((_, i) => `${collectionName}_${Date.now()}_${i}`),
      documents: chunks.map(d => d.pageContent),
    });

  } finally {
    if (tempFilePath && fs.existsSync(tempFilePath)) {
      fs.unlinkSync(tempFilePath);
    }
  }
};


export const query = async (text: string, collectionName: string) => {
  try {
    const collection = await vectorStore.getCollection({ name: collectionName, embeddingFunction: geminiEmbeddingFunction })
    const result = await collection.query({ queryTexts: [text], nResults: 5 })
    return result
  } catch (err: any) {
    throw err
  }
}
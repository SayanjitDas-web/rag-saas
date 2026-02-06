import "dotenv/config"
import { Request, Response } from "express";
import { ingestFile, query } from "../utils/rag";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai"
import { User } from "../models/User.model";

const model = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash",
  apiKey: process.env.GEMINI_API_KEY
})

export const ingest = async (req: Request, res: Response) => {
  try {
    const { url, userId } = req.body;

    if (!url || !userId) {
      return res.status(400).json({
        success: false,
        message: "please provide all fields",
      });
    }

    const user = await User.findById(userId).select("uploadCredit");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.uploadCredit <= 0) {
      return res.status(402).json({
        success: false,
        message: "Insufficient upload credits",
      });
    }

    await User.findByIdAndUpdate(userId, {
      $inc: { uploadCredit: -1 },
    });

    try {
      await ingestFile(url, `${userId}`);

      return res.status(200).json({
        success: true,
        message: "file ingested successfully",
      });

    } catch (ingestError) {
      await User.findByIdAndUpdate(userId, {
        $inc: { uploadCredit: 1 },
      });

      throw ingestError;
    }

  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: err.message || "Internal server error",
    });
  }
};


export const chatSSE = async (req: Request, res: Response) => {
  const { userId, apiKey } = req.params;
  const queryText = req.query.query as string;

  if (!userId || !queryText || !apiKey) {
    return res.status(400).json({
      success: false,
      message: "userId , apiKey and query are required",
    });
  }

  const user = await User.findOne({ apikey: apiKey })

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "user with apikey not found",
    });
  }

  const match = user.apikey == apiKey

  if (!match) {
    return res.status(404).json({
      success: false,
      message: "invalid apikey",
    });
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  let clientClosed = false;
  req.on("close", () => {
    clientClosed = true;
    res.end();
  });

  try {
    let context = "";
    const result = await query(queryText, `${userId}`);

    result?.documents?.forEach((doc: (string | null)[]) => {
      context += doc.join(" ") + "\n";
    });

    const systemMessage = `
You are a private AI assistant for a SaaS RAG chatbot.

RULES:
- Answer ONLY using the provided context.
- If the answer is not present, respond:
  "I don't have enough information in your documents to answer that."
- Do NOT hallucinate.
- Be clear, concise, and helpful.

USER DOCUMENT CONTEXT:
---------------------
${context || "No relevant context found."}
---------------------
`;


    const userPrompt = `
User Question:
"${queryText}"

Answer strictly from the context above.
`;

    const stream = await model.stream([
      { role: "system", content: systemMessage },
      {
        role: "user",
        content: `User Question:\n"${queryText}"\n\nAnswer strictly from the context above.`,
      },
    ]);


    for await (const chunk of stream) {
      if (clientClosed) break;

      const token = chunk.content;
      if (token) {
        res.write(`data: ${JSON.stringify({ token })}\n\n`);
      }
    }

    if (!clientClosed) {
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    }

  } catch (err: any) {
    if (!clientClosed) {
      res.write(
        `data: ${JSON.stringify({
          error: err.message || "Internal server error",
        })}\n\n`
      );
      res.end();
    }
  }
};
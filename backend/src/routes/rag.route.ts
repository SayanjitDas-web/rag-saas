import { Router } from "express";
import { ingest, chatSSE } from "../controllers/rag.controller";

const router = Router();

router.post("/ingest", ingest);
router.get("/chat/:userId/:apiKey", chatSSE); // /chat/:userId/:apiKey?query=

export default router;
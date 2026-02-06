import { pdfUploader } from "../middlewares/upload";
import { auth } from "../middlewares/auth";
import { uploadPdf } from "../controllers/upload.controller";
import { Router } from "express";

const router = Router()

router.post("/pdf", auth, pdfUploader.single("file"), uploadPdf)

export default router
import { auth } from "../middlewares/auth";
import { getAPdf , getAllPdfOfAUser, deleteAPdf } from "../controllers/pdf.controller";
import { Router } from "express";

const router = Router()

router.get("/all", auth, getAllPdfOfAUser)
router.get("/:pdfId", auth, getAPdf)
router.delete("/delete/:fileId", auth, deleteAPdf)

export default router
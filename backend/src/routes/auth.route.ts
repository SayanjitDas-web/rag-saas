import { Router } from "express";
import { register, login, logout, me, refresh } from "../controllers/auth.controller";
import { auth } from "../middlewares/auth";

const router = Router()

router.post("/register", register)
router.post("/login", login)
router.post("/refresh", refresh)

router.post("/logout", auth, logout)
router.get("/me", auth, me)

export default router
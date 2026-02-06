import "dotenv/config"
import express from "express";
import authRouter from "./routes/auth.route"
import uploadRouter from './routes/upload.route'
import pdfRouter from "./routes/pdf.route"
import ragRouter from "./routes/rag.route"
import {connectDB} from "./config/db"
import cookieParser from "cookie-parser";
import cors from "cors"

const app = express()
const port = process.env.PORT || 3000

connectDB()

app.use(cors({origin:"*", credentials: true}))
app.use(cookieParser())
app.use(express.json())
app.use(express.urlencoded({extended: true}))

app.use("/api/auth", authRouter)
app.use("/api/upload", uploadRouter)
app.use("/api/pdf", pdfRouter)
app.use("/api/rag", ragRouter)

app.listen(port,()=>{
    console.log(`server is started at port:${port}`)
})
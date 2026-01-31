import "dotenv/config"
import express from "express";
import authrouter from "./routes/auth.route"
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

app.use("/api/auth",authrouter)

app.listen(port,()=>{
    console.log(`server is started at port:${port}`)
})
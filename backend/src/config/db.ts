import "dotenv/config"
import mongoose from "mongoose"

export const connectDB = async () => {
    try{
        const con = await mongoose.connect(`${process.env.MONGO_URI}`)
        console.log("connected to mongodb successfully on port:", con.connection.port)
    }catch(err: any){
        console.log("failed to connect with mongodb, err: ", err)
    }
}
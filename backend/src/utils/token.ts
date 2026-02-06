import "dotenv/config"
import jwt , {SignOptions} from "jsonwebtoken"
import { UserType } from "../types/user.type"

const JWT_SECRET = process.env.JWT_SECRET as string;

export const generateRefreshToken = (user: UserType): string => {
   const token = jwt.sign({id:user._id,email:user.email}, JWT_SECRET, {expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d"} as SignOptions)
   return token
}

export const generateAccessToken = (user: UserType): string => {
    const token = jwt.sign({id:user._id,email:user.email}, JWT_SECRET, {expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "1d"} as SignOptions)
    return token
}
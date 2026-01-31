import "dotenv/config";
import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { ObjectId } from "mongoose";

const JWT_SECRET = process.env.JWT_SECRET as string;

interface AuthJwtPayload extends JwtPayload {
  id: ObjectId;
  email: string;
}

export interface RequestWithUser extends Request {
  user: {
    _id: ObjectId;
    email: string;
  };
}

export const auth = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Invalid auth header" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    if (typeof decoded === "string") {
      return res.status(401).json({ message: "Invalid token" });
    }

    const payload = decoded as AuthJwtPayload;

    (req as RequestWithUser).user = {
      _id: payload.id,
      email: payload.email,
    };

    next();
  } catch {
    return res.status(401).json({ message: "Token expired or invalid" });
  }
};

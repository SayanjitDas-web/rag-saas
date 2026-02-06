import { Request, Response } from "express";
import { imagekit } from "../config/imagekit";
import jwt from "jsonwebtoken";
import { User } from "../models/User.model";
import { Pdf } from "../models/Pdf.model";

export const uploadPdf = async (req: Request, res: Response) => {
  try {
    const file = req.file;
    const { refreshToken } = req.cookies;

    if (!file) {
      return res.status(400).json({ message: "No PDF uploaded" });
    }

    if (!refreshToken) {
      return res.status(400).json({ success: false, message: "token not found" });
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_SECRET as string
    ) as { id: string; email: string };

    const user = await User.findById(decoded.id).select("-password -refreshToken");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const base64File = file.buffer.toString("base64");

    const result = await imagekit.files.upload({
      file: base64File,
      fileName: file.originalname,
      folder: `/pdfs/${user._id}`,
    });

    const pdf = await Pdf.create({userId:user._id,url: result.url, fileId: result.fileId, name: result.name, size: result.size})

    return res.json({
      success: true,
      pdf
    });
    
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ success: false, error: err.message });
  }
};

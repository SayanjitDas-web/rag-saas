import { Request, Response } from "express";
import { Pdf } from "../models/Pdf.model";
import { RequestWithUser } from "../middlewares/auth";
import { imagekit } from "../config/imagekit";

export const getAPdf = async (req: Request, res: Response) => {
  try {
    const { pdfId } = req.params;
    const userId = (req as RequestWithUser).user._id;

    if (!pdfId) {
      return res.status(400).json({ message: "No PDF Id provided" });
    }

    const pdf = await Pdf.findOne({
      _id: pdfId,
      userId,
    }).select("-userId");

    if (!pdf) {
      return res.status(404).json({
        success: false,
        message: "PDF not found or access denied",
      });
    }

    return res.status(200).json({ success: true, pdf });

  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};


export const getAllPdfOfAUser = async (req: Request, res: Response) => {
  try {
    const userId = (req as RequestWithUser).user._id;

    const pdfs = await Pdf.find({ userId });

    return res.status(200).json({
      success: true,
      pdfs,
    });

  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};


export const deleteAPdf = async (req: Request, res: Response) => {
  try {
    const { fileId } = req.params;
    const userId = (req as RequestWithUser).user._id;

    if (!fileId) {
      return res.status(400).json({ message: "No file Id provided" });
    }

    // 🔍 Find PDF & verify ownership
    const pdf = await Pdf.findOne({ fileId, userId });
    if (!pdf) {
      return res.status(404).json({
        success: false,
        message: "PDF not found or access denied",
      });
    }

    // 🗑️ Delete from ImageKit first
    await imagekit.files.delete(fileId as string);

    // 🗑️ Delete from DB
    await Pdf.deleteOne({ _id: pdf._id });

    // 🧠 (Optional but recommended)
    // await vectorStore.delete({
    //   collection: `${userId}`,
    //   filter: { fileId },
    // });

    return res.status(200).json({
      success: true,
      message: `File deleted successfully`,
    });

  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};

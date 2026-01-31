import { Request, Response } from "express";
import { User } from "../models/User.model";
import bcrypt from "bcrypt";
import { generateAccessToken, generateRefreshToken } from "../utils/token";
import { RequestWithUser } from "../middlewares/auth";
import jwt from "jsonwebtoken";

export const register = async (req: Request, res: Response) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "please provide all values" });
    }
    const user = await User.create({ username, email, password });

    return res
      .status(200)
      .json({ success: true, message: "User registered successfully" });
  } catch (err: any) {
    return res.status(500).json({ error: err });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "please provide all values" });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "user not found. Invalid credentials",
      });
    }
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res
        .status(401)
        .json({ success: false, message: "wrong password" });
    }
    const refreshToken = generateRefreshToken(user);
    const accessToken = generateAccessToken(user);

    user.refreshToken = refreshToken
    user.save()

    res.cookie("refreshToken", refreshToken, {
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });
    return res.status(200).json({ success: true, accessToken });
  } catch (err: any) {
    return res.status(500).json({ error: err });
  }
};

export const refresh = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.cookies;

    if (!refreshToken) {
      return res.status(400).json({ success: false, message: "token not found" });
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_SECRET as string,
    ) as { id: string; email: string };

    const user = await User.findOne({ _id: decoded.id, email: decoded.email });

    if(refreshToken !== user?.refreshToken){
        return res.status(400).json({ success: false, message: "invalid token" });
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "user not found. Token may expired , login again",
      });
    }
    const accessToken = generateAccessToken(user);
    return res.status(200).json({ success: true, accessToken });
  } catch (err: any) {
    return res.status(500).json({ error: err });
  }
};

export const logout = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.cookies;

    if (!refreshToken) {
      return res.status(400).json({ success: false, message: "token not found" });
    }
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });
    return res
      .status(200)
      .json({ success: true, message: "logged out successfully" });
  } catch (err: any) {
    return res.status(500).json({ error: err });
  }
};

export const me = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.cookies;
    if (!refreshToken) {
      return res.status(400).json({ success: false, message: "token not found" });
    }
    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_SECRET as string,
    ) as { id: string; email: string };
    const user = await User.findById(decoded.id).select("-password -refreshToken");
    return res.status(200).json({ success: true, user });
  } catch (err: any) {
    return res.status(500).json({ error: err });
  }
};

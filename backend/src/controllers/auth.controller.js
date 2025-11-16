import bcrypt from "bcryptjs";
import { StatusCodes } from "http-status-codes";
import { User } from "../models/User.js";
import { generateTokenId, signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt.js";

function cookieOptions(maxAgeMs) {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    maxAge: maxAgeMs,
    path: "/",
  };
}

export async function register(req, res) {
	const { email, password, name, role } = req.body;
	if (!email || !password || !name || !role) {
		return res.status(StatusCodes.BAD_REQUEST).json({ message: "Missing fields" });
	}
	if (!["doctor", "patient", "admin"].includes(role)) {
		return res.status(StatusCodes.BAD_REQUEST).json({ message: "Invalid role" });
	}
	const exists = await User.findOne({ email });
	if (exists) {
		return res.status(StatusCodes.CONFLICT).json({ message: "Email already registered" });
	}
	const passwordHash = await bcrypt.hash(password, 10);
	const refreshTokenId = generateTokenId();
	const user = await User.create({ email, passwordHash, name, role, isApproved: role !== "doctor", refreshTokenId });
	const payload = { userId: user._id.toString(), role: user.role, name: user.name };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken({ ...payload, tokenId: refreshTokenId });
    // Set httpOnly cookies for session persistence
    res.cookie("accessToken", accessToken, cookieOptions(15 * 60 * 1000)); // 15 minutes
    res.cookie("refreshToken", refreshToken, cookieOptions(7 * 24 * 60 * 60 * 1000)); // 7 days
    return res.status(StatusCodes.CREATED).json({ user: payload });
}

export async function login(req, res) {
	const { email, password } = req.body;
	const user = await User.findOne({ email });
	if (!user) {
		return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Invalid credentials" });
	}
	const ok = await user.comparePassword(password);
	if (!ok) {
		return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Invalid credentials" });
	}
	const payload = { userId: user._id.toString(), role: user.role, name: user.name };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken({ ...payload, tokenId: user.refreshTokenId });
    // Set httpOnly cookies for session persistence
    res.cookie("accessToken", accessToken, cookieOptions(15 * 60 * 1000));
    res.cookie("refreshToken", refreshToken, cookieOptions(7 * 24 * 60 * 60 * 1000));
    return res.json({ user: payload });
}

export async function refresh(req, res) {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!refreshToken) {
        return res.status(StatusCodes.BAD_REQUEST).json({ message: "Missing refresh token" });
    }
    try {
        const decoded = verifyRefreshToken(refreshToken);
        const user = await User.findById(decoded.userId).lean();
        if (!user || user.refreshTokenId !== decoded.tokenId) {
            return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Invalid refresh token" });
        }
        const payload = { userId: user._id.toString(), role: user.role, name: user.name };
        const accessToken = signAccessToken(payload);
        // Update accessToken cookie
        res.cookie("accessToken", accessToken, cookieOptions(15 * 60 * 1000));
        return res.json({ accessToken });
    } catch (_e) {
        return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Invalid refresh token" });
    }
}

export async function logout(_req, res) {
    res.clearCookie("accessToken", { path: "/" });
    res.clearCookie("refreshToken", { path: "/" });
    return res.json({ ok: true });
}



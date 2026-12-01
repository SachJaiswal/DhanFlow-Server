// =====================================================
// IMPORTS
// =====================================================

import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

import { IJwtPayload } from "../../../domain/interface/IAuthRepository";
import { env } from "../../../infrastructure/config/env";
import TokenBlacklistRepository from "../../../infrastructure/repositories/TokenBlacklistRepository";

// =====================================================
// EXPRESS REQUEST AUGMENTATION
// =====================================================

declare global {
  namespace Express {
    interface Request {
      user?: IJwtPayload;
      token?: string;
    }
  }
}

// =====================================================
// AUTHENTICATE JWT MIDDLEWARE
// =====================================================

const tokenBlacklistRepository = new TokenBlacklistRepository();

const extractToken = (req: Request): string | null => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }

  if (req.cookies?.auth_token) {
    return req.cookies.auth_token;
  }

  return null;
};

export const authenticateJWT = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const token = extractToken(req);

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Authentication token is required.",
      });
      return;
    }

    if (!env.jwtSecret) {
      res.status(500).json({
        success: false,
        message: "JWT_SECRET is not configured.",
      });
      return;
    }

    const decoded = jwt.verify(token, env.jwtSecret) as IJwtPayload;

    if (decoded.jti) {
      const isRevoked = await tokenBlacklistRepository.isTokenRevoked(
        decoded.jti,
      );
      if (isRevoked) {
        res.status(401).json({
          success: false,
          message: "Session has been logged out. Please login again.",
        });
        return;
      }
    }

    req.user = decoded;
    req.token = token;
    next();
  } catch (_error) {
    res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};

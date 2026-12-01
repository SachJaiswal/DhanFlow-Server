// =====================================================
// IMPORTS
// =====================================================

import { Request, Response } from "express";

import AuthService from "../../../application/services/auth_service";
import { env } from "../../../infrastructure/config/env";

// =====================================================
// CONSTANTS
// =====================================================

const AUTH_COOKIE_NAME = "auth_token";
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

// =====================================================
// AUTH CONTROLLER
// =====================================================

class AuthController {
  // =====================================================
  // LOGIN
  // =====================================================

  static async login(req: Request, res: Response): Promise<void> {
    try {
      const result = await AuthService.login(req.body);

      res.cookie(AUTH_COOKIE_NAME, result.token, {
        httpOnly: true,
        secure: env.nodeEnv === "production",
        sameSite: "lax",
        maxAge: THIRTY_DAYS_MS,
      });

      res.status(200).json({
        success: true,
        message: "Login successful.",
        data: result,
      });
    } catch (error: any) {
      const isValidationError =
        error.message === "Email or User ID is required." ||
        error.message === "Password is required.";

      res.status(isValidationError ? 400 : 401).json({
        success: false,
        message: error.message,
      });
    }
  }

  // =====================================================
  // LOGOUT
  // =====================================================

  static async logout(req: Request, res: Response): Promise<void> {
    try {
      if (req.user?.jti) {
        await AuthService.logout(req.user.jti, req.user.exp);
      }

      res.clearCookie(AUTH_COOKIE_NAME, {
        httpOnly: true,
        secure: env.nodeEnv === "production",
        sameSite: "lax",
      });

      res.status(200).json({
        success: true,
        message: "Logged out successfully.",
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // =====================================================
  // GET CURRENT USER
  // =====================================================

  static async me(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user?.user_generated_id) {
        res.status(401).json({
          success: false,
          message: "Unauthorized.",
        });
        return;
      }

      const user = await AuthService.getCurrentUser(req.user.user_generated_id);

      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error: any) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  }
}

export default AuthController;

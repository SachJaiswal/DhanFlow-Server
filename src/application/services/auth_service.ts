// =====================================================
// IMPORTS
// =====================================================

import bcrypt from "bcrypt";
import crypto from "crypto";
import jwt from "jsonwebtoken";

import {
  IJwtPayload,
  ILoginInput,
  ILoginResult,
  ISanitizedUser,
} from "../../domain/interface/IAuthRepository";
import { IUser } from "../../domain/interface/IUserRepository";
import { env } from "../../infrastructure/config/env";
import TokenBlacklistRepository from "../../infrastructure/repositories/TokenBlacklistRepository";
import UserRepository from "../../infrastructure/repositories/UserRepository";

// =====================================================
// AUTH SERVICE
// =====================================================

const userRepository = new UserRepository();
const tokenBlacklistRepository = new TokenBlacklistRepository();

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

class AuthService {
  private static sanitizeUser(user: IUser): ISanitizedUser {
    const { password: _password, ...sanitizedUser } = user;
    return sanitizedUser;
  }

  private static getJwtSecret(): string {
    if (!env.jwtSecret) {
      throw new Error("JWT_SECRET is not configured.");
    }
    return env.jwtSecret;
  }

  // =====================================================
  // LOGIN
  // =====================================================

  static async login(input: ILoginInput): Promise<ILoginResult> {
    const email = input.email?.trim().toLowerCase();
    const userId = input.user_id?.trim();
    const password = input.password;

    if (!email && !userId) {
      throw new Error("Email or User ID is required.");
    }

    if (!password?.trim()) {
      throw new Error("Password is required.");
    }

    const user = email
      ? await userRepository.findByEmail(email)
      : await userRepository.findByUserId(userId!);

    if (!user) {
      throw new Error("Invalid credentials.");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new Error("Invalid credentials.");
    }

    const expiresIn = env.jwtExpiresIn || "30d";
    const payload: IJwtPayload = {
      jti: crypto.randomUUID(),
      user_generated_id: user.user_generated_id,
      user_id: user.user_id,
      email: user.email,
      name: user.name,
    };

    const token = jwt.sign(payload, this.getJwtSecret(), {
      expiresIn: expiresIn as jwt.SignOptions["expiresIn"],
    });

    return {
      token,
      expiresIn,
      user: this.sanitizeUser(user),
    };
  }

  // =====================================================
  // LOGOUT
  // =====================================================

  static async logout(jti: string, exp?: number): Promise<void> {
    if (!jti) {
      return;
    }

    const expiresAt = exp
      ? new Date(exp * 1000)
      : new Date(Date.now() + THIRTY_DAYS_MS);

    await tokenBlacklistRepository.revokeToken(jti, expiresAt);
  }

  // =====================================================
  // GET CURRENT USER
  // =====================================================

  static async getCurrentUser(
    user_generated_id: string,
  ): Promise<ISanitizedUser> {
    const user = await userRepository.findByGeneratedId(user_generated_id);

    if (!user) {
      throw new Error("User not found.");
    }

    return this.sanitizeUser(user);
  }
}

export default AuthService;

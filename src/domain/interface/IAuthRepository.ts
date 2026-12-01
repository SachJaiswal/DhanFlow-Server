// =====================================================
// IMPORTS
// =====================================================

import { IUser } from "./IUserRepository";

// =====================================================
// AUTH INTERFACES
// =====================================================

export interface ILoginInput {
  email?: string;
  user_id?: string;
  password: string;
}

export interface IJwtPayload {
  jti: string;
  user_generated_id: string;
  user_id: string;
  email: string;
  name: string;
  iat?: number;
  exp?: number;
}

export type ISanitizedUser = Omit<IUser, "password">;

export interface ILoginResult {
  token: string;
  expiresIn: string;
  user: ISanitizedUser;
}

export interface IRevokedToken {
  jti: string;
  expiresAt: Date;
  revokedAt: Date;
}

// =====================================================
// TOKEN BLACKLIST REPOSITORY INTERFACE
// =====================================================

export interface ITokenBlacklistRepository {
  revokeToken(jti: string, expiresAt: Date): Promise<void>;
  isTokenRevoked(jti: string): Promise<boolean>;
}

// =====================================================
// IMPORTS
// =====================================================

import bcrypt from "bcrypt";
import crypto from "crypto";

import UserModel from "../../domain/entities/user.entity";
import { IUser } from "../../domain/interface/IUserRepository";
import UserRepository from "../../infrastructure/repositories/UserRepository";

// =====================================================
// USER SERVICE
// =====================================================

const userRepository = new UserRepository();

class UserService {
  // =====================================================
  // VALIDATE USER DATA
  // =====================================================

  private static validateUserData(user: Partial<IUser>): void {
    if (!user.name?.trim()) {
      throw new Error("Name is required.");
    }

    if (!user.email?.trim()) {
      throw new Error("Email is required.");
    }

    if (!user.phone_number?.trim()) {
      throw new Error("Phone number is required.");
    }

    if (!user.user_id?.trim()) {
      throw new Error("User ID is required.");
    }

    if (!user.password?.trim()) {
      throw new Error("Password is required.");
    }

    if (!user.created_by?.trim()) {
      throw new Error("Created By is required.");
    }
  }

  // =====================================================
  // ADD USER
  // =====================================================

  static async addUser(
    user: Omit<IUser, "user_generated_id" | "created_at" | "updated_at">,
  ): Promise<UserModel> {
    this.validateUserData(user);

    const existingEmail = await userRepository.findByEmail(
      user.email.trim().toLowerCase(),
    );

    if (existingEmail) {
      throw new Error("Email already exists.");
    }

    const existingUserId = await userRepository.findByUserId(
      user.user_id.trim(),
    );

    if (existingUserId) {
      throw new Error("User ID already exists.");
    }

    const hashedPassword = await bcrypt.hash(user.password, 10);

    const now = new Date();

    const newUser = new UserModel({
      user_generated_id: crypto.randomUUID(),
      name: user.name.trim(),
      email: user.email.trim().toLowerCase(),
      phone_number: user.phone_number.trim(),
      user_id: user.user_id.trim(),
      password: hashedPassword,
      created_by: user.created_by.trim(),
      created_at: now,
      updated_at: now,
    });

    await userRepository.create(newUser);

    return newUser;
  }

  // =====================================================
  // GET ALL USERS
  // =====================================================

  static async getUsers(): Promise<UserModel[]> {
    return userRepository.listAll();
  }

  // =====================================================
  // GET USER BY GENERATED ID
  // =====================================================

  static async getUserByGeneratedId(
    user_generated_id: string,
  ): Promise<UserModel> {
    const user = await userRepository.findByGeneratedId(user_generated_id);

    if (!user) {
      throw new Error("User not found.");
    }

    return user;
  }

  // =====================================================
  // UPDATE USER
  // =====================================================

  static async updateUser(
    user_generated_id: string,
    user: Partial<IUser>,
  ): Promise<UserModel> {
    const existingUser = await userRepository.findByGeneratedId(user_generated_id);

    if (!existingUser) {
      throw new Error("User not found.");
    }

    if (user.email && user.email.trim().toLowerCase() !== existingUser.email) {
      const emailExists = await userRepository.findByEmail(
        user.email.trim().toLowerCase(),
      );

      if (emailExists && emailExists.user_generated_id !== user_generated_id) {
        throw new Error("Email already exists.");
      }
    }

    if (user.user_id && user.user_id.trim() !== existingUser.user_id) {
      const userIdExists = await userRepository.findByUserId(
        user.user_id.trim(),
      );

      if (
        userIdExists &&
        userIdExists.user_generated_id !== user_generated_id
      ) {
        throw new Error("User ID already exists.");
      }
    }

    let password = existingUser.password;

    if (user.password?.trim()) {
      password = await bcrypt.hash(user.password.trim(), 10);
    }

    const updatedUser: UserModel = new UserModel({
      ...existingUser,
      ...user,
      email: user.email ? user.email.trim().toLowerCase() : existingUser.email,
      user_id: user.user_id ? user.user_id.trim() : existingUser.user_id,
      name: user.name ? user.name.trim() : existingUser.name,
      phone_number: user.phone_number
        ? user.phone_number.trim()
        : existingUser.phone_number,
      created_by: user.created_by
        ? user.created_by.trim()
        : existingUser.created_by,
      password,
      updated_at: new Date(),
    });

    await userRepository.update(user_generated_id, updatedUser);

    return updatedUser;
  }

  // =====================================================
  // DELETE USER
  // =====================================================

  static async deleteUser(user_generated_id: string): Promise<void> {
    const user = await userRepository.findByGeneratedId(user_generated_id);

    if (!user) {
      throw new Error("User not found.");
    }

    await userRepository.delete(user_generated_id);
  }
}

export default UserService;

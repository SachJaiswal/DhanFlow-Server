// =====================================================
// IMPORTS
// =====================================================

import { Request, Response } from "express";

import UserService from "../../../application/services/user_service";

// =====================================================
// REQUEST PARAMS
// =====================================================

interface UserParams {
  user_generated_id: string;
}

// =====================================================
// USER CONTROLLER
// =====================================================

class UserController {
  // =====================================================
  // ADD USER
  // =====================================================

  static async addUser(req: Request, res: Response): Promise<void> {
    try {
      const user = await UserService.addUser(req.body);

      res.status(201).json({
        success: true,
        message: "User created successfully.",
        data: user,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  // =====================================================
  // GET ALL USERS
  // =====================================================

  static async getUsers(req: Request, res: Response): Promise<void> {
    try {
      const users = await UserService.getUsers();

      res.status(200).json({
        success: true,
        data: users,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // =====================================================
  // GET USER BY GENERATED ID
  // =====================================================

  static async getUserByGeneratedId(
    req: Request<UserParams>,
    res: Response,
  ): Promise<void> {
    try {
      const { user_generated_id } = req.params;

      const user = await UserService.getUserByGeneratedId(user_generated_id);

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

  // =====================================================
  // UPDATE USER
  // =====================================================

  static async updateUser(
    req: Request<UserParams>,
    res: Response,
  ): Promise<void> {
    try {
      const { user_generated_id } = req.params;

      const updatedUser = await UserService.updateUser(
        user_generated_id,
        req.body,
      );

      res.status(200).json({
        success: true,
        message: "User updated successfully.",
        data: updatedUser,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  // =====================================================
  // DELETE USER
  // =====================================================

  static async deleteUser(
    req: Request<UserParams>,
    res: Response,
  ): Promise<void> {
    try {
      const { user_generated_id } = req.params;

      await UserService.deleteUser(user_generated_id);

      res.status(200).json({
        success: true,
        message: "User deleted successfully.",
      });
    } catch (error: any) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  }
}

export default UserController;

// =====================================================
// IMPORTS
// =====================================================

import express from "express";

import UserController from "../controllers/user_controller";

// =====================================================
// ROUTER
// =====================================================

const user_router = express.Router();

// =====================================================
// ADD USER
// =====================================================

user_router.post("/add-user", UserController.addUser);

// =====================================================
// GET ALL USERS
// =====================================================

user_router.get("/get-users", UserController.getUsers);

// =====================================================
// GET USER BY GENERATED ID
// =====================================================

user_router.get(
  "/get-user-by-id/:user_generated_id",
  UserController.getUserByGeneratedId,
);

// =====================================================
// UPDATE USER
// =====================================================

user_router.put("/update-user/:user_generated_id", UserController.updateUser);

// =====================================================
// DELETE USER
// =====================================================

user_router.delete(
  "/delete-user/:user_generated_id",
  UserController.deleteUser,
);

export default user_router;

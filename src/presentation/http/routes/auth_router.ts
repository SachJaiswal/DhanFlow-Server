// =====================================================
// IMPORTS
// =====================================================

import express from "express";

import AuthController from "../controllers/auth_controller";
import { authenticateJWT } from "../middelwares/auth";

// =====================================================
// ROUTER
// =====================================================

const auth_router = express.Router();

// =====================================================
// LOGIN
// =====================================================

auth_router.post("/auth/login", AuthController.login);

// =====================================================
// LOGOUT
// =====================================================

auth_router.post("/auth/logout", authenticateJWT, AuthController.logout);

// =====================================================
// CURRENT USER
// =====================================================

auth_router.get("/auth/me", authenticateJWT, AuthController.me);

export default auth_router;

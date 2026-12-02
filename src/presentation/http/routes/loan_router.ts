// =====================================================
// IMPORTS
// =====================================================

import express from "express";

import LoanController from "../controllers/loan_controller";
import { authenticateJWT } from "../middelwares/auth";

// =====================================================
// ROUTER
// =====================================================

const loan_router = express.Router();

// =====================================================
// LOAN & EMI ROUTES (ALL PROTECTED)
// =====================================================

loan_router.post("/loans", authenticateJWT, LoanController.addLoan);
loan_router.get("/loans", authenticateJWT, LoanController.getLoans);
loan_router.get(
  "/loans/:loan_id",
  authenticateJWT,
  LoanController.getLoanById,
);
loan_router.put("/loans/:loan_id", authenticateJWT, LoanController.updateLoan);
loan_router.post(
  "/loans/:loan_id/pay",
  authenticateJWT,
  LoanController.payLoan,
);
loan_router.delete(
  "/loans/:loan_id",
  authenticateJWT,
  LoanController.deleteLoan,
);

export default loan_router;

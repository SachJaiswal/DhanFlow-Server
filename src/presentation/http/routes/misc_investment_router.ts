// =====================================================
// IMPORTS
// =====================================================

import express from "express";

import MiscInvestmentController from "../controllers/misc_investment_controller";
import { authenticateJWT } from "../middelwares/auth";

// =====================================================
// ROUTER
// =====================================================

const misc_investment_router = express.Router();

// =====================================================
// MISC INVESTMENT ROUTES (ALL PROTECTED)
// =====================================================

misc_investment_router.post(
  "/investments",
  authenticateJWT,
  MiscInvestmentController.addInvestment,
);
misc_investment_router.get(
  "/investments",
  authenticateJWT,
  MiscInvestmentController.getInvestments,
);
misc_investment_router.get(
  "/investments/:investment_id",
  authenticateJWT,
  MiscInvestmentController.getInvestmentById,
);
misc_investment_router.put(
  "/investments/:investment_id",
  authenticateJWT,
  MiscInvestmentController.updateInvestment,
);
misc_investment_router.post(
  "/investments/:investment_id/pay",
  authenticateJWT,
  MiscInvestmentController.payInvestment,
);
misc_investment_router.delete(
  "/investments/:investment_id",
  authenticateJWT,
  MiscInvestmentController.deleteInvestment,
);

export default misc_investment_router;

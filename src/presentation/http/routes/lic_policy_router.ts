// =====================================================
// IMPORTS
// =====================================================

import express from "express";

import LicPolicyController from "../controllers/lic_policy_controller";
import { authenticateJWT } from "../middelwares/auth";

// =====================================================
// ROUTER
// =====================================================

const lic_policy_router = express.Router();

// =====================================================
// LIC POLICY ROUTES (ALL PROTECTED)
// =====================================================

lic_policy_router.post("/lic", authenticateJWT, LicPolicyController.addPolicy);
lic_policy_router.get("/lic", authenticateJWT, LicPolicyController.getPolicies);
lic_policy_router.get(
  "/lic/:lic_id",
  authenticateJWT,
  LicPolicyController.getPolicyById,
);
lic_policy_router.put(
  "/lic/:lic_id",
  authenticateJWT,
  LicPolicyController.updatePolicy,
);
lic_policy_router.post(
  "/lic/:lic_id/pay",
  authenticateJWT,
  LicPolicyController.payPolicy,
);
lic_policy_router.delete(
  "/lic/:lic_id",
  authenticateJWT,
  LicPolicyController.deletePolicy,
);

export default lic_policy_router;

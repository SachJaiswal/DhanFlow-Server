// =====================================================
// IMPORTS
// =====================================================

import express from "express";

import RentPropertyController from "../controllers/rent_property_controller";
import { authenticateJWT } from "../middelwares/auth";

// =====================================================
// ROUTER
// =====================================================

const rent_property_router = express.Router();

// =====================================================
// RENT PROPERTY ROUTES (ALL PROTECTED)
// =====================================================

rent_property_router.post(
  "/rent",
  authenticateJWT,
  RentPropertyController.addProperty,
);
rent_property_router.get(
  "/rent",
  authenticateJWT,
  RentPropertyController.getProperties,
);
rent_property_router.get(
  "/rent/:property_id",
  authenticateJWT,
  RentPropertyController.getPropertyById,
);
rent_property_router.put(
  "/rent/:property_id",
  authenticateJWT,
  RentPropertyController.updateProperty,
);
rent_property_router.post(
  "/rent/:property_id/collect",
  authenticateJWT,
  RentPropertyController.collectRent,
);
rent_property_router.delete(
  "/rent/:property_id",
  authenticateJWT,
  RentPropertyController.deleteProperty,
);

export default rent_property_router;

// =====================================================
// IMPORTS
// =====================================================

import { Request, Response } from "express";

import RentPropertyService from "../../../application/services/rent_property_service";

// =====================================================
// RENT PROPERTY CONTROLLER
// =====================================================

class RentPropertyController {
  // =====================================================
  // ADD PROPERTY
  // =====================================================

  static async addProperty(req: Request, res: Response): Promise<void> {
    try {
      const property = await RentPropertyService.addProperty(
        req.user!.user_generated_id,
        req.body,
      );

      res.status(201).json({
        success: true,
        message: "Rental property added successfully.",
        data: property,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  // =====================================================
  // GET ALL PROPERTIES
  // =====================================================

  static async getProperties(req: Request, res: Response): Promise<void> {
    try {
      const result = await RentPropertyService.getProperties(
        req.user!.user_generated_id,
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // =====================================================
  // GET PROPERTY BY ID
  // =====================================================

  static async getPropertyById(req: Request, res: Response): Promise<void> {
    try {
      const result = await RentPropertyService.getPropertyById(
        req.user!.user_generated_id,
        String(req.params.property_id),
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  }

  // =====================================================
  // UPDATE PROPERTY
  // =====================================================

  static async updateProperty(req: Request, res: Response): Promise<void> {
    try {
      const property = await RentPropertyService.updateProperty(
        req.user!.user_generated_id,
        String(req.params.property_id),
        req.body,
      );

      res.status(200).json({
        success: true,
        message: "Rental property updated successfully.",
        data: property,
      });
    } catch (error: any) {
      const status =
        error.message === "Rental property not found." ? 404 : 400;
      res.status(status).json({
        success: false,
        message: error.message,
      });
    }
  }

  // =====================================================
  // COLLECT RENT
  // =====================================================

  static async collectRent(req: Request, res: Response): Promise<void> {
    try {
      const result = await RentPropertyService.collectRent(
        req.user!.user_generated_id,
        String(req.params.property_id),
        req.body || {},
      );

      res.status(200).json({
        success: true,
        message: "Rent recorded and added to total received amount.",
        data: result,
      });
    } catch (error: any) {
      const status =
        error.message === "Rental property not found." ? 404 : 400;
      res.status(status).json({
        success: false,
        message: error.message,
      });
    }
  }

  // =====================================================
  // DELETE PROPERTY
  // =====================================================

  static async deleteProperty(req: Request, res: Response): Promise<void> {
    try {
      await RentPropertyService.deleteProperty(
        req.user!.user_generated_id,
        String(req.params.property_id),
      );

      res.status(200).json({
        success: true,
        message: "Rental property deleted successfully.",
      });
    } catch (error: any) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  }
}

export default RentPropertyController;

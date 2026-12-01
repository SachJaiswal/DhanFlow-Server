// =====================================================
// IMPORTS
// =====================================================

import { Request, Response } from "express";

import LicPolicyService from "../../../application/services/lic_policy_service";

// =====================================================
// LIC POLICY CONTROLLER
// =====================================================

class LicPolicyController {
  // =====================================================
  // ADD POLICY
  // =====================================================

  static async addPolicy(req: Request, res: Response): Promise<void> {
    try {
      const policy = await LicPolicyService.addPolicy(
        req.user!.user_generated_id,
        req.body,
      );

      res.status(201).json({
        success: true,
        message: "LIC policy added successfully.",
        data: policy,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  // =====================================================
  // GET ALL POLICIES
  // =====================================================

  static async getPolicies(req: Request, res: Response): Promise<void> {
    try {
      const result = await LicPolicyService.getPolicies(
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
  // GET POLICY BY ID
  // =====================================================

  static async getPolicyById(
    req: Request,
    res: Response,
  ): Promise<void> {
    try {
      const result = await LicPolicyService.getPolicyById(
        req.user!.user_generated_id,
        String(req.params.lic_id),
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
  // UPDATE POLICY
  // =====================================================

  static async updatePolicy(
    req: Request,
    res: Response,
  ): Promise<void> {
    try {
      const policy = await LicPolicyService.updatePolicy(
        req.user!.user_generated_id,
        String(req.params.lic_id),
        req.body,
      );

      res.status(200).json({
        success: true,
        message: "LIC policy updated successfully.",
        data: policy,
      });
    } catch (error: any) {
      const status = error.message === "LIC policy not found." ? 404 : 400;
      res.status(status).json({
        success: false,
        message: error.message,
      });
    }
  }

  // =====================================================
  // PAY POLICY PREMIUM
  // =====================================================

  static async payPolicy(
    req: Request,
    res: Response,
  ): Promise<void> {
    try {
      const result = await LicPolicyService.payPolicy(
        req.user!.user_generated_id,
        String(req.params.lic_id),
        req.body || {},
      );

      res.status(200).json({
        success: true,
        message: "Payment recorded and added to total paid amount.",
        data: result,
      });
    } catch (error: any) {
      const status = error.message === "LIC policy not found." ? 404 : 400;
      res.status(status).json({
        success: false,
        message: error.message,
      });
    }
  }

  // =====================================================
  // DELETE POLICY
  // =====================================================

  static async deletePolicy(
    req: Request,
    res: Response,
  ): Promise<void> {
    try {
      await LicPolicyService.deletePolicy(
        req.user!.user_generated_id,
        String(req.params.lic_id),
      );

      res.status(200).json({
        success: true,
        message: "LIC policy deleted successfully.",
      });
    } catch (error: any) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  }
}

export default LicPolicyController;

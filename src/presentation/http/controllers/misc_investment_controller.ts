// =====================================================
// IMPORTS
// =====================================================

import { Request, Response } from "express";

import MiscInvestmentService from "../../../application/services/misc_investment_service";

// =====================================================
// MISC INVESTMENT CONTROLLER
// =====================================================

class MiscInvestmentController {
  // =====================================================
  // ADD INVESTMENT
  // =====================================================

  static async addInvestment(req: Request, res: Response): Promise<void> {
    try {
      const investment = await MiscInvestmentService.addInvestment(
        req.user!.user_generated_id,
        req.body,
      );

      res.status(201).json({
        success: true,
        message: "Investment added successfully.",
        data: investment,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  // =====================================================
  // GET ALL INVESTMENTS
  // =====================================================

  static async getInvestments(req: Request, res: Response): Promise<void> {
    try {
      const result = await MiscInvestmentService.getInvestments(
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
  // GET INVESTMENT BY ID
  // =====================================================

  static async getInvestmentById(req: Request, res: Response): Promise<void> {
    try {
      const result = await MiscInvestmentService.getInvestmentById(
        req.user!.user_generated_id,
        String(req.params.investment_id),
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
  // UPDATE INVESTMENT
  // =====================================================

  static async updateInvestment(req: Request, res: Response): Promise<void> {
    try {
      const investment = await MiscInvestmentService.updateInvestment(
        req.user!.user_generated_id,
        String(req.params.investment_id),
        req.body,
      );

      res.status(200).json({
        success: true,
        message: "Investment updated successfully.",
        data: investment,
      });
    } catch (error: any) {
      const status = error.message === "Investment not found." ? 404 : 400;
      res.status(status).json({
        success: false,
        message: error.message,
      });
    }
  }

  // =====================================================
  // PAY MONTHLY INVESTMENT
  // =====================================================

  static async payInvestment(req: Request, res: Response): Promise<void> {
    try {
      const result = await MiscInvestmentService.payInvestment(
        req.user!.user_generated_id,
        String(req.params.investment_id),
        req.body || {},
      );

      res.status(200).json({
        success: true,
        message: "Investment payment recorded and added to total amount.",
        data: result,
      });
    } catch (error: any) {
      const status = error.message === "Investment not found." ? 404 : 400;
      res.status(status).json({
        success: false,
        message: error.message,
      });
    }
  }

  // =====================================================
  // DELETE INVESTMENT
  // =====================================================

  static async deleteInvestment(req: Request, res: Response): Promise<void> {
    try {
      await MiscInvestmentService.deleteInvestment(
        req.user!.user_generated_id,
        String(req.params.investment_id),
      );

      res.status(200).json({
        success: true,
        message: "Investment deleted successfully.",
      });
    } catch (error: any) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  }
}

export default MiscInvestmentController;

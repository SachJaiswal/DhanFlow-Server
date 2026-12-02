// =====================================================
// IMPORTS
// =====================================================

import { Request, Response } from "express";

import LoanService from "../../../application/services/loan_service";

// =====================================================
// LOAN CONTROLLER
// =====================================================

class LoanController {
  // =====================================================
  // ADD LOAN / EMI
  // =====================================================

  static async addLoan(req: Request, res: Response): Promise<void> {
    try {
      const loan = await LoanService.addLoan(
        req.user!.user_generated_id,
        req.body,
      );

      res.status(201).json({
        success: true,
        message: "Loan / EMI added successfully.",
        data: loan,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  // =====================================================
  // GET ALL LOANS / EMIs
  // =====================================================

  static async getLoans(req: Request, res: Response): Promise<void> {
    try {
      const result = await LoanService.getLoans(req.user!.user_generated_id);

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
  // GET LOAN BY ID
  // =====================================================

  static async getLoanById(req: Request, res: Response): Promise<void> {
    try {
      const result = await LoanService.getLoanById(
        req.user!.user_generated_id,
        String(req.params.loan_id),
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
  // UPDATE LOAN / EMI
  // =====================================================

  static async updateLoan(req: Request, res: Response): Promise<void> {
    try {
      const loan = await LoanService.updateLoan(
        req.user!.user_generated_id,
        String(req.params.loan_id),
        req.body,
      );

      res.status(200).json({
        success: true,
        message: "Loan / EMI updated successfully.",
        data: loan,
      });
    } catch (error: any) {
      const status = error.message === "Loan not found." ? 404 : 400;
      res.status(status).json({
        success: false,
        message: error.message,
      });
    }
  }

  // =====================================================
  // PAY EMI
  // =====================================================

  static async payLoan(req: Request, res: Response): Promise<void> {
    try {
      const result = await LoanService.payLoan(
        req.user!.user_generated_id,
        String(req.params.loan_id),
        req.body || {},
      );

      res.status(200).json({
        success: true,
        message: "EMI payment recorded and added to total paid amount.",
        data: result,
      });
    } catch (error: any) {
      const status = error.message === "Loan not found." ? 404 : 400;
      res.status(status).json({
        success: false,
        message: error.message,
      });
    }
  }

  // =====================================================
  // DELETE LOAN / EMI
  // =====================================================

  static async deleteLoan(req: Request, res: Response): Promise<void> {
    try {
      await LoanService.deleteLoan(
        req.user!.user_generated_id,
        String(req.params.loan_id),
      );

      res.status(200).json({
        success: true,
        message: "Loan / EMI deleted successfully.",
      });
    } catch (error: any) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  }
}

export default LoanController;

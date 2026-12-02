// =====================================================
// IMPORTS
// =====================================================

import crypto from "crypto";

import MiscInvestmentModel from "../../domain/entities/misc_investment.entity";
import {
  IMiscInvestment,
  IMiscInvestmentPayment,
  InvestmentStatus,
} from "../../domain/interface/IMiscInvestmentRepository";
import MiscInvestmentRepository from "../../infrastructure/repositories/MiscInvestmentRepository";

// =====================================================
// HELPERS
// =====================================================

const VALID_STATUSES: InvestmentStatus[] = ["active", "paused", "closed"];

function addMonthsClamped(date: Date, months: number, dueDay: number): Date {
  const targetYear = date.getUTCFullYear();
  const targetMonth = date.getUTCMonth() + months;
  const firstOfTargetMonth = new Date(Date.UTC(targetYear, targetMonth, 1));
  const lastDayOfTargetMonth = new Date(
    Date.UTC(
      firstOfTargetMonth.getUTCFullYear(),
      firstOfTargetMonth.getUTCMonth() + 1,
      0,
    ),
  ).getUTCDate();
  const clampedDay = Math.min(Math.max(1, dueDay), lastDayOfTargetMonth);

  return new Date(
    Date.UTC(
      firstOfTargetMonth.getUTCFullYear(),
      firstOfTargetMonth.getUTCMonth(),
      clampedDay,
    ),
  );
}

function computeInitialNextDueDate(startDate: Date, dueDay: number): Date {
  const initial = addMonthsClamped(startDate, 0, dueDay);
  if (initial.getTime() < startDate.getTime()) {
    return addMonthsClamped(startDate, 1, dueDay);
  }
  return initial;
}

// =====================================================
// MISC INVESTMENT SERVICE
// =====================================================

const investmentRepository = new MiscInvestmentRepository();

export interface AddInvestmentInput {
  investment_name: string;
  total_amount?: number;
  monthly_amount: number;
  start_date: string | Date;
  due_day: number;
  next_due_date?: string | Date;
  status?: InvestmentStatus;
}

export interface UpdateInvestmentInput {
  investment_name?: string;
  total_amount?: number;
  monthly_amount?: number;
  start_date?: string | Date;
  due_day?: number;
  next_due_date?: string | Date;
  status?: InvestmentStatus;
}

class MiscInvestmentService {
  // =====================================================
  // ADD INVESTMENT
  // =====================================================

  static async addInvestment(
    user_generated_id: string,
    input: AddInvestmentInput,
  ): Promise<MiscInvestmentModel> {
    if (!input.investment_name?.trim()) {
      throw new Error("Investment name is required.");
    }

    const monthlyAmount = Number(input.monthly_amount);
    if (!Number.isFinite(monthlyAmount) || monthlyAmount <= 0) {
      throw new Error("Payment per month must be greater than 0.");
    }

    const totalAmount = Number(input.total_amount ?? 0);
    if (!Number.isFinite(totalAmount) || totalAmount < 0) {
      throw new Error("Total amount cannot be negative.");
    }

    const dueDay = Number(input.due_day);
    if (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31) {
      throw new Error("Due day must be between 1 and 31.");
    }

    const startDate = new Date(input.start_date);
    if (Number.isNaN(startDate.getTime())) {
      throw new Error("Valid start date is required.");
    }

    const nextDueDate = input.next_due_date
      ? new Date(input.next_due_date)
      : computeInitialNextDueDate(startDate, dueDay);

    if (Number.isNaN(nextDueDate.getTime())) {
      throw new Error("Valid next due date is required.");
    }

    const status: InvestmentStatus =
      input.status && VALID_STATUSES.includes(input.status)
        ? input.status
        : "active";

    const now = new Date();

    const investment = new MiscInvestmentModel({
      investment_id: crypto.randomUUID(),
      user_generated_id,
      investment_name: input.investment_name.trim(),
      total_amount: totalAmount,
      monthly_amount: monthlyAmount,
      start_date: startDate,
      due_day: dueDay,
      next_due_date: nextDueDate,
      status,
      created_at: now,
      updated_at: now,
    });

    await investmentRepository.create(investment);
    return investment;
  }

  // =====================================================
  // GET ALL INVESTMENTS + SUMMARY
  // =====================================================

  static async getInvestments(user_generated_id: string): Promise<{
    investments: MiscInvestmentModel[];
    summary: {
      total_investments: number;
      active_investments: number;
      total_invested_amount: number;
      monthly_investment_total: number;
    };
  }> {
    const investments =
      await investmentRepository.listByUser(user_generated_id);

    const summary = investments.reduce(
      (acc, inv) => {
        acc.total_investments += 1;
        if (inv.status === "active") {
          acc.active_investments += 1;
          acc.monthly_investment_total += inv.monthly_amount || 0;
        }
        acc.total_invested_amount += inv.total_amount || 0;
        return acc;
      },
      {
        total_investments: 0,
        active_investments: 0,
        total_invested_amount: 0,
        monthly_investment_total: 0,
      },
    );

    return { investments, summary };
  }

  // =====================================================
  // GET SINGLE INVESTMENT + PAYMENTS
  // =====================================================

  static async getInvestmentById(
    user_generated_id: string,
    investment_id: string,
  ): Promise<{
    investment: MiscInvestmentModel;
    payments: IMiscInvestmentPayment[];
  }> {
    const investment = await investmentRepository.findById(
      investment_id,
      user_generated_id,
    );
    if (!investment) {
      throw new Error("Investment not found.");
    }

    const payments = await investmentRepository.listPayments(
      investment_id,
      user_generated_id,
    );

    return { investment, payments };
  }

  // =====================================================
  // UPDATE INVESTMENT (EDITABLE MONTHLY / TOTAL AMOUNT)
  // =====================================================

  static async updateInvestment(
    user_generated_id: string,
    investment_id: string,
    input: UpdateInvestmentInput,
  ): Promise<MiscInvestmentModel> {
    const existing = await investmentRepository.findById(
      investment_id,
      user_generated_id,
    );
    if (!existing) {
      throw new Error("Investment not found.");
    }

    const updates: Partial<IMiscInvestment> = {
      updated_at: new Date(),
    };

    if (input.investment_name !== undefined) {
      if (!input.investment_name.trim()) {
        throw new Error("Investment name cannot be empty.");
      }
      updates.investment_name = input.investment_name.trim();
    }

    if (input.total_amount !== undefined) {
      const totalAmount = Number(input.total_amount);
      if (!Number.isFinite(totalAmount) || totalAmount < 0) {
        throw new Error("Total amount cannot be negative.");
      }
      updates.total_amount = totalAmount;
    }

    if (input.monthly_amount !== undefined) {
      const monthlyAmount = Number(input.monthly_amount);
      if (!Number.isFinite(monthlyAmount) || monthlyAmount <= 0) {
        throw new Error("Payment per month must be greater than 0.");
      }
      updates.monthly_amount = monthlyAmount;
    }

    if (input.due_day !== undefined) {
      const dueDay = Number(input.due_day);
      if (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31) {
        throw new Error("Due day must be between 1 and 31.");
      }
      updates.due_day = dueDay;
    }

    if (input.start_date !== undefined) {
      const startDate = new Date(input.start_date);
      if (Number.isNaN(startDate.getTime())) {
        throw new Error("Invalid start date.");
      }
      updates.start_date = startDate;
    }

    if (input.next_due_date !== undefined) {
      const nextDueDate = new Date(input.next_due_date);
      if (Number.isNaN(nextDueDate.getTime())) {
        throw new Error("Invalid next due date.");
      }
      updates.next_due_date = nextDueDate;
    }

    if (input.status !== undefined) {
      if (!VALID_STATUSES.includes(input.status)) {
        throw new Error("Status must be active, paused, or closed.");
      }
      updates.status = input.status;
    }

    await investmentRepository.update(
      investment_id,
      user_generated_id,
      updates,
    );

    return new MiscInvestmentModel({
      ...existing,
      ...updates,
    });
  }

  // =====================================================
  // PAY MONTHLY INVESTMENT (ADDS TO total_amount)
  // =====================================================

  static async payInvestment(
    user_generated_id: string,
    investment_id: string,
    input: { amount_paid?: number; paid_date?: string | Date },
  ): Promise<{
    investment: MiscInvestmentModel;
    payment: IMiscInvestmentPayment;
  }> {
    const existing = await investmentRepository.findById(
      investment_id,
      user_generated_id,
    );
    if (!existing) {
      throw new Error("Investment not found.");
    }

    const amountPaid =
      input.amount_paid !== undefined
        ? Number(input.amount_paid)
        : existing.monthly_amount;

    if (!Number.isFinite(amountPaid) || amountPaid <= 0) {
      throw new Error("Paid amount must be greater than 0.");
    }

    const paidDate = input.paid_date ? new Date(input.paid_date) : new Date();
    if (Number.isNaN(paidDate.getTime())) {
      throw new Error("Invalid paid date.");
    }

    const nextDueDate = addMonthsClamped(
      new Date(existing.next_due_date),
      1,
      existing.due_day,
    );

    const newTotalAmount = existing.total_amount + amountPaid;
    const now = new Date();

    const payment: IMiscInvestmentPayment = {
      payment_id: crypto.randomUUID(),
      investment_id,
      user_generated_id,
      amount_paid: amountPaid,
      paid_date: paidDate,
      created_at: now,
    };

    await investmentRepository.recordPayment(payment);
    await investmentRepository.update(investment_id, user_generated_id, {
      total_amount: newTotalAmount,
      next_due_date: nextDueDate,
      updated_at: now,
    });

    const updatedInvestment = new MiscInvestmentModel({
      ...existing,
      total_amount: newTotalAmount,
      next_due_date: nextDueDate,
      updated_at: now,
    });

    return { investment: updatedInvestment, payment };
  }

  // =====================================================
  // DELETE INVESTMENT
  // =====================================================

  static async deleteInvestment(
    user_generated_id: string,
    investment_id: string,
  ): Promise<void> {
    const existing = await investmentRepository.findById(
      investment_id,
      user_generated_id,
    );
    if (!existing) {
      throw new Error("Investment not found.");
    }

    await investmentRepository.deletePaymentsByInvestment(
      investment_id,
      user_generated_id,
    );
    await investmentRepository.delete(investment_id, user_generated_id);
  }
}

export default MiscInvestmentService;

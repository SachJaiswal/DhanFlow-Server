// =====================================================
// IMPORTS
// =====================================================

import crypto from "crypto";

import LoanModel from "../../domain/entities/loan.entity";
import {
  ILoanEmi,
  ILoanPayment,
  LoanPaymentCycle,
  LoanStatus,
  LoanType,
} from "../../domain/interface/ILoanRepository";
import LoanRepository from "../../infrastructure/repositories/LoanRepository";

// =====================================================
// HELPERS
// =====================================================

const CYCLE_MONTHS: Record<LoanPaymentCycle, number> = {
  "1_month": 1,
  "3_months": 3,
  "6_months": 6,
  "12_months": 12,
};

const VALID_TYPES: LoanType[] = ["home_loan", "emi"];
const VALID_CYCLES: LoanPaymentCycle[] = [
  "1_month",
  "3_months",
  "6_months",
  "12_months",
];
const VALID_STATUSES: LoanStatus[] = ["active", "paused", "closed"];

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
// LOAN SERVICE
// =====================================================

const loanRepository = new LoanRepository();

export interface AddLoanInput {
  loan_name: string;
  loan_type: LoanType;
  lender_name?: string;
  final_amount: number;
  emi_amount: number;
  total_paid_amount?: number;
  payment_cycle?: LoanPaymentCycle;
  start_date: string | Date;
  due_day: number;
  next_due_date?: string | Date;
  status?: LoanStatus;
}

export interface UpdateLoanInput {
  loan_name?: string;
  loan_type?: LoanType;
  lender_name?: string;
  final_amount?: number;
  emi_amount?: number;
  payment_cycle?: LoanPaymentCycle;
  start_date?: string | Date;
  due_day?: number;
  next_due_date?: string | Date;
  status?: LoanStatus;
}

class LoanService {
  // =====================================================
  // ADD LOAN / EMI
  // =====================================================

  static async addLoan(
    user_generated_id: string,
    input: AddLoanInput,
  ): Promise<LoanModel> {
    if (!input.loan_name?.trim()) {
      throw new Error("Loan name is required.");
    }

    const loanType: LoanType = input.loan_type || "home_loan";
    if (!VALID_TYPES.includes(loanType)) {
      throw new Error("Loan type must be home_loan or emi.");
    }

    const finalAmount = Number(input.final_amount);
    if (!Number.isFinite(finalAmount) || finalAmount <= 0) {
      throw new Error("Final amount must be greater than 0.");
    }

    const emiAmount = Number(input.emi_amount);
    if (!Number.isFinite(emiAmount) || emiAmount <= 0) {
      throw new Error("EMI amount must be greater than 0.");
    }

    const paymentCycle: LoanPaymentCycle = input.payment_cycle || "1_month";
    if (!VALID_CYCLES.includes(paymentCycle)) {
      throw new Error(
        "Payment cycle must be 1_month, 3_months, 6_months, or 12_months.",
      );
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

    const totalPaid = Number(input.total_paid_amount ?? 0);
    if (!Number.isFinite(totalPaid) || totalPaid < 0) {
      throw new Error("Total paid amount cannot be negative.");
    }

    const status: LoanStatus =
      input.status && VALID_STATUSES.includes(input.status)
        ? input.status
        : "active";

    const now = new Date();

    const loan = new LoanModel({
      loan_id: crypto.randomUUID(),
      user_generated_id,
      loan_name: input.loan_name.trim(),
      loan_type: loanType,
      lender_name: input.lender_name?.trim() || undefined,
      final_amount: finalAmount,
      emi_amount: emiAmount,
      total_paid_amount: totalPaid,
      payment_cycle: paymentCycle,
      start_date: startDate,
      due_day: dueDay,
      next_due_date: nextDueDate,
      status,
      created_at: now,
      updated_at: now,
    });

    await loanRepository.create(loan);
    return loan;
  }

  // =====================================================
  // GET ALL LOANS + SUMMARY
  // =====================================================

  static async getLoans(user_generated_id: string): Promise<{
    loans: LoanModel[];
    summary: {
      total_loans: number;
      active_loans: number;
      total_final_amount: number;
      total_paid_all_loans: number;
      total_remaining_amount: number;
      monthly_emi_total: number;
    };
  }> {
    const loans = await loanRepository.listByUser(user_generated_id);

    const summary = loans.reduce(
      (acc, l) => {
        acc.total_loans += 1;
        if (l.status === "active") {
          acc.active_loans += 1;
          if (l.payment_cycle === "1_month") {
            acc.monthly_emi_total += l.emi_amount || 0;
          }
        }
        acc.total_final_amount += l.final_amount || 0;
        acc.total_paid_all_loans += l.total_paid_amount || 0;
        acc.total_remaining_amount += Math.max(
          0,
          (l.final_amount || 0) - (l.total_paid_amount || 0),
        );
        return acc;
      },
      {
        total_loans: 0,
        active_loans: 0,
        total_final_amount: 0,
        total_paid_all_loans: 0,
        total_remaining_amount: 0,
        monthly_emi_total: 0,
      },
    );

    return { loans, summary };
  }

  // =====================================================
  // GET SINGLE LOAN + PAYMENTS
  // =====================================================

  static async getLoanById(
    user_generated_id: string,
    loan_id: string,
  ): Promise<{ loan: LoanModel; payments: ILoanPayment[] }> {
    const loan = await loanRepository.findById(loan_id, user_generated_id);
    if (!loan) {
      throw new Error("Loan not found.");
    }

    const payments = await loanRepository.listPayments(
      loan_id,
      user_generated_id,
    );

    return { loan, payments };
  }

  // =====================================================
  // UPDATE LOAN (EDITABLE EMI / FINAL AMOUNT)
  // =====================================================

  static async updateLoan(
    user_generated_id: string,
    loan_id: string,
    input: UpdateLoanInput,
  ): Promise<LoanModel> {
    const existing = await loanRepository.findById(loan_id, user_generated_id);
    if (!existing) {
      throw new Error("Loan not found.");
    }

    const updates: Partial<ILoanEmi> = {
      updated_at: new Date(),
    };

    if (input.loan_name !== undefined) {
      if (!input.loan_name.trim()) {
        throw new Error("Loan name cannot be empty.");
      }
      updates.loan_name = input.loan_name.trim();
    }

    if (input.loan_type !== undefined) {
      if (!VALID_TYPES.includes(input.loan_type)) {
        throw new Error("Loan type must be home_loan or emi.");
      }
      updates.loan_type = input.loan_type;
    }

    if (input.lender_name !== undefined) {
      updates.lender_name = input.lender_name.trim() || undefined;
    }

    if (input.final_amount !== undefined) {
      const finalAmount = Number(input.final_amount);
      if (!Number.isFinite(finalAmount) || finalAmount <= 0) {
        throw new Error("Final amount must be greater than 0.");
      }
      updates.final_amount = finalAmount;
    }

    if (input.emi_amount !== undefined) {
      const emiAmount = Number(input.emi_amount);
      if (!Number.isFinite(emiAmount) || emiAmount <= 0) {
        throw new Error("EMI amount must be greater than 0.");
      }
      updates.emi_amount = emiAmount;
    }

    if (input.payment_cycle !== undefined) {
      if (!VALID_CYCLES.includes(input.payment_cycle)) {
        throw new Error(
          "Payment cycle must be 1_month, 3_months, 6_months, or 12_months.",
        );
      }
      updates.payment_cycle = input.payment_cycle;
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

    await loanRepository.update(loan_id, user_generated_id, updates);

    return new LoanModel({
      ...existing,
      ...updates,
    });
  }

  // =====================================================
  // PAY EMI (ADDS TO total_paid_amount)
  // =====================================================

  static async payLoan(
    user_generated_id: string,
    loan_id: string,
    input: { amount_paid?: number; paid_date?: string | Date },
  ): Promise<{ loan: LoanModel; payment: ILoanPayment }> {
    const existing = await loanRepository.findById(loan_id, user_generated_id);
    if (!existing) {
      throw new Error("Loan not found.");
    }

    const amountPaid =
      input.amount_paid !== undefined
        ? Number(input.amount_paid)
        : existing.emi_amount;

    if (!Number.isFinite(amountPaid) || amountPaid <= 0) {
      throw new Error("Paid amount must be greater than 0.");
    }

    const paidDate = input.paid_date ? new Date(input.paid_date) : new Date();
    if (Number.isNaN(paidDate.getTime())) {
      throw new Error("Invalid paid date.");
    }

    const monthsToAdd = CYCLE_MONTHS[existing.payment_cycle];
    const nextDueDate = addMonthsClamped(
      new Date(existing.next_due_date),
      monthsToAdd,
      existing.due_day,
    );

    const newTotalPaid = existing.total_paid_amount + amountPaid;
    const newStatus: LoanStatus =
      newTotalPaid >= existing.final_amount ? "closed" : existing.status;
    const now = new Date();

    const payment: ILoanPayment = {
      payment_id: crypto.randomUUID(),
      loan_id,
      user_generated_id,
      amount_paid: amountPaid,
      paid_date: paidDate,
      created_at: now,
    };

    await loanRepository.recordPayment(payment);
    await loanRepository.update(loan_id, user_generated_id, {
      total_paid_amount: newTotalPaid,
      next_due_date: nextDueDate,
      status: newStatus,
      updated_at: now,
    });

    const updatedLoan = new LoanModel({
      ...existing,
      total_paid_amount: newTotalPaid,
      next_due_date: nextDueDate,
      status: newStatus,
      updated_at: now,
    });

    return { loan: updatedLoan, payment };
  }

  // =====================================================
  // DELETE LOAN
  // =====================================================

  static async deleteLoan(
    user_generated_id: string,
    loan_id: string,
  ): Promise<void> {
    const existing = await loanRepository.findById(loan_id, user_generated_id);
    if (!existing) {
      throw new Error("Loan not found.");
    }

    await loanRepository.deletePaymentsByLoan(loan_id, user_generated_id);
    await loanRepository.delete(loan_id, user_generated_id);
  }
}

export default LoanService;

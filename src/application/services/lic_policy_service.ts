// =====================================================
// IMPORTS
// =====================================================

import crypto from "crypto";

import LicPolicyModel from "../../domain/entities/lic_policy.entity";
import {
  ILicPayment,
  ILicPolicy,
  LicPaymentCycle,
  LicStatus,
} from "../../domain/interface/ILicPolicyRepository";
import LicPolicyRepository from "../../infrastructure/repositories/LicPolicyRepository";

// =====================================================
// HELPERS
// =====================================================

const CYCLE_MONTHS: Record<LicPaymentCycle, number> = {
  "1_month": 1,
  "3_months": 3,
  "6_months": 6,
  "12_months": 12,
};

const VALID_CYCLES: LicPaymentCycle[] = [
  "1_month",
  "3_months",
  "6_months",
  "12_months",
];

const VALID_STATUSES: LicStatus[] = ["active", "paused", "closed"];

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
// LIC POLICY SERVICE
// =====================================================

const licRepository = new LicPolicyRepository();

export interface AddLicPolicyInput {
  policy_name: string;
  policy_number?: string;
  policy_amount: number;
  amount: number;
  total_paid_amount?: number;
  payment_cycle: LicPaymentCycle;
  start_date: string | Date;
  due_day: number;
  next_due_date?: string | Date;
  status?: LicStatus;
}

export interface UpdateLicPolicyInput {
  policy_name?: string;
  policy_number?: string;
  policy_amount?: number;
  amount?: number;
  payment_cycle?: LicPaymentCycle;
  start_date?: string | Date;
  due_day?: number;
  next_due_date?: string | Date;
  status?: LicStatus;
}

class LicPolicyService {
  // =====================================================
  // ADD POLICY
  // =====================================================

  static async addPolicy(
    user_generated_id: string,
    input: AddLicPolicyInput,
  ): Promise<LicPolicyModel> {
    if (!input.policy_name?.trim()) {
      throw new Error("Policy name is required.");
    }

    const policyAmount = Number(input.policy_amount);
    if (!Number.isFinite(policyAmount) || policyAmount <= 0) {
      throw new Error("Policy amount must be greater than 0.");
    }

    const amount = Number(input.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error("Installment amount must be greater than 0.");
    }

    if (!VALID_CYCLES.includes(input.payment_cycle)) {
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

    const status: LicStatus =
      input.status && VALID_STATUSES.includes(input.status)
        ? input.status
        : "active";

    const now = new Date();

    const policy = new LicPolicyModel({
      lic_id: crypto.randomUUID(),
      user_generated_id,
      policy_name: input.policy_name.trim(),
      policy_number: input.policy_number?.trim() || undefined,
      policy_amount: policyAmount,
      amount,
      total_paid_amount: totalPaid,
      payment_cycle: input.payment_cycle,
      start_date: startDate,
      due_day: dueDay,
      next_due_date: nextDueDate,
      status,
      created_at: now,
      updated_at: now,
    });

    await licRepository.create(policy);
    return policy;
  }

  // =====================================================
  // GET ALL POLICIES + SUMMARY
  // =====================================================

  static async getPolicies(user_generated_id: string): Promise<{
    policies: LicPolicyModel[];
    summary: {
      total_policies: number;
      active_policies: number;
      total_policy_amount: number;
      total_paid_all_policies: number;
    };
  }> {
    const policies = await licRepository.listByUser(user_generated_id);

    const summary = policies.reduce(
      (acc, p) => {
        acc.total_policies += 1;
        if (p.status === "active") acc.active_policies += 1;
        acc.total_policy_amount += p.policy_amount || 0;
        acc.total_paid_all_policies += p.total_paid_amount || 0;
        return acc;
      },
      {
        total_policies: 0,
        active_policies: 0,
        total_policy_amount: 0,
        total_paid_all_policies: 0,
      },
    );

    return { policies, summary };
  }

  // =====================================================
  // GET SINGLE POLICY + PAYMENTS
  // =====================================================

  static async getPolicyById(
    user_generated_id: string,
    lic_id: string,
  ): Promise<{ policy: LicPolicyModel; payments: ILicPayment[] }> {
    const policy = await licRepository.findById(lic_id, user_generated_id);
    if (!policy) {
      throw new Error("LIC policy not found.");
    }

    const payments = await licRepository.listPayments(
      lic_id,
      user_generated_id,
    );

    return { policy, payments };
  }

  // =====================================================
  // UPDATE POLICY (EDITABLE AMOUNT & FIELDS)
  // =====================================================

  static async updatePolicy(
    user_generated_id: string,
    lic_id: string,
    input: UpdateLicPolicyInput,
  ): Promise<LicPolicyModel> {
    const existing = await licRepository.findById(lic_id, user_generated_id);
    if (!existing) {
      throw new Error("LIC policy not found.");
    }

    const updates: Partial<ILicPolicy> = {
      updated_at: new Date(),
    };

    if (input.policy_name !== undefined) {
      if (!input.policy_name.trim()) {
        throw new Error("Policy name cannot be empty.");
      }
      updates.policy_name = input.policy_name.trim();
    }

    if (input.policy_number !== undefined) {
      updates.policy_number = input.policy_number.trim() || undefined;
    }

    if (input.policy_amount !== undefined) {
      const policyAmount = Number(input.policy_amount);
      if (!Number.isFinite(policyAmount) || policyAmount <= 0) {
        throw new Error("Policy amount must be greater than 0.");
      }
      updates.policy_amount = policyAmount;
    }

    if (input.amount !== undefined) {
      const amount = Number(input.amount);
      if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error("Installment amount must be greater than 0.");
      }
      updates.amount = amount;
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

    await licRepository.update(lic_id, user_generated_id, updates);

    return new LicPolicyModel({
      ...existing,
      ...updates,
    });
  }

  // =====================================================
  // PAY POLICY PREMIUM (ADDS TO total_paid_amount)
  // =====================================================

  static async payPolicy(
    user_generated_id: string,
    lic_id: string,
    input: { amount_paid?: number; paid_date?: string | Date },
  ): Promise<{ policy: LicPolicyModel; payment: ILicPayment }> {
    const existing = await licRepository.findById(lic_id, user_generated_id);
    if (!existing) {
      throw new Error("LIC policy not found.");
    }

    const amountPaid =
      input.amount_paid !== undefined
        ? Number(input.amount_paid)
        : existing.amount;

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
    const now = new Date();

    const payment: ILicPayment = {
      payment_id: crypto.randomUUID(),
      lic_id,
      user_generated_id,
      amount_paid: amountPaid,
      paid_date: paidDate,
      created_at: now,
    };

    await licRepository.recordPayment(payment);
    await licRepository.update(lic_id, user_generated_id, {
      total_paid_amount: newTotalPaid,
      next_due_date: nextDueDate,
      updated_at: now,
    });

    const updatedPolicy = new LicPolicyModel({
      ...existing,
      total_paid_amount: newTotalPaid,
      next_due_date: nextDueDate,
      updated_at: now,
    });

    return { policy: updatedPolicy, payment };
  }

  // =====================================================
  // DELETE POLICY
  // =====================================================

  static async deletePolicy(
    user_generated_id: string,
    lic_id: string,
  ): Promise<void> {
    const existing = await licRepository.findById(lic_id, user_generated_id);
    if (!existing) {
      throw new Error("LIC policy not found.");
    }

    await licRepository.deletePaymentsByPolicy(lic_id, user_generated_id);
    await licRepository.delete(lic_id, user_generated_id);
  }
}

export default LicPolicyService;

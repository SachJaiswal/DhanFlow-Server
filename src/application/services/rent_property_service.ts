// =====================================================
// IMPORTS
// =====================================================

import crypto from "crypto";

import RentPropertyModel from "../../domain/entities/rent_property.entity";
import {
  IRentPayment,
  IRentProperty,
  RentPropertyStatus,
} from "../../domain/interface/IRentPropertyRepository";
import RentPropertyRepository from "../../infrastructure/repositories/RentPropertyRepository";

// =====================================================
// HELPERS
// =====================================================

const VALID_STATUSES: RentPropertyStatus[] = ["active", "vacant", "closed"];

function addMonthsClamped(date: Date, months: number, targetDay?: number): Date {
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
  const day = targetDay ?? date.getUTCDate();
  const clampedDay = Math.min(Math.max(1, day), lastDayOfTargetMonth);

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
// RENT PROPERTY SERVICE
// =====================================================

const rentRepository = new RentPropertyRepository();

export interface AddRentPropertyInput {
  property_name: string;
  tenant_name: string;
  tenant_phone: string;
  rent_amount: number;
  deposit_collected?: number;
  agreement_months: number;
  start_date: string | Date;
  agreement_end_date?: string | Date;
  due_day: number;
  next_due_date?: string | Date;
  total_received_amount?: number;
  status?: RentPropertyStatus;
}

export interface UpdateRentPropertyInput {
  property_name?: string;
  tenant_name?: string;
  tenant_phone?: string;
  rent_amount?: number;
  deposit_collected?: number;
  agreement_months?: number;
  start_date?: string | Date;
  agreement_end_date?: string | Date;
  due_day?: number;
  next_due_date?: string | Date;
  status?: RentPropertyStatus;
}

class RentPropertyService {
  // =====================================================
  // ADD PROPERTY
  // =====================================================

  static async addProperty(
    user_generated_id: string,
    input: AddRentPropertyInput,
  ): Promise<RentPropertyModel> {
    if (!input.property_name?.trim()) {
      throw new Error("Property name is required.");
    }

    if (!input.tenant_name?.trim()) {
      throw new Error("Tenant name is required.");
    }

    if (!input.tenant_phone?.trim()) {
      throw new Error("Tenant phone number is required.");
    }

    const rentAmount = Number(input.rent_amount);
    if (!Number.isFinite(rentAmount) || rentAmount <= 0) {
      throw new Error("Monthly rent amount must be greater than 0.");
    }

    const depositCollected = Number(input.deposit_collected ?? 0);
    if (!Number.isFinite(depositCollected) || depositCollected < 0) {
      throw new Error("Deposit collected cannot be negative.");
    }

    const agreementMonths = Number(input.agreement_months);
    if (!Number.isInteger(agreementMonths) || agreementMonths <= 0) {
      throw new Error("Total agreement months must be greater than 0.");
    }

    const dueDay = Number(input.due_day);
    if (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31) {
      throw new Error("Due day must be between 1 and 31.");
    }

    const startDate = new Date(input.start_date);
    if (Number.isNaN(startDate.getTime())) {
      throw new Error("Valid start date is required.");
    }

    const agreementEndDate = input.agreement_end_date
      ? new Date(input.agreement_end_date)
      : addMonthsClamped(startDate, agreementMonths);

    if (Number.isNaN(agreementEndDate.getTime())) {
      throw new Error("Valid agreement end date is required.");
    }

    const nextDueDate = input.next_due_date
      ? new Date(input.next_due_date)
      : computeInitialNextDueDate(startDate, dueDay);

    if (Number.isNaN(nextDueDate.getTime())) {
      throw new Error("Valid next due date is required.");
    }

    const totalReceived = Number(input.total_received_amount ?? 0);
    if (!Number.isFinite(totalReceived) || totalReceived < 0) {
      throw new Error("Total received amount cannot be negative.");
    }

    const status: RentPropertyStatus =
      input.status && VALID_STATUSES.includes(input.status)
        ? input.status
        : "active";

    const now = new Date();

    const property = new RentPropertyModel({
      property_id: crypto.randomUUID(),
      user_generated_id,
      property_name: input.property_name.trim(),
      tenant_name: input.tenant_name.trim(),
      tenant_phone: input.tenant_phone.trim(),
      rent_amount: rentAmount,
      deposit_collected: depositCollected,
      agreement_months: agreementMonths,
      start_date: startDate,
      agreement_end_date: agreementEndDate,
      due_day: dueDay,
      next_due_date: nextDueDate,
      total_received_amount: totalReceived,
      status,
      created_at: now,
      updated_at: now,
    });

    await rentRepository.create(property);
    return property;
  }

  // =====================================================
  // GET ALL PROPERTIES + SUMMARY
  // =====================================================

  static async getProperties(user_generated_id: string): Promise<{
    properties: RentPropertyModel[];
    summary: {
      total_properties: number;
      active_properties: number;
      monthly_expected_rent: number;
      total_deposit_collected: number;
      total_received_all_properties: number;
    };
  }> {
    const properties = await rentRepository.listByUser(user_generated_id);

    const summary = properties.reduce(
      (acc, p) => {
        acc.total_properties += 1;
        if (p.status === "active") {
          acc.active_properties += 1;
          acc.monthly_expected_rent += p.rent_amount || 0;
        }
        acc.total_deposit_collected += p.deposit_collected || 0;
        acc.total_received_all_properties += p.total_received_amount || 0;
        return acc;
      },
      {
        total_properties: 0,
        active_properties: 0,
        monthly_expected_rent: 0,
        total_deposit_collected: 0,
        total_received_all_properties: 0,
      },
    );

    return { properties, summary };
  }

  // =====================================================
  // GET SINGLE PROPERTY + RENT HISTORY
  // =====================================================

  static async getPropertyById(
    user_generated_id: string,
    property_id: string,
  ): Promise<{ property: RentPropertyModel; payments: IRentPayment[] }> {
    const property = await rentRepository.findById(
      property_id,
      user_generated_id,
    );
    if (!property) {
      throw new Error("Rental property not found.");
    }

    const payments = await rentRepository.listPayments(
      property_id,
      user_generated_id,
    );

    return { property, payments };
  }

  // =====================================================
  // UPDATE PROPERTY
  // =====================================================

  static async updateProperty(
    user_generated_id: string,
    property_id: string,
    input: UpdateRentPropertyInput,
  ): Promise<RentPropertyModel> {
    const existing = await rentRepository.findById(
      property_id,
      user_generated_id,
    );
    if (!existing) {
      throw new Error("Rental property not found.");
    }

    const updates: Partial<IRentProperty> = {
      updated_at: new Date(),
    };

    if (input.property_name !== undefined) {
      if (!input.property_name.trim()) {
        throw new Error("Property name cannot be empty.");
      }
      updates.property_name = input.property_name.trim();
    }

    if (input.tenant_name !== undefined) {
      if (!input.tenant_name.trim()) {
        throw new Error("Tenant name cannot be empty.");
      }
      updates.tenant_name = input.tenant_name.trim();
    }

    if (input.tenant_phone !== undefined) {
      if (!input.tenant_phone.trim()) {
        throw new Error("Tenant phone cannot be empty.");
      }
      updates.tenant_phone = input.tenant_phone.trim();
    }

    if (input.rent_amount !== undefined) {
      const rentAmount = Number(input.rent_amount);
      if (!Number.isFinite(rentAmount) || rentAmount <= 0) {
        throw new Error("Monthly rent amount must be greater than 0.");
      }
      updates.rent_amount = rentAmount;
    }

    if (input.deposit_collected !== undefined) {
      const deposit = Number(input.deposit_collected);
      if (!Number.isFinite(deposit) || deposit < 0) {
        throw new Error("Deposit collected cannot be negative.");
      }
      updates.deposit_collected = deposit;
    }

    if (input.agreement_months !== undefined) {
      const months = Number(input.agreement_months);
      if (!Number.isInteger(months) || months <= 0) {
        throw new Error("Total agreement months must be greater than 0.");
      }
      updates.agreement_months = months;
    }

    if (input.start_date !== undefined) {
      const startDate = new Date(input.start_date);
      if (Number.isNaN(startDate.getTime())) {
        throw new Error("Invalid start date.");
      }
      updates.start_date = startDate;
    }

    if (input.agreement_end_date !== undefined) {
      const endDate = new Date(input.agreement_end_date);
      if (Number.isNaN(endDate.getTime())) {
        throw new Error("Invalid agreement end date.");
      }
      updates.agreement_end_date = endDate;
    } else if (
      input.start_date !== undefined ||
      input.agreement_months !== undefined
    ) {
      const baseStart = updates.start_date ?? existing.start_date;
      const baseMonths = updates.agreement_months ?? existing.agreement_months;
      updates.agreement_end_date = addMonthsClamped(baseStart, baseMonths);
    }

    if (input.due_day !== undefined) {
      const dueDay = Number(input.due_day);
      if (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31) {
        throw new Error("Due day must be between 1 and 31.");
      }
      updates.due_day = dueDay;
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
        throw new Error("Status must be active, vacant, or closed.");
      }
      updates.status = input.status;
    }

    await rentRepository.update(property_id, user_generated_id, updates);

    return new RentPropertyModel({
      ...existing,
      ...updates,
    });
  }

  // =====================================================
  // COLLECT RENT (ADDS TO total_received_amount)
  // =====================================================

  static async collectRent(
    user_generated_id: string,
    property_id: string,
    input: { amount_received?: number; received_date?: string | Date },
  ): Promise<{ property: RentPropertyModel; payment: IRentPayment }> {
    const existing = await rentRepository.findById(
      property_id,
      user_generated_id,
    );
    if (!existing) {
      throw new Error("Rental property not found.");
    }

    const amountReceived =
      input.amount_received !== undefined
        ? Number(input.amount_received)
        : existing.rent_amount;

    if (!Number.isFinite(amountReceived) || amountReceived <= 0) {
      throw new Error("Received rent amount must be greater than 0.");
    }

    const receivedDate = input.received_date
      ? new Date(input.received_date)
      : new Date();
    if (Number.isNaN(receivedDate.getTime())) {
      throw new Error("Invalid received date.");
    }

    const nextDueDate = addMonthsClamped(
      new Date(existing.next_due_date),
      1,
      existing.due_day,
    );

    const newTotalReceived = existing.total_received_amount + amountReceived;
    const now = new Date();

    const payment: IRentPayment = {
      payment_id: crypto.randomUUID(),
      property_id,
      user_generated_id,
      amount_received: amountReceived,
      received_date: receivedDate,
      created_at: now,
    };

    await rentRepository.recordPayment(payment);
    await rentRepository.update(property_id, user_generated_id, {
      total_received_amount: newTotalReceived,
      next_due_date: nextDueDate,
      updated_at: now,
    });

    const updatedProperty = new RentPropertyModel({
      ...existing,
      total_received_amount: newTotalReceived,
      next_due_date: nextDueDate,
      updated_at: now,
    });

    return { property: updatedProperty, payment };
  }

  // =====================================================
  // DELETE PROPERTY
  // =====================================================

  static async deleteProperty(
    user_generated_id: string,
    property_id: string,
  ): Promise<void> {
    const existing = await rentRepository.findById(
      property_id,
      user_generated_id,
    );
    if (!existing) {
      throw new Error("Rental property not found.");
    }

    await rentRepository.deletePaymentsByProperty(
      property_id,
      user_generated_id,
    );
    await rentRepository.delete(property_id, user_generated_id);
  }
}

export default RentPropertyService;

// =====================================================
// LIC POLICY INTERFACES
// =====================================================

export type LicPaymentCycle = "1_month" | "3_months" | "6_months" | "12_months";
export type LicStatus = "active" | "paused" | "closed";

export interface ILicPolicy {
  lic_id: string;
  user_generated_id: string;
  policy_name: string;
  policy_number?: string;
  policy_amount: number;
  amount: number;
  total_paid_amount: number;
  payment_cycle: LicPaymentCycle;
  start_date: Date;
  due_day: number;
  next_due_date: Date;
  status: LicStatus;
  created_at: Date;
  updated_at: Date;
}

export interface ILicPayment {
  payment_id: string;
  lic_id: string;
  user_generated_id: string;
  amount_paid: number;
  paid_date: Date;
  created_at: Date;
}

// =====================================================
// LIC POLICY REPOSITORY INTERFACE
// =====================================================

export interface ILicPolicyRepository {
  create(policy: ILicPolicy): Promise<ILicPolicy>;
  findById(lic_id: string, user_generated_id: string): Promise<ILicPolicy | null>;
  listByUser(user_generated_id: string): Promise<ILicPolicy[]>;
  update(
    lic_id: string,
    user_generated_id: string,
    updates: Partial<ILicPolicy>,
  ): Promise<boolean>;
  delete(lic_id: string, user_generated_id: string): Promise<boolean>;
  recordPayment(payment: ILicPayment): Promise<ILicPayment>;
  listPayments(lic_id: string, user_generated_id: string): Promise<ILicPayment[]>;
  deletePaymentsByPolicy(lic_id: string, user_generated_id: string): Promise<void>;
}

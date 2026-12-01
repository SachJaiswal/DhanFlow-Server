// =====================================================
// IMPORTS
// =====================================================

import {
  ILicPolicy,
  LicPaymentCycle,
  LicStatus,
} from "../interface/ILicPolicyRepository";

// =====================================================
// LIC POLICY MODEL
// =====================================================

class LicPolicyModel implements ILicPolicy {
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

  constructor(data: ILicPolicy) {
    this.lic_id = data.lic_id;
    this.user_generated_id = data.user_generated_id;
    this.policy_name = data.policy_name;
    this.policy_number = data.policy_number;
    this.policy_amount = data.policy_amount;
    this.amount = data.amount;
    this.total_paid_amount = data.total_paid_amount;
    this.payment_cycle = data.payment_cycle;
    this.start_date = data.start_date;
    this.due_day = data.due_day;
    this.next_due_date = data.next_due_date;
    this.status = data.status;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }
}

export default LicPolicyModel;

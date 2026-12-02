// =====================================================
// MISCELLANEOUS INVESTMENT INTERFACES
// =====================================================

export type InvestmentStatus = "active" | "paused" | "closed";

export interface IMiscInvestment {
  investment_id: string;
  user_generated_id: string;
  investment_name: string;
  total_amount: number;
  monthly_amount: number;
  start_date: Date;
  due_day: number;
  next_due_date: Date;
  status: InvestmentStatus;
  created_at: Date;
  updated_at: Date;
}

export interface IMiscInvestmentPayment {
  payment_id: string;
  investment_id: string;
  user_generated_id: string;
  amount_paid: number;
  paid_date: Date;
  created_at: Date;
}

// =====================================================
// MISC INVESTMENT REPOSITORY INTERFACE
// =====================================================

export interface IMiscInvestmentRepository {
  create(investment: IMiscInvestment): Promise<IMiscInvestment>;
  findById(
    investment_id: string,
    user_generated_id: string,
  ): Promise<IMiscInvestment | null>;
  listByUser(user_generated_id: string): Promise<IMiscInvestment[]>;
  update(
    investment_id: string,
    user_generated_id: string,
    updates: Partial<IMiscInvestment>,
  ): Promise<boolean>;
  delete(investment_id: string, user_generated_id: string): Promise<boolean>;
  recordPayment(
    payment: IMiscInvestmentPayment,
  ): Promise<IMiscInvestmentPayment>;
  listPayments(
    investment_id: string,
    user_generated_id: string,
  ): Promise<IMiscInvestmentPayment[]>;
  deletePaymentsByInvestment(
    investment_id: string,
    user_generated_id: string,
  ): Promise<void>;
}

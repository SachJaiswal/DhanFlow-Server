// =====================================================
// LOAN & EMI INTERFACES
// =====================================================

export type LoanType = "home_loan" | "emi";
export type LoanPaymentCycle = "1_month" | "3_months" | "6_months" | "12_months";
export type LoanStatus = "active" | "paused" | "closed";

export interface ILoanEmi {
  loan_id: string;
  user_generated_id: string;
  loan_name: string;
  loan_type: LoanType;
  lender_name?: string;
  final_amount: number;
  emi_amount: number;
  total_paid_amount: number;
  payment_cycle: LoanPaymentCycle;
  start_date: Date;
  due_day: number;
  next_due_date: Date;
  status: LoanStatus;
  created_at: Date;
  updated_at: Date;
}

export interface ILoanPayment {
  payment_id: string;
  loan_id: string;
  user_generated_id: string;
  amount_paid: number;
  paid_date: Date;
  created_at: Date;
}

// =====================================================
// LOAN REPOSITORY INTERFACE
// =====================================================

export interface ILoanRepository {
  create(loan: ILoanEmi): Promise<ILoanEmi>;
  findById(loan_id: string, user_generated_id: string): Promise<ILoanEmi | null>;
  listByUser(user_generated_id: string): Promise<ILoanEmi[]>;
  update(
    loan_id: string,
    user_generated_id: string,
    updates: Partial<ILoanEmi>,
  ): Promise<boolean>;
  delete(loan_id: string, user_generated_id: string): Promise<boolean>;
  recordPayment(payment: ILoanPayment): Promise<ILoanPayment>;
  listPayments(
    loan_id: string,
    user_generated_id: string,
  ): Promise<ILoanPayment[]>;
  deletePaymentsByLoan(
    loan_id: string,
    user_generated_id: string,
  ): Promise<void>;
}

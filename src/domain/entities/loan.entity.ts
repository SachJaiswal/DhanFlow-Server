// =====================================================
// IMPORTS
// =====================================================

import {
  ILoanEmi,
  LoanPaymentCycle,
  LoanStatus,
  LoanType,
} from "../interface/ILoanRepository";

// =====================================================
// LOAN & EMI MODEL
// =====================================================

class LoanModel implements ILoanEmi {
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

  constructor(data: ILoanEmi) {
    this.loan_id = data.loan_id;
    this.user_generated_id = data.user_generated_id;
    this.loan_name = data.loan_name;
    this.loan_type = data.loan_type;
    this.lender_name = data.lender_name;
    this.final_amount = data.final_amount;
    this.emi_amount = data.emi_amount;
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

export default LoanModel;

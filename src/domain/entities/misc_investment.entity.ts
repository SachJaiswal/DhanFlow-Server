// =====================================================
// IMPORTS
// =====================================================

import {
  IMiscInvestment,
  InvestmentStatus,
} from "../interface/IMiscInvestmentRepository";

// =====================================================
// MISCELLANEOUS INVESTMENT MODEL
// =====================================================

class MiscInvestmentModel implements IMiscInvestment {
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

  constructor(data: IMiscInvestment) {
    this.investment_id = data.investment_id;
    this.user_generated_id = data.user_generated_id;
    this.investment_name = data.investment_name;
    this.total_amount = data.total_amount;
    this.monthly_amount = data.monthly_amount;
    this.start_date = data.start_date;
    this.due_day = data.due_day;
    this.next_due_date = data.next_due_date;
    this.status = data.status;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }
}

export default MiscInvestmentModel;

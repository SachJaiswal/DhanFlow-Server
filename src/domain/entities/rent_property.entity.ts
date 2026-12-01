// =====================================================
// IMPORTS
// =====================================================

import {
  IRentProperty,
  RentPropertyStatus,
} from "../interface/IRentPropertyRepository";

// =====================================================
// RENT PROPERTY MODEL
// =====================================================

class RentPropertyModel implements IRentProperty {
  property_id: string;
  user_generated_id: string;
  property_name: string;
  tenant_name: string;
  tenant_phone: string;
  rent_amount: number;
  deposit_collected: number;
  agreement_months: number;
  start_date: Date;
  agreement_end_date: Date;
  due_day: number;
  next_due_date: Date;
  total_received_amount: number;
  status: RentPropertyStatus;
  created_at: Date;
  updated_at: Date;

  constructor(data: IRentProperty) {
    this.property_id = data.property_id;
    this.user_generated_id = data.user_generated_id;
    this.property_name = data.property_name;
    this.tenant_name = data.tenant_name;
    this.tenant_phone = data.tenant_phone;
    this.rent_amount = data.rent_amount;
    this.deposit_collected = data.deposit_collected;
    this.agreement_months = data.agreement_months;
    this.start_date = data.start_date;
    this.agreement_end_date = data.agreement_end_date;
    this.due_day = data.due_day;
    this.next_due_date = data.next_due_date;
    this.total_received_amount = data.total_received_amount;
    this.status = data.status;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }
}

export default RentPropertyModel;

// =====================================================
// RENT PROPERTY INTERFACES
// =====================================================

export type RentPropertyStatus = "active" | "vacant" | "closed";

export interface IRentProperty {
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
}

export interface IRentPayment {
  payment_id: string;
  property_id: string;
  user_generated_id: string;
  amount_received: number;
  received_date: Date;
  created_at: Date;
}

// =====================================================
// RENT PROPERTY REPOSITORY INTERFACE
// =====================================================

export interface IRentPropertyRepository {
  create(property: IRentProperty): Promise<IRentProperty>;
  findById(
    property_id: string,
    user_generated_id: string,
  ): Promise<IRentProperty | null>;
  listByUser(user_generated_id: string): Promise<IRentProperty[]>;
  update(
    property_id: string,
    user_generated_id: string,
    updates: Partial<IRentProperty>,
  ): Promise<boolean>;
  delete(property_id: string, user_generated_id: string): Promise<boolean>;
  recordPayment(payment: IRentPayment): Promise<IRentPayment>;
  listPayments(
    property_id: string,
    user_generated_id: string,
  ): Promise<IRentPayment[]>;
  deletePaymentsByProperty(
    property_id: string,
    user_generated_id: string,
  ): Promise<void>;
}

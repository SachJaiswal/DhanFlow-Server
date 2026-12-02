// =====================================================
// IMPORTS
// =====================================================

import { Collection } from "mongodb";
import { getClient } from "../../infrastructure/config/database";
import LoanModel from "../../domain/entities/loan.entity";
import {
  ILoanEmi,
  ILoanPayment,
  ILoanRepository,
} from "../../domain/interface/ILoanRepository";

// =====================================================
// LOAN REPOSITORY
// =====================================================

export class LoanRepository implements ILoanRepository {
  private async loansCollection(): Promise<Collection<ILoanEmi>> {
    const client = await getClient();
    return client.db("master").collection<ILoanEmi>("loans");
  }

  private async paymentsCollection(): Promise<Collection<ILoanPayment>> {
    const client = await getClient();
    return client.db("master").collection<ILoanPayment>("loan_payments");
  }

  async create(loan: LoanModel): Promise<LoanModel> {
    const col = await this.loansCollection();
    await col.insertOne(loan);
    return loan;
  }

  async findById(
    loan_id: string,
    user_generated_id: string,
  ): Promise<LoanModel | null> {
    const col = await this.loansCollection();
    const doc = await col.findOne({ loan_id, user_generated_id });
    return doc ? new LoanModel(doc) : null;
  }

  async listByUser(user_generated_id: string): Promise<LoanModel[]> {
    const col = await this.loansCollection();
    const docs = await col
      .find({ user_generated_id })
      .sort({ next_due_date: 1, created_at: -1 })
      .toArray();
    return docs.map((doc) => new LoanModel(doc));
  }

  async update(
    loan_id: string,
    user_generated_id: string,
    updates: Partial<ILoanEmi>,
  ): Promise<boolean> {
    const col = await this.loansCollection();
    const result = await col.updateOne(
      { loan_id, user_generated_id },
      { $set: updates },
    );
    return (
      result.acknowledged &&
      (result.modifiedCount > 0 || result.matchedCount > 0)
    );
  }

  async delete(loan_id: string, user_generated_id: string): Promise<boolean> {
    const col = await this.loansCollection();
    const result = await col.deleteOne({ loan_id, user_generated_id });
    return result.acknowledged && result.deletedCount > 0;
  }

  async recordPayment(payment: ILoanPayment): Promise<ILoanPayment> {
    const col = await this.paymentsCollection();
    await col.insertOne(payment);
    return payment;
  }

  async listPayments(
    loan_id: string,
    user_generated_id: string,
  ): Promise<ILoanPayment[]> {
    const col = await this.paymentsCollection();
    return col
      .find({ loan_id, user_generated_id })
      .sort({ paid_date: -1, created_at: -1 })
      .toArray();
  }

  async deletePaymentsByLoan(
    loan_id: string,
    user_generated_id: string,
  ): Promise<void> {
    const col = await this.paymentsCollection();
    await col.deleteMany({ loan_id, user_generated_id });
  }
}

export default LoanRepository;

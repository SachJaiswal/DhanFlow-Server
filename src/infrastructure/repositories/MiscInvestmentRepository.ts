// =====================================================
// IMPORTS
// =====================================================

import { Collection } from "mongodb";
import { getClient } from "../../infrastructure/config/database";
import MiscInvestmentModel from "../../domain/entities/misc_investment.entity";
import {
  IMiscInvestment,
  IMiscInvestmentPayment,
  IMiscInvestmentRepository,
} from "../../domain/interface/IMiscInvestmentRepository";

// =====================================================
// MISC INVESTMENT REPOSITORY
// =====================================================

export class MiscInvestmentRepository implements IMiscInvestmentRepository {
  private async investmentsCollection(): Promise<Collection<IMiscInvestment>> {
    const client = await getClient();
    return client.db("master").collection<IMiscInvestment>("misc_investments");
  }

  private async paymentsCollection(): Promise<
    Collection<IMiscInvestmentPayment>
  > {
    const client = await getClient();
    return client
      .db("master")
      .collection<IMiscInvestmentPayment>("misc_investment_payments");
  }

  async create(investment: MiscInvestmentModel): Promise<MiscInvestmentModel> {
    const col = await this.investmentsCollection();
    await col.insertOne(investment);
    return investment;
  }

  async findById(
    investment_id: string,
    user_generated_id: string,
  ): Promise<MiscInvestmentModel | null> {
    const col = await this.investmentsCollection();
    const doc = await col.findOne({ investment_id, user_generated_id });
    return doc ? new MiscInvestmentModel(doc) : null;
  }

  async listByUser(user_generated_id: string): Promise<MiscInvestmentModel[]> {
    const col = await this.investmentsCollection();
    const docs = await col
      .find({ user_generated_id })
      .sort({ next_due_date: 1, created_at: -1 })
      .toArray();
    return docs.map((doc) => new MiscInvestmentModel(doc));
  }

  async update(
    investment_id: string,
    user_generated_id: string,
    updates: Partial<IMiscInvestment>,
  ): Promise<boolean> {
    const col = await this.investmentsCollection();
    const result = await col.updateOne(
      { investment_id, user_generated_id },
      { $set: updates },
    );
    return (
      result.acknowledged &&
      (result.modifiedCount > 0 || result.matchedCount > 0)
    );
  }

  async delete(
    investment_id: string,
    user_generated_id: string,
  ): Promise<boolean> {
    const col = await this.investmentsCollection();
    const result = await col.deleteOne({ investment_id, user_generated_id });
    return result.acknowledged && result.deletedCount > 0;
  }

  async recordPayment(
    payment: IMiscInvestmentPayment,
  ): Promise<IMiscInvestmentPayment> {
    const col = await this.paymentsCollection();
    await col.insertOne(payment);
    return payment;
  }

  async listPayments(
    investment_id: string,
    user_generated_id: string,
  ): Promise<IMiscInvestmentPayment[]> {
    const col = await this.paymentsCollection();
    return col
      .find({ investment_id, user_generated_id })
      .sort({ paid_date: -1, created_at: -1 })
      .toArray();
  }

  async deletePaymentsByInvestment(
    investment_id: string,
    user_generated_id: string,
  ): Promise<void> {
    const col = await this.paymentsCollection();
    await col.deleteMany({ investment_id, user_generated_id });
  }
}

export default MiscInvestmentRepository;

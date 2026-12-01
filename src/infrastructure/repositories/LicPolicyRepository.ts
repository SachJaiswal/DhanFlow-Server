// =====================================================
// IMPORTS
// =====================================================

import { Collection } from "mongodb";
import { getClient } from "../../infrastructure/config/database";
import LicPolicyModel from "../../domain/entities/lic_policy.entity";
import {
  ILicPayment,
  ILicPolicy,
  ILicPolicyRepository,
} from "../../domain/interface/ILicPolicyRepository";

// =====================================================
// LIC POLICY REPOSITORY
// =====================================================

export class LicPolicyRepository implements ILicPolicyRepository {
  private async policiesCollection(): Promise<Collection<ILicPolicy>> {
    const client = await getClient();
    return client.db("master").collection<ILicPolicy>("lic_policies");
  }

  private async paymentsCollection(): Promise<Collection<ILicPayment>> {
    const client = await getClient();
    return client.db("master").collection<ILicPayment>("lic_payments");
  }

  async create(policy: LicPolicyModel): Promise<LicPolicyModel> {
    const col = await this.policiesCollection();
    await col.insertOne(policy);
    return policy;
  }

  async findById(
    lic_id: string,
    user_generated_id: string,
  ): Promise<LicPolicyModel | null> {
    const col = await this.policiesCollection();
    const doc = await col.findOne({ lic_id, user_generated_id });
    return doc ? new LicPolicyModel(doc) : null;
  }

  async listByUser(user_generated_id: string): Promise<LicPolicyModel[]> {
    const col = await this.policiesCollection();
    const docs = await col
      .find({ user_generated_id })
      .sort({ next_due_date: 1, created_at: -1 })
      .toArray();
    return docs.map((doc) => new LicPolicyModel(doc));
  }

  async update(
    lic_id: string,
    user_generated_id: string,
    updates: Partial<ILicPolicy>,
  ): Promise<boolean> {
    const col = await this.policiesCollection();
    const result = await col.updateOne(
      { lic_id, user_generated_id },
      { $set: updates },
    );
    return (
      result.acknowledged &&
      (result.modifiedCount > 0 || result.matchedCount > 0)
    );
  }

  async delete(lic_id: string, user_generated_id: string): Promise<boolean> {
    const col = await this.policiesCollection();
    const result = await col.deleteOne({ lic_id, user_generated_id });
    return result.acknowledged && result.deletedCount > 0;
  }

  async recordPayment(payment: ILicPayment): Promise<ILicPayment> {
    const col = await this.paymentsCollection();
    await col.insertOne(payment);
    return payment;
  }

  async listPayments(
    lic_id: string,
    user_generated_id: string,
  ): Promise<ILicPayment[]> {
    const col = await this.paymentsCollection();
    return col
      .find({ lic_id, user_generated_id })
      .sort({ paid_date: -1, created_at: -1 })
      .toArray();
  }

  async deletePaymentsByPolicy(
    lic_id: string,
    user_generated_id: string,
  ): Promise<void> {
    const col = await this.paymentsCollection();
    await col.deleteMany({ lic_id, user_generated_id });
  }
}

export default LicPolicyRepository;

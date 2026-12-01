// =====================================================
// IMPORTS
// =====================================================

import { Collection } from "mongodb";
import { getClient } from "../../infrastructure/config/database";
import RentPropertyModel from "../../domain/entities/rent_property.entity";
import {
  IRentPayment,
  IRentProperty,
  IRentPropertyRepository,
} from "../../domain/interface/IRentPropertyRepository";

// =====================================================
// RENT PROPERTY REPOSITORY
// =====================================================

export class RentPropertyRepository implements IRentPropertyRepository {
  private async propertiesCollection(): Promise<Collection<IRentProperty>> {
    const client = await getClient();
    return client.db("master").collection<IRentProperty>("rent_properties");
  }

  private async paymentsCollection(): Promise<Collection<IRentPayment>> {
    const client = await getClient();
    return client.db("master").collection<IRentPayment>("rent_payments");
  }

  async create(property: RentPropertyModel): Promise<RentPropertyModel> {
    const col = await this.propertiesCollection();
    await col.insertOne(property);
    return property;
  }

  async findById(
    property_id: string,
    user_generated_id: string,
  ): Promise<RentPropertyModel | null> {
    const col = await this.propertiesCollection();
    const doc = await col.findOne({ property_id, user_generated_id });
    return doc ? new RentPropertyModel(doc) : null;
  }

  async listByUser(user_generated_id: string): Promise<RentPropertyModel[]> {
    const col = await this.propertiesCollection();
    const docs = await col
      .find({ user_generated_id })
      .sort({ next_due_date: 1, created_at: -1 })
      .toArray();
    return docs.map((doc) => new RentPropertyModel(doc));
  }

  async update(
    property_id: string,
    user_generated_id: string,
    updates: Partial<IRentProperty>,
  ): Promise<boolean> {
    const col = await this.propertiesCollection();
    const result = await col.updateOne(
      { property_id, user_generated_id },
      { $set: updates },
    );
    return (
      result.acknowledged &&
      (result.modifiedCount > 0 || result.matchedCount > 0)
    );
  }

  async delete(
    property_id: string,
    user_generated_id: string,
  ): Promise<boolean> {
    const col = await this.propertiesCollection();
    const result = await col.deleteOne({ property_id, user_generated_id });
    return result.acknowledged && result.deletedCount > 0;
  }

  async recordPayment(payment: IRentPayment): Promise<IRentPayment> {
    const col = await this.paymentsCollection();
    await col.insertOne(payment);
    return payment;
  }

  async listPayments(
    property_id: string,
    user_generated_id: string,
  ): Promise<IRentPayment[]> {
    const col = await this.paymentsCollection();
    return col
      .find({ property_id, user_generated_id })
      .sort({ received_date: -1, created_at: -1 })
      .toArray();
  }

  async deletePaymentsByProperty(
    property_id: string,
    user_generated_id: string,
  ): Promise<void> {
    const col = await this.paymentsCollection();
    await col.deleteMany({ property_id, user_generated_id });
  }
}

export default RentPropertyRepository;

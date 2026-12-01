// =====================================================
// IMPORTS
// =====================================================

import { Collection } from "mongodb";
import { getClient } from "../../infrastructure/config/database";
import UserModel from "../../domain/entities/user.entity";
import { IUserRepository } from "../../domain/interface/IUserRepository";

// =====================================================
// USER REPOSITORY
// =====================================================

export class UserRepository implements IUserRepository {
  private async collection(): Promise<Collection<UserModel>> {
    const client = await getClient();
    return client.db("master").collection<UserModel>("user");
  }

  async findByGeneratedId(user_generated_id: string): Promise<UserModel | null> {
    const collection = await this.collection();
    return collection.findOne({ user_generated_id });
  }

  async findByUserId(user_id: string): Promise<UserModel | null> {
    const collection = await this.collection();
    return collection.findOne({ user_id });
  }

  async findByEmail(email: string): Promise<UserModel | null> {
    const collection = await this.collection();
    return collection.findOne({ email });
  }

  async create(user: UserModel): Promise<UserModel> {
    const collection = await this.collection();
    await collection.insertOne(user);
    return user;
  }

  async update(
    user_generated_id: string,
    updates: Partial<UserModel>,
  ): Promise<boolean> {
    const collection = await this.collection();
    const result = await collection.updateOne(
      { user_generated_id },
      { $set: updates },
    );
    return result.acknowledged && (result.modifiedCount > 0 || result.matchedCount > 0);
  }

  async delete(user_generated_id: string): Promise<boolean> {
    const collection = await this.collection();
    const result = await collection.deleteOne({ user_generated_id });
    return result.acknowledged && result.deletedCount > 0;
  }

  async listAll(): Promise<UserModel[]> {
    const collection = await this.collection();
    return collection.find({}).sort({ created_at: -1 }).toArray();
  }
}

export default UserRepository;

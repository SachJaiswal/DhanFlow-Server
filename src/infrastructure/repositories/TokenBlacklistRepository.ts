// =====================================================
// IMPORTS
// =====================================================

import { Collection } from "mongodb";
import { getClient } from "../../infrastructure/config/database";
import {
  IRevokedToken,
  ITokenBlacklistRepository,
} from "../../domain/interface/IAuthRepository";

// =====================================================
// TOKEN BLACKLIST REPOSITORY
// =====================================================

export class TokenBlacklistRepository implements ITokenBlacklistRepository {
  private indexInitialized = false;

  private async collection(): Promise<Collection<IRevokedToken>> {
    const client = await getClient();
    const col = client.db("master").collection<IRevokedToken>("revoked_tokens");

    if (!this.indexInitialized) {
      await col.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
      await col.createIndex({ jti: 1 }, { unique: true });
      this.indexInitialized = true;
    }

    return col;
  }

  async revokeToken(jti: string, expiresAt: Date): Promise<void> {
    const collection = await this.collection();
    await collection.updateOne(
      { jti },
      {
        $setOnInsert: {
          jti,
          expiresAt,
          revokedAt: new Date(),
        },
      },
      { upsert: true },
    );
  }

  async isTokenRevoked(jti: string): Promise<boolean> {
    const collection = await this.collection();
    const record = await collection.findOne({ jti });
    return record !== null;
  }
}

export default TokenBlacklistRepository;

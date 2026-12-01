import dotenv from "dotenv";
import { MongoClient } from "mongodb";

// Load environment variables
dotenv.config();

let client: MongoClient | undefined;
let clientPromise: Promise<MongoClient> | undefined;

declare global {
  // Prevent multiple MongoClient instances during development and across serverless warm starts
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
  var _mongoClient: MongoClient | undefined;
}

// Returns the connected MongoClient instance
export async function getClient(): Promise<MongoClient> {
  const mongoURI = process.env.MONGO_URI;

  if (!mongoURI) {
    throw new Error("Please define MONGO_URI in your environment variables");
  }

  if (global._mongoClientPromise) {
    return global._mongoClientPromise;
  }

  client = new MongoClient(mongoURI, {
    maxPoolSize: 10,
  });

  global._mongoClient = client;
  global._mongoClientPromise = client.connect();
  clientPromise = global._mongoClientPromise;

  return clientPromise;
}

export { client };

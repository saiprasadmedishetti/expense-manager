import { MongoClient, ServerApiVersion, type Db } from "mongodb";

const DB_URL = process.env.DATABASE_URL;
const DB_NAME = process.env.DATABASE_NAME ?? "expense_manager";

if (!DB_URL) {
  throw new Error("Missing required environment variable: DATABASE_URL");
}

export const client = new MongoClient(DB_URL, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

let isConnected = false;

export function getDB(): Db {
  return client.db(DB_NAME);
}

export async function connectDB(): Promise<Db> {
  if (isConnected) {
    return getDB();
  }

  await client.connect();
  await getDB().command({ ping: 1 });

  isConnected = true;
  console.log(`✅ Connected to MongoDB (${DB_NAME})`);

  return getDB();
}

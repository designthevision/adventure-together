import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

type Database = ReturnType<typeof drizzle<typeof schema>>;

const globalForDb = globalThis as unknown as {
  pgClient?: ReturnType<typeof postgres>;
  db?: Database;
};

function createClient() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }

  const isLocal =
    url.includes("localhost") ||
    url.includes("127.0.0.1") ||
    url.includes("@postgres:");

  return postgres(url, {
    max: 1,
    ssl: isLocal ? false : "require",
  });
}

export function getDb(): Database {
  if (!globalForDb.db) {
    globalForDb.pgClient = createClient();
    globalForDb.db = drizzle(globalForDb.pgClient, { schema });
  }
  return globalForDb.db;
}

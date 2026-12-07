import { config } from "dotenv";
import postgres from "postgres";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";

config({ path: ".env" }); // or .env.local

function createMockDb(): PostgresJsDatabase {
  console.warn("[AI Studio] Database not connected — using mock");
  const noOp = {
    findMany: async () => [],
    findFirst: async () => null,
    findUnique: async () => null,
    create: async (d: { data?: unknown }) => d?.data ?? {},
    update: async (d: { data?: unknown }) => d?.data ?? {},
    delete: async () => ({}),
  };

  const makeChain = (): unknown => {
    const fn = () => makeChain();
    return new Proxy(fn, {
      get(_, prop) {
        if (prop === "then") {
          return (
            onFulfilled?: (val: unknown[]) => unknown,
            onRejected?: (err: unknown) => unknown,
          ) => Promise.resolve([]).then(onFulfilled, onRejected);
        }
        if (prop === "catch") {
          return (onRejected?: (err: unknown) => unknown) =>
            Promise.resolve([]).catch(onRejected);
        }
        if (prop === "finally") {
          return (onFinally?: () => void) =>
            Promise.resolve([]).finally(onFinally);
        }
        return makeChain();
      },
      apply() {
        return makeChain();
      },
    });
  };

  return new Proxy({} as PostgresJsDatabase, {
    get(_, prop) {
      if (prop === "query") {
        return new Proxy({}, { get: () => noOp });
      }
      if (prop === "transaction") {
        return async (cb: (tx: PostgresJsDatabase) => Promise<unknown>) =>
          cb(db);
      }
      if (prop === "execute") {
        return async () => [];
      }
      return makeChain();
    },
  });
}

let db: PostgresJsDatabase;

try {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not defined");
  }

  let connection: postgres.Sql;
  if (process.env.NODE_ENV === "production") {
    connection = postgres(databaseUrl, { prepare: false, ssl: "require" });
  } else {
    const globalConnection = global as typeof globalThis & {
      connection?: postgres.Sql;
    };
    if (!globalConnection.connection) {
      globalConnection.connection = postgres(databaseUrl, {
        prepare: false,
        ssl: "require",
      });
    }
    connection = globalConnection.connection;
  }

  db = drizzle(connection);
} catch {
  db = createMockDb();
}

export { db };

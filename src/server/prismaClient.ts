import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { type Prisma, PrismaClient } from "../generated/prisma/client";

type CreatePrismaClientOptions = {
  /** SQLite connection URL; defaults to `DATABASE_URL`. */
  url?: string;
  log?: Prisma.LogLevel[];
};

/**
 * Prisma 6 stored DateTime columns in SQLite as epoch milliseconds. The driver
 * adapter defaults to ISO strings, which would mix formats in existing
 * databases and break ordering and comparisons on those columns.
 */
export const SQLITE_TIMESTAMP_FORMAT = "unixepoch-ms";

/**
 * Checks the URL on the first query instead of on construction: `next build`
 * loads the server modules without `DATABASE_URL`. Without the check, an empty
 * URL would make better-sqlite3 open a temporary database.
 */
class SqliteAdapterFactory extends PrismaBetterSqlite3 {
  readonly #url: string | undefined;

  constructor(url: string | undefined) {
    super({ url: url ?? "" }, { timestampFormat: SQLITE_TIMESTAMP_FORMAT });
    this.#url = url;
  }

  override connect() {
    if (!this.#url) {
      return Promise.reject(new Error("DATABASE_URL is not set"));
    }
    return super.connect();
  }
}

/**
 * The only place that builds a Prisma client. Kept free of `~/env` and
 * `server-only` so CLI scripts and the e2e harness can use it too.
 */
export function createPrismaClient({
  url = process.env.DATABASE_URL,
  log,
}: CreatePrismaClientOptions = {}) {
  return new PrismaClient({ adapter: new SqliteAdapterFactory(url), log });
}

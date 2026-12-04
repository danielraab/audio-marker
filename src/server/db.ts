import { env } from "~/env";
import { createPrismaClient } from "./prismaClient";

const createAppPrismaClient = () =>
  createPrismaClient({
    url: env.DATABASE_URL,
    log:
      env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof createAppPrismaClient> | undefined;
};

export const db = globalForPrisma.prisma ?? createAppPrismaClient();

if (env.NODE_ENV !== "production") globalForPrisma.prisma = db;

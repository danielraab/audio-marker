// @vitest-environment node
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createPrismaClient } from "./prismaClient";

const MIGRATIONS_DIR = path.resolve(
  import.meta.dirname,
  "../../prisma/migrations",
);

async function applyMigrations(database: DatabaseSync) {
  const entries = await readdir(MIGRATIONS_DIR, { withFileTypes: true });
  const migrations = entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  for (const migration of migrations) {
    database.exec(
      await readFile(
        path.join(MIGRATIONS_DIR, migration, "migration.sql"),
        "utf8",
      ),
    );
  }
}

describe("createPrismaClient", () => {
  let directory: string;
  let databaseFile: string;
  let database: DatabaseSync;

  beforeEach(async () => {
    directory = await mkdtemp(path.join(tmpdir(), "prisma-client-test-"));
    databaseFile = path.join(directory, "test.sqlite");
    database = new DatabaseSync(databaseFile);
    await applyMigrations(database);
  });

  afterEach(async () => {
    database.close();
    await rm(directory, { recursive: true, force: true });
  });

  it("reads DateTime values that Prisma 6 stored as epoch milliseconds", async () => {
    const createdAt = new Date("2025-10-02T20:58:38.000Z");
    database
      .prepare(
        `INSERT INTO "User" ("id", "email", "createdAt", "updatedAt") VALUES (?, ?, ?, ?)`,
      )
      .run(
        "legacy",
        "legacy@example.com",
        createdAt.getTime(),
        createdAt.getTime(),
      );

    const prisma = createPrismaClient({ url: `file:${databaseFile}` });
    try {
      const user = await prisma.user.findUniqueOrThrow({
        where: { id: "legacy" },
      });
      expect(user.createdAt).toEqual(createdAt);
    } finally {
      await prisma.$disconnect();
    }
  });

  it("reads DateTime values stored as CURRENT_TIMESTAMP text", async () => {
    database
      .prepare(
        `INSERT INTO "User" ("id", "email", "createdAt", "updatedAt") VALUES (?, ?, ?, ?)`,
      )
      .run("text", "text@example.com", "2026-12-04 08:59:21", 0);

    const prisma = createPrismaClient({ url: `file:${databaseFile}` });
    try {
      const user = await prisma.user.findUniqueOrThrow({
        where: { id: "text" },
      });
      expect(user.createdAt).toEqual(new Date("2026-12-04T08:59:21.000Z"));
    } finally {
      await prisma.$disconnect();
    }
  });

  it("stores DateTime values as epoch milliseconds, matching existing rows", async () => {
    const prisma = createPrismaClient({ url: `file:${databaseFile}` });
    try {
      await prisma.user.create({
        data: { id: "new", email: "new@example.com" },
      });
    } finally {
      await prisma.$disconnect();
    }

    const row = database
      .prepare(`SELECT typeof("createdAt") AS type FROM "User" WHERE "id" = ?`)
      .get("new");
    expect(row).toEqual({ type: "integer" });
  });

  it("falls back to DATABASE_URL", async () => {
    const previous = process.env.DATABASE_URL;
    process.env.DATABASE_URL = `file:${databaseFile}`;
    const prisma = createPrismaClient();
    try {
      await expect(prisma.user.count()).resolves.toBe(0);
    } finally {
      await prisma.$disconnect();
      process.env.DATABASE_URL = previous;
    }
  });

  it("can be created without a database URL but fails clearly on the first query", async () => {
    const previous = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;
    try {
      const prisma = createPrismaClient();
      await expect(prisma.user.count()).rejects.toThrow(
        "DATABASE_URL is not set",
      );
    } finally {
      process.env.DATABASE_URL = previous;
    }
  });
});

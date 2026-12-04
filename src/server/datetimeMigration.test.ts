// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";

const MIGRATIONS_DIR = path.resolve(
  import.meta.dirname,
  "../../prisma/migrations",
);
const NORMALIZE_MIGRATION = "20261204120000_normalize_datetime_to_epoch_ms";
/** First migration that v0.7.0 did not have. */
const AFTER_V0_7_0 = "20260321210415_add_system_settings";

const MIGRATIONS = readdirSync(MIGRATIONS_DIR, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

function migrationSql(name: string) {
  return readFileSync(path.join(MIGRATIONS_DIR, name, "migration.sql"), "utf8");
}

function migrate(db: DatabaseSync, include: (name: string) => boolean) {
  for (const name of MIGRATIONS.filter(include)) db.exec(migrationSql(name));
}

function dateTimeColumns(db: DatabaseSync) {
  const tables = db
    .prepare(
      `SELECT name FROM sqlite_master WHERE type = 'table'
       AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_prisma%'`,
    )
    .all() as { name: string }[];
  return tables.flatMap(({ name: table }) =>
    (
      db.prepare(`PRAGMA table_info("${table}")`).all() as {
        name: string;
        type: string;
      }[]
    )
      .filter((column) => column.type === "DATETIME")
      .map((column) => ({ table, column: column.name })),
  );
}

function textValueCount(db: DatabaseSync) {
  return dateTimeColumns(db).reduce((count, { table, column }) => {
    const row = db
      .prepare(
        `SELECT count(*) AS n FROM "${table}" WHERE typeof("${column}") = 'text'`,
      )
      .get() as { n: number };
    return count + row.n;
  }, 0);
}

describe("DateTime normalization migration", () => {
  it("updates every DateTime column of the schema", () => {
    const db = new DatabaseSync(":memory:");
    migrate(db, (name) => name < NORMALIZE_MIGRATION);
    const sql = migrationSql(NORMALIZE_MIGRATION);

    const columns = dateTimeColumns(db);
    expect(columns.length).toBeGreaterThan(0);
    for (const { table, column } of columns) {
      expect(sql, `${table}.${column}`).toContain(
        `UPDATE "${table}" SET "${column}" =`,
      );
    }
  });

  it("leaves no text dates after upgrading a v0.7.0 database", () => {
    const db = new DatabaseSync(":memory:");
    migrate(db, (name) => name < AFTER_V0_7_0);
    db.exec(`
      INSERT INTO "User" ("id", "email") VALUES ('u-old', 'old@example.com');
      INSERT INTO "Audio" ("id", "name", "originalFileName", "filePath", "createdById", "createdAt", "updatedAt")
      VALUES ('a-old', 'Old', 'old.mp3', 'old.mp3', 'u-old', 1700000000000, 1700000000000);
    `);
    migrate(db, (name) => name >= AFTER_V0_7_0);

    db.prepare(
      `INSERT INTO "User" ("id", "email", "createdAt", "updatedAt") VALUES ('u-new', 'new@example.com', ?, ?)`,
    ).run(Date.now() + 60_000, Date.now() + 60_000);

    expect(textValueCount(db)).toBe(0);
    const order = db
      .prepare(`SELECT "id" FROM "User" ORDER BY "createdAt"`)
      .all()
      .map((row) => (row as { id: string }).id);
    expect(order).toEqual(["u-old", "u-new"]);
    expect(
      db.prepare(`SELECT "createdAt" FROM "Audio" WHERE "id" = 'a-old'`).get(),
    ).toEqual({ createdAt: 1700000000000 });
  });

  it.each([
    ["2026-12-04 08:59:21", Date.UTC(2026, 11, 4, 8, 59, 21)],
    ["2026-12-04 08:59:21.123", Date.UTC(2026, 11, 4, 8, 59, 21, 123)],
    ["2026-12-04T08:59:21.123Z", Date.UTC(2026, 11, 4, 8, 59, 21, 123)],
    ["2026-12-04T10:59:21.123+02:00", Date.UTC(2026, 11, 4, 8, 59, 21, 123)],
    ["not a date", "not a date"],
  ])("converts %s", (stored, expected) => {
    const db = new DatabaseSync(":memory:");
    migrate(db, (name) => name < NORMALIZE_MIGRATION);
    db.prepare(
      `INSERT INTO "User" ("id", "email", "createdAt", "updatedAt") VALUES ('u', 'u@example.com', ?, ?)`,
    ).run(stored, 1700000000000);

    db.exec(migrationSql(NORMALIZE_MIGRATION));

    expect(
      db
        .prepare(`SELECT "createdAt", "updatedAt" FROM "User" WHERE "id" = 'u'`)
        .get(),
    ).toEqual({ createdAt: expected, updatedAt: 1700000000000 });
  });
});

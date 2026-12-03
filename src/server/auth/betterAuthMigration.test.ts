// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { beforeAll, describe, expect, it } from "vitest";

const MIGRATIONS_DIR = path.resolve(
  import.meta.dirname,
  "../../../prisma/migrations",
);
const BETTER_AUTH_MIGRATION = "20261203130000_migrate_to_better_auth";

function applyMigration(db: DatabaseSync, name: string) {
  db.exec(
    readFileSync(path.join(MIGRATIONS_DIR, name, "migration.sql"), "utf8"),
  );
}

// Credential ID that needs all three base64 → base64url changes: '+', '/' and padding
const credentialIdBytes = Buffer.from([0xfb, 0xff, 0xbf, 0x01, 0x02]);
const publicKey = Buffer.from("public-key-bytes").toString("base64");

describe("Better Auth data migration", () => {
  let db: DatabaseSync;

  beforeAll(() => {
    db = new DatabaseSync(":memory:");
    const migrations = readdirSync(MIGRATIONS_DIR, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
    for (const name of migrations.filter((m) => m < BETTER_AUTH_MIGRATION)) {
      applyMigration(db, name);
    }

    db.exec(`
      INSERT INTO "User" ("id", "name", "email", "emailVerified", "image", "isAdmin", "isDisabled")
      VALUES ('u-admin', 'Admin', 'admin@example.com', 1700000000000, 'https://img/a.png', 1, 0),
             ('u-mail', NULL, 'mail@example.com', NULL, NULL, 0, 1);
      INSERT INTO "Account" ("id", "userId", "type", "provider", "providerAccountId", "access_token", "id_token", "expires_at", "scope")
      VALUES ('a-oidc', 'u-admin', 'oidc', 'authentik', 'sub-123', 'access', 'id-token', 1700000000, 'openid email'),
             ('a-passkey', 'u-admin', 'webauthn', 'passkey', '${credentialIdBytes.toString("base64")}', NULL, NULL, NULL, NULL),
             ('a-mail', 'u-mail', 'email', 'nodemailer', 'mail@example.com', NULL, NULL, NULL, NULL);
      INSERT INTO "Session" ("id", "sessionToken", "userId", "expires")
      VALUES ('s-1', 'token', 'u-admin', 1900000000000);
      INSERT INTO "VerificationToken" ("identifier", "token", "expires")
      VALUES ('mail@example.com', 'magic', 1900000000000);
      INSERT INTO "Authenticator" ("credentialID", "userId", "providerAccountId", "credentialPublicKey", "counter",
        "credentialDeviceType", "credentialBackedUp", "transports", "aaguid", "label", "createdAt", "lastUsedAt")
      VALUES ('${credentialIdBytes.toString("base64")}', 'u-admin', '${credentialIdBytes.toString("base64")}', '${publicKey}', 7,
        'multiDevice', 1, 'internal,hybrid', 'fbfc3007-154e-4ecc-8c0b-6e020557d7bd', 'Laptop', 1700000000000, 1710000000000);
    `);

    applyMigration(db, BETTER_AUTH_MIGRATION);
  });

  it("keeps users with their flags and turns emailVerified into a boolean", () => {
    expect(
      db
        .prepare(
          `SELECT "id", "name", "email", "emailVerified", "image", "isAdmin", "isDisabled" FROM "User" ORDER BY "id"`,
        )
        .all(),
    ).toEqual([
      {
        id: "u-admin",
        name: "Admin",
        email: "admin@example.com",
        emailVerified: 1,
        image: "https://img/a.png",
        isAdmin: 1,
        isDisabled: 0,
      },
      {
        id: "u-mail",
        name: null,
        email: "mail@example.com",
        emailVerified: 0,
        image: null,
        isAdmin: 0,
        isDisabled: 1,
      },
    ]);
  });

  it("keeps only OAuth accounts, with Better Auth field names", () => {
    expect(
      db
        .prepare(
          `SELECT "id", "userId", "accountId", "providerId", "accessToken", "idToken", "accessTokenExpiresAt", "scope" FROM "Account"`,
        )
        .all(),
    ).toEqual([
      {
        id: "a-oidc",
        userId: "u-admin",
        accountId: "sub-123",
        providerId: "authentik",
        accessToken: "access",
        idToken: "id-token",
        accessTokenExpiresAt: 1700000000000,
        scope: "openid email",
      },
    ]);
  });

  it("converts passkeys to the plugin format", () => {
    expect(
      db
        .prepare(
          `SELECT "name", "publicKey", "userId", "credentialID", "counter", "deviceType", "backedUp", "transports", "aaguid", "createdAt", "lastUsedAt" FROM "Passkey"`,
        )
        .all(),
    ).toEqual([
      {
        name: "Laptop",
        publicKey,
        userId: "u-admin",
        credentialID: credentialIdBytes.toString("base64url"),
        counter: 7,
        deviceType: "multiDevice",
        backedUp: 1,
        transports: "internal,hybrid",
        aaguid: "fbfc3007-154e-4ecc-8c0b-6e020557d7bd",
        createdAt: 1700000000000,
        lastUsedAt: 1710000000000,
      },
    ]);
  });

  it("drops sessions and pending verification tokens", () => {
    expect(db.prepare(`SELECT count(*) AS n FROM "Session"`).get()).toEqual({
      n: 0,
    });
    expect(
      db.prepare(`SELECT count(*) AS n FROM "Verification"`).get(),
    ).toEqual({ n: 0 });
  });

  it("removes the Auth.js tables and keeps foreign keys valid", () => {
    const tables = db
      .prepare(
        `SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('Authenticator', 'VerificationToken')`,
      )
      .all();
    expect(tables).toEqual([]);
    expect(db.prepare("PRAGMA foreign_key_check").all()).toEqual([]);
  });
});

describe("Better Auth data migration without email", () => {
  it("fails when a user has no email address", () => {
    const db = new DatabaseSync(":memory:");
    const migrations = readdirSync(MIGRATIONS_DIR, { withFileTypes: true })
      .filter(
        (entry) => entry.isDirectory() && entry.name < BETTER_AUTH_MIGRATION,
      )
      .map((entry) => entry.name)
      .sort();
    for (const name of migrations) applyMigration(db, name);
    db.exec(`INSERT INTO "User" ("id", "email") VALUES ('u-1', NULL)`);

    expect(() => applyMigration(db, BETTER_AUTH_MIGRATION)).toThrow(/NOT NULL/);
  });
});

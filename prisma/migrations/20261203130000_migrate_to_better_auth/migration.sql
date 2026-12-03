-- Moves the Auth.js tables to the Better Auth schema.
-- Users, Authentik accounts and passkeys are kept; sessions and pending email tokens are dropped.
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;

-- User: emailVerified becomes a boolean; email is required (fails here if a user has none)
CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "isAdmin" BOOLEAN NOT NULL DEFAULT false,
    "isDisabled" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_User" ("id", "name", "email", "emailVerified", "image", "isAdmin", "isDisabled", "createdAt", "updatedAt")
SELECT "id", "name", "email", "emailVerified" IS NOT NULL, "image", "isAdmin", "isDisabled", CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- Account: OAuth accounts keep their provider and subject; passkey and email accounts are not used by Better Auth
CREATE TABLE "new_Account" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "idToken" TEXT,
    "accessTokenExpiresAt" DATETIME,
    "refreshTokenExpiresAt" DATETIME,
    "scope" TEXT,
    "password" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Account" ("id", "userId", "accountId", "providerId", "accessToken", "refreshToken", "idToken", "accessTokenExpiresAt", "scope", "createdAt", "updatedAt")
SELECT "id", "userId", "providerAccountId", "provider", "access_token", "refresh_token", "id_token",
       CASE WHEN "expires_at" IS NULL THEN NULL ELSE "expires_at" * 1000 END,
       "scope", CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "Account"
WHERE "provider" NOT IN ('passkey', 'nodemailer');
DROP TABLE "Account";
ALTER TABLE "new_Account" RENAME TO "Account";
CREATE INDEX "Account_userId_idx" ON "Account"("userId");
CREATE UNIQUE INDEX "Account_providerId_accountId_key" ON "Account"("providerId", "accountId");

-- Session: Better Auth signs its cookie differently, so existing sessions cannot be reused
DROP TABLE "Session";
CREATE TABLE "Session" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "token" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expiresAt" DATETIME NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "freshAuthAt" DATETIME,
    CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "Session_token_key" ON "Session"("token");
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- Passkey: credential IDs move from standard base64 to base64url without padding; public keys stay base64
CREATE TABLE "Passkey" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "publicKey" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "credentialID" TEXT NOT NULL,
    "counter" INTEGER NOT NULL,
    "deviceType" TEXT NOT NULL,
    "backedUp" BOOLEAN NOT NULL,
    "transports" TEXT,
    "aaguid" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastUsedAt" DATETIME,
    CONSTRAINT "Passkey_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "Passkey" ("id", "name", "publicKey", "userId", "credentialID", "counter", "deviceType", "backedUp", "transports", "aaguid", "createdAt", "lastUsedAt")
SELECT lower(hex(randomblob(16))), "label", "credentialPublicKey", "userId",
       replace(replace(rtrim("credentialID", '='), '+', '-'), '/', '_'),
       "counter", "credentialDeviceType", "credentialBackedUp", "transports", "aaguid", "createdAt", "lastUsedAt"
FROM "Authenticator";
DROP INDEX "Authenticator_credentialID_key";
DROP TABLE "Authenticator";
CREATE UNIQUE INDEX "Passkey_credentialID_key" ON "Passkey"("credentialID");
CREATE INDEX "Passkey_userId_idx" ON "Passkey"("userId");

-- Verification: pending magic links from Auth.js cannot be verified by Better Auth
DROP INDEX "VerificationToken_identifier_token_key";
DROP INDEX "VerificationToken_token_key";
DROP TABLE "VerificationToken";
CREATE TABLE "Verification" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
CREATE INDEX "Verification_identifier_idx" ON "Verification"("identifier");

PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

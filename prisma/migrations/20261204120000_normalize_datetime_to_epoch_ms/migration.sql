-- Converts every text value in a DateTime column to epoch milliseconds, the format Prisma writes.
-- SQL migrations filled some columns with CURRENT_TIMESTAMP text; SQLite orders integers before text,
-- so mixed formats break ordering and comparisons. Unparseable text is left unchanged.

UPDATE "Account" SET "accessTokenExpiresAt" = CAST(ROUND((julianday("accessTokenExpiresAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("accessTokenExpiresAt") = 'text' AND julianday("accessTokenExpiresAt") IS NOT NULL;

UPDATE "Account" SET "refreshTokenExpiresAt" = CAST(ROUND((julianday("refreshTokenExpiresAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("refreshTokenExpiresAt") = 'text' AND julianday("refreshTokenExpiresAt") IS NOT NULL;

UPDATE "Account" SET "createdAt" = CAST(ROUND((julianday("createdAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("createdAt") = 'text' AND julianday("createdAt") IS NOT NULL;

UPDATE "Account" SET "updatedAt" = CAST(ROUND((julianday("updatedAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("updatedAt") = 'text' AND julianday("updatedAt") IS NOT NULL;

UPDATE "Audio" SET "createdAt" = CAST(ROUND((julianday("createdAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("createdAt") = 'text' AND julianday("createdAt") IS NOT NULL;

UPDATE "Audio" SET "updatedAt" = CAST(ROUND((julianday("updatedAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("updatedAt") = 'text' AND julianday("updatedAt") IS NOT NULL;

UPDATE "Audio" SET "deletedAt" = CAST(ROUND((julianday("deletedAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("deletedAt") = 'text' AND julianday("deletedAt") IS NOT NULL;

UPDATE "AudioListenRecord" SET "listenedAt" = CAST(ROUND((julianday("listenedAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("listenedAt") = 'text' AND julianday("listenedAt") IS NOT NULL;

UPDATE "LegalInformation" SET "createdAt" = CAST(ROUND((julianday("createdAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("createdAt") = 'text' AND julianday("createdAt") IS NOT NULL;

UPDATE "LegalInformation" SET "updatedAt" = CAST(ROUND((julianday("updatedAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("updatedAt") = 'text' AND julianday("updatedAt") IS NOT NULL;

UPDATE "Marker" SET "createdAt" = CAST(ROUND((julianday("createdAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("createdAt") = 'text' AND julianday("createdAt") IS NOT NULL;

UPDATE "Marker" SET "updatedAt" = CAST(ROUND((julianday("updatedAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("updatedAt") = 'text' AND julianday("updatedAt") IS NOT NULL;

UPDATE "Passkey" SET "createdAt" = CAST(ROUND((julianday("createdAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("createdAt") = 'text' AND julianday("createdAt") IS NOT NULL;

UPDATE "Passkey" SET "lastUsedAt" = CAST(ROUND((julianday("lastUsedAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("lastUsedAt") = 'text' AND julianday("lastUsedAt") IS NOT NULL;

UPDATE "Playlist" SET "createdAt" = CAST(ROUND((julianday("createdAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("createdAt") = 'text' AND julianday("createdAt") IS NOT NULL;

UPDATE "Playlist" SET "updatedAt" = CAST(ROUND((julianday("updatedAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("updatedAt") = 'text' AND julianday("updatedAt") IS NOT NULL;

UPDATE "Playlist" SET "deletedAt" = CAST(ROUND((julianday("deletedAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("deletedAt") = 'text' AND julianday("deletedAt") IS NOT NULL;

UPDATE "PlaylistAudio" SET "addedAt" = CAST(ROUND((julianday("addedAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("addedAt") = 'text' AND julianday("addedAt") IS NOT NULL;

UPDATE "PlaylistListenRecord" SET "listenedAt" = CAST(ROUND((julianday("listenedAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("listenedAt") = 'text' AND julianday("listenedAt") IS NOT NULL;

UPDATE "Session" SET "expiresAt" = CAST(ROUND((julianday("expiresAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("expiresAt") = 'text' AND julianday("expiresAt") IS NOT NULL;

UPDATE "Session" SET "createdAt" = CAST(ROUND((julianday("createdAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("createdAt") = 'text' AND julianday("createdAt") IS NOT NULL;

UPDATE "Session" SET "updatedAt" = CAST(ROUND((julianday("updatedAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("updatedAt") = 'text' AND julianday("updatedAt") IS NOT NULL;

UPDATE "Session" SET "freshAuthAt" = CAST(ROUND((julianday("freshAuthAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("freshAuthAt") = 'text' AND julianday("freshAuthAt") IS NOT NULL;

UPDATE "SystemSetting" SET "updatedAt" = CAST(ROUND((julianday("updatedAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("updatedAt") = 'text' AND julianday("updatedAt") IS NOT NULL;

UPDATE "User" SET "createdAt" = CAST(ROUND((julianday("createdAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("createdAt") = 'text' AND julianday("createdAt") IS NOT NULL;

UPDATE "User" SET "updatedAt" = CAST(ROUND((julianday("updatedAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("updatedAt") = 'text' AND julianday("updatedAt") IS NOT NULL;

UPDATE "Verification" SET "expiresAt" = CAST(ROUND((julianday("expiresAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("expiresAt") = 'text' AND julianday("expiresAt") IS NOT NULL;

UPDATE "Verification" SET "createdAt" = CAST(ROUND((julianday("createdAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("createdAt") = 'text' AND julianday("createdAt") IS NOT NULL;

UPDATE "Verification" SET "updatedAt" = CAST(ROUND((julianday("updatedAt") - 2440587.5) * 86400000) AS INTEGER)
WHERE typeof("updatedAt") = 'text' AND julianday("updatedAt") IS NOT NULL;

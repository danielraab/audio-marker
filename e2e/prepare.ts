/**
 * Creates the isolated e2e environment before the app server starts (see
 * `webServer` in playwright.config.ts): a fresh SQLite database with the
 * fixture users, audios, markers and playlists, the audio/peaks files, and
 * one signed-in storage state per user.
 */
import { execFileSync } from "node:child_process";
import { copyFile, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { PrismaClient } from "../src/generated/prisma/client";
import { createPrismaClient } from "../src/server/prismaClient";
import {
  E2E_AUTH_SECRET,
  E2E_BASE_URL,
  E2E_DATABASE_FILE,
  E2E_DATABASE_URL,
  ownerAudios,
  playlists,
  pointMarker,
  sectionMarker,
  TEST_AUDIO_SOURCE,
  testAudio,
  UPLOADS_DIR,
  users,
} from "./support/fixture";
import { writeSessionStorageState } from "./support/sessions";
import { createPeaks } from "./support/testAudio";

async function writeAudioFiles() {
  await mkdir(UPLOADS_DIR, { recursive: true });
  const baseName = path.parse(testAudio.fileName).name;
  await copyFile(TEST_AUDIO_SOURCE, path.join(UPLOADS_DIR, testAudio.fileName));
  await writeFile(
    path.join(UPLOADS_DIR, `${baseName}.json`),
    JSON.stringify(createPeaks(testAudio.durationSeconds)),
  );
}

function createSchema() {
  execFileSync("pnpm", ["exec", "prisma", "migrate", "deploy"], {
    env: { ...process.env, DATABASE_URL: E2E_DATABASE_URL },
    stdio: "inherit",
  });
}

async function seed(prisma: PrismaClient) {
  const userIds: Record<keyof typeof users, string> = {
    owner: "",
    signOut: "",
    admin: "",
    notAllowed: "",
  };
  // The migrations insert default legal pages; the fixture starts without any.
  await prisma.legalInformation.deleteMany();
  for (const [key, { email, name, isAdmin }] of Object.entries(users)) {
    const user = await prisma.user.create({ data: { email, name, isAdmin } });
    userIds[key as keyof typeof users] = user.id;
  }

  // Every audio points to the same fixture file.
  const audioFile = {
    originalFileName: testAudio.fileName,
    filePath: testAudio.fileName,
    createdById: userIds.owner,
  };
  await prisma.audio.create({
    data: {
      ...audioFile,
      id: testAudio.id,
      name: testAudio.name,
      isPublic: true,
      markers: {
        create: [
          { ...pointMarker, color: "#ef4444" },
          { ...sectionMarker, color: "hsl(160, 84%, 39%)" },
        ],
      },
    },
  });
  for (const audio of Object.values(ownerAudios)) {
    await prisma.audio.create({
      data: {
        ...audioFile,
        ...audio,
        isPublic: audio.id !== ownerAudios.private.id,
      },
    });
  }

  await prisma.playlist.create({
    data: {
      ...playlists.public,
      isPublic: true,
      createdById: userIds.owner,
      audios: { create: [{ audioId: testAudio.id, order: 0 }] },
    },
  });
  await prisma.playlist.create({
    data: { ...playlists.edit, isPublic: false, createdById: userIds.owner },
  });

  return userIds;
}

async function writeStorageStates(
  prisma: PrismaClient,
  userIds: Record<keyof typeof users, string>,
) {
  for (const [key, { storageState }] of Object.entries(users)) {
    await writeSessionStorageState({
      prisma,
      userId: userIds[key as keyof typeof users],
      secret: E2E_AUTH_SECRET,
      baseUrl: E2E_BASE_URL,
      filePath: storageState,
    });
  }
}

await rm(E2E_DATABASE_FILE, { force: true });
await writeAudioFiles();
createSchema();
const prisma = createPrismaClient({ url: E2E_DATABASE_URL });
try {
  const userIds = await seed(prisma);
  await writeStorageStates(prisma, userIds);
} finally {
  await prisma.$disconnect();
}
console.log("e2e environment prepared");

import path from "node:path";

export const E2E_PORT = Number(process.env.E2E_PORT ?? 3100);
export const E2E_BASE_URL = `http://localhost:${E2E_PORT}`;
export const E2E_AUTH_SECRET = "e2e-only-secret-not-for-production-use";

const repoRoot = path.resolve(import.meta.dirname, "../..");
export const E2E_DATABASE_FILE = path.join(repoRoot, "data", "e2e.sqlite");
export const E2E_DATABASE_URL = `file:${E2E_DATABASE_FILE}`;
/** Fixed by the app: audio files are served from `<cwd>/data/uploads`. */
export const UPLOADS_DIR = path.join(repoRoot, "data", "uploads");
export const TEST_AUDIO_SOURCE = path.join(
  repoRoot,
  "e2e",
  "fixtures",
  "test-audio.mp3",
);
const AUTH_STATE_DIR = path.join(repoRoot, "e2e", ".auth");

export const users = {
  owner: {
    email: "e2e-owner@example.com",
    name: "E2E Owner",
    isAdmin: false,
    storageState: path.join(AUTH_STATE_DIR, "owner.json"),
  },
  /** Separate session, so signing it out does not affect other tests. */
  signOut: {
    email: "e2e-signout@example.com",
    name: "E2E Sign Out",
    isAdmin: false,
    storageState: path.join(AUTH_STATE_DIR, "sign-out.json"),
  },
  admin: {
    email: "e2e-admin@example.com",
    name: "E2E Admin",
    isAdmin: true,
    storageState: path.join(AUTH_STATE_DIR, "admin.json"),
  },
  /** Has a session, but is not on `E2E_EMAIL_ALLOWLIST`. */
  notAllowed: {
    email: "outsider@example.org",
    name: "E2E Not Allowed",
    isAdmin: false,
    storageState: path.join(AUTH_STATE_DIR, "not-allowed.json"),
  },
};

/** Matches every seeded user except `users.notAllowed`. */
export const E2E_EMAIL_ALLOWLIST = "e2e-*@example.com";

/** Public audio used by the player specs. */
export const testAudio = {
  id: "e2e-player-audio",
  name: "E2E Player Test Audio",
  fileName: "e2e-player-audio.mp3",
  durationSeconds: 30,
};

/** Further audios of the owner, one per mutating spec. */
export const ownerAudios = {
  private: { id: "e2e-private-audio", name: "E2E Private Audio" },
  rename: { id: "e2e-rename-audio", name: "E2E Rename Audio" },
  markers: { id: "e2e-markers-audio", name: "E2E Markers Audio" },
  playlistCandidate: {
    id: "e2e-playlist-candidate-audio",
    name: "E2E Playlist Candidate",
  },
};

export const playlists = {
  public: { id: "e2e-public-playlist", name: "E2E Public Playlist" },
  /** Private and empty; the playlist spec adds an audio to it. */
  edit: { id: "e2e-edit-playlist", name: "E2E Edit Playlist" },
};

export const pointMarker = {
  id: "e2e-point-marker",
  label: "E2E Point",
  timestamp: 5,
};

export const sectionMarker = {
  id: "e2e-section-marker",
  label: "E2E Section",
  timestamp: 12,
  endTimestamp: 15,
};

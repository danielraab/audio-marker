import { passkeyClient } from "@better-auth/passkey/client";
import {
  inferAdditionalFields,
  magicLinkClient,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { betterAuth } from "~/server/auth";

export const authClient = createAuthClient({
  plugins: [
    inferAdditionalFields<typeof betterAuth>(),
    magicLinkClient(),
    passkeyClient(),
  ],
});

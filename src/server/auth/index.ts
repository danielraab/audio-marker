import { headers } from "next/headers";
import { cache } from "react";

import { auth as betterAuth } from "./config";
import { type Session, toSession } from "./session";

export type { Session, SessionUser } from "./session";

export const auth = cache(async (): Promise<Session | null> => {
  const result = await betterAuth.api.getSession({
    headers: await headers(),
  });
  return result ? toSession(result) : null;
});

export { betterAuth };

import { passkey } from "@better-auth/passkey";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import {
  APIError,
  createAuthMiddleware,
  getSessionFromCtx,
} from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { genericOAuth, magicLink } from "better-auth/plugins";
import { env } from "~/env";
import { db } from "~/server/db";
import {
  AUTHENTIK_PROVIDER_ID,
  isFreshSignInPath,
  pictureFromIdToken,
} from "./hooks";
import { passkeyConfig } from "./passkey/config";
import { getPasskeyRegistrationError } from "./passkey/registrationRules";
import { allowlistedMagicLink, checkSignIn } from "./signInAllowlist";
import { sendMagicLink } from "./verificationEmail";

const PASSKEY_REGISTRATION_PATHS = new Set([
  "/passkey/generate-register-options",
  "/passkey/verify-registration",
]);

async function syncAuthentikAvatar(account: {
  providerId: string;
  userId: string;
  idToken?: string | null;
}) {
  if (account.providerId !== AUTHENTIK_PROVIDER_ID || !account.idToken) {
    return;
  }
  await db.user.update({
    where: { id: account.userId },
    data: { image: pictureFromIdToken(account.idToken) },
  });
}

export const auth = betterAuth({
  appName: "Audio Marker",
  secret: env.AUTH_SECRET,
  baseURL: env.AUTH_URL,
  database: prismaAdapter(db, { provider: "sqlite" }),
  user: {
    additionalFields: {
      isAdmin: { type: "boolean", defaultValue: false, input: false },
      isDisabled: { type: "boolean", defaultValue: false, input: false },
    },
  },
  session: {
    additionalFields: {
      freshAuthAt: { type: "date", required: false, input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (!checkSignIn(user.email, "user-create")) return false;
          // Better Auth sends an empty name for magic link sign-ups; store it as "no name"
          return { data: { ...user, name: user.name || undefined } };
        },
      },
    },
    session: {
      create: {
        before: async (session, ctx) => {
          const user = await db.user.findUnique({
            where: { id: session.userId },
            select: { email: true, isDisabled: true },
          });
          if (!user || user.isDisabled) {
            console.log(
              `❌ Disabled user ${user?.email ?? session.userId} attempted to sign in.`,
            );
            return false;
          }
          if (!checkSignIn(user.email, "session")) return false;
          return {
            data: {
              freshAuthAt: isFreshSignInPath(ctx?.path) ? new Date() : null,
            },
          };
        },
      },
    },
    account: {
      create: { after: syncAuthentikAvatar },
      update: {
        after: async (account) => {
          if (account.providerId) await syncAuthentikAvatar(account);
        },
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (!PASSKEY_REGISTRATION_PATHS.has(ctx.path)) return;
      const session = await getSessionFromCtx(ctx);
      if (!session) return;
      const freshAuthAt =
        (session.session as { freshAuthAt?: Date | null }).freshAuthAt ?? null;
      const passkeyCount = await db.passkey.count({
        where: { userId: session.user.id },
      });
      const name: unknown = ctx.body?.name ?? ctx.query?.name;
      const error = getPasskeyRegistrationError({
        freshAuthAt,
        passkeyCount,
        name: typeof name === "string" ? name : undefined,
      });
      if (error) throw new APIError("FORBIDDEN", { message: error });
    }),
  },
  plugins: [
    ...(env.EMAIL_SERVER_HOST
      ? [
          magicLink({
            sendMagicLink: allowlistedMagicLink(sendMagicLink),
            disableSignUp: !env.MAIL_REGISTRATION_ENABLED,
          }),
        ]
      : []),
    ...(env.AUTH_AUTHENTIK_ID &&
    env.AUTH_AUTHENTIK_SECRET &&
    env.AUTH_AUTHENTIK_ISSUER
      ? [
          genericOAuth({
            config: [
              {
                providerId: AUTHENTIK_PROVIDER_ID,
                clientId: env.AUTH_AUTHENTIK_ID,
                clientSecret: env.AUTH_AUTHENTIK_SECRET,
                discoveryUrl: new URL(
                  ".well-known/openid-configuration",
                  `${env.AUTH_AUTHENTIK_ISSUER.replace(/\/$/, "")}/`,
                ).toString(),
                scopes: ["openid", "email", "profile"],
              },
            ],
          }),
        ]
      : []),
    ...(passkeyConfig.enabled
      ? [
          passkey({
            rpID: passkeyConfig.relyingParty.id,
            rpName: passkeyConfig.relyingParty.name,
            origin: passkeyConfig.relyingParty.origin,
            authenticatorSelection: {
              residentKey: "required",
              userVerification: "required",
            },
            authentication: {
              afterVerification: async ({ verification }) => {
                await db.passkey.updateMany({
                  where: {
                    credentialID: verification.authenticationInfo.credentialID,
                  },
                  data: { lastUsedAt: new Date() },
                });
              },
            },
          }),
        ]
      : []),
    nextCookies(),
  ],
});

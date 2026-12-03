import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { PASSKEY_LABEL_MAX_LENGTH } from "~/lib/passkey";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";
import {
  MAX_PASSKEYS_PER_USER,
  passkeyConfig,
} from "~/server/auth/passkey/config";
import { resolveAuthenticatorVendor } from "~/server/auth/passkey/vendors";

const labelSchema = z
  .string()
  .trim()
  .max(PASSKEY_LABEL_MAX_LENGTH)
  .transform((label) => label || null);

const passkeyProcedure = protectedProcedure.use(({ next }) => {
  if (!passkeyConfig.enabled) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Passkeys are disabled",
    });
  }
  return next();
});

function assertFound(count: number) {
  if (count === 0) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Passkey not found" });
  }
}

/** Registration and sign-in run through the Better Auth passkey plugin. */
export const passkeyRouter = createTRPCRouter({
  list: passkeyProcedure.query(async ({ ctx }) => {
    const passkeys = await ctx.db.passkey.findMany({
      where: { userId: ctx.session.user.id },
      select: {
        id: true,
        name: true,
        aaguid: true,
        createdAt: true,
        lastUsedAt: true,
      },
      orderBy: { createdAt: "asc" },
    });

    return {
      maxPasskeys: MAX_PASSKEYS_PER_USER,
      addableUntil: ctx.session.passkeyAddableUntil,
      passkeys: passkeys.map(({ name, aaguid, ...rest }) => ({
        ...rest,
        label: name,
        vendor: resolveAuthenticatorVendor(aaguid),
      })),
    };
  }),

  rename: passkeyProcedure
    .input(z.object({ id: z.string(), label: labelSchema }))
    .mutation(async ({ ctx, input }) => {
      const { count } = await ctx.db.passkey.updateMany({
        where: { userId: ctx.session.user.id, id: input.id },
        data: { name: input.label },
      });
      assertFound(count);
      return { success: true };
    }),

  delete: passkeyProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const { count } = await ctx.db.passkey.deleteMany({
        where: { userId: ctx.session.user.id, id: input.id },
      });
      assertFound(count);
      return { success: true };
    }),
});

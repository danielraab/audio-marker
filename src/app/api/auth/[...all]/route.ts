import { toNextJsHandler } from "better-auth/next-js";
import { betterAuth } from "~/server/auth";

export const { GET, POST } = toNextJsHandler(betterAuth);

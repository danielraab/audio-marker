import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import SignInPage from "~/app/_components/signin/SignInPage";
import { env } from "~/env";
import { auth } from "~/server/auth";
import { passkeyConfig } from "~/server/auth/passkey/config";
import { getSignInProviders } from "~/server/auth/signInProviders";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("SignInPage");
  return { title: t("title") };
}

interface SignInProps {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}

export default async function SignIn({ searchParams }: SignInProps) {
  const { callbackUrl = "/", error } = await searchParams;
  const session = await auth();

  if (session?.user && !error) {
    redirect("/");
  }

  return (
    <SignInPage
      providers={getSignInProviders({
        authentikId: env.AUTH_AUTHENTIK_ID,
        authentikLabel: env.AUTH_AUTHENTIK_LABEL,
        emailServerHost: env.EMAIL_SERVER_HOST,
        passkeyEnabled: passkeyConfig.enabled,
      })}
      callbackUrl={callbackUrl}
      error={error}
    />
  );
}

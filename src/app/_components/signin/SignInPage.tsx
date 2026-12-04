"use client";

import { Card } from "@heroui/react";
import { TextInputField } from "~/app/_components/ui/TextInputField";
import { PendingButton } from "~/app/_components/ui/PendingButton";
import { KeyRound, LogIn, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { type FormEvent, useEffect, useState } from "react";
import { authClient } from "~/lib/authClient";
import { getPasskeyErrorKey, getSignInErrorKey } from "~/lib/signInError";
import type { SignInProviders } from "~/server/auth/signInProviders";

const SIGN_IN_ERROR_URL = "/signin";
const VERIFY_REQUEST_URL = "/signin/verify-request";

interface SignInPageProps {
  providers: SignInProviders;
  callbackUrl: string;
  error?: string;
}

export default function SignInPage({
  providers,
  callbackUrl,
  error,
}: SignInPageProps) {
  const t = useTranslations("SignInPage");
  const [errorMessage, setErrorMessage] = useState(
    error ? t(`errors.${getSignInErrorKey(error)}`) : null,
  );

  return (
    <div className="container mx-auto max-w-md py-8">
      <Card>
        <Card.Content className="gap-6 p-6">
          <div>
            <h1 className="text-2xl font-bold">{t("title")}</h1>
            <p className="mt-1 text-muted">{t("description")}</p>
          </div>

          {errorMessage && (
            <p role="alert" className="text-sm text-danger">
              {errorMessage}
            </p>
          )}

          {providers.oauth && (
            <OAuthSignInButton
              providerId={providers.oauth.id}
              providerName={providers.oauth.name}
              callbackUrl={callbackUrl}
            />
          )}

          {providers.email && <EmailSignInForm callbackUrl={callbackUrl} />}

          {providers.passkey && (
            <PasskeySignInButton
              callbackUrl={callbackUrl}
              onError={setErrorMessage}
            />
          )}
        </Card.Content>
      </Card>
    </div>
  );
}

interface CallbackProps {
  callbackUrl: string;
}

function OAuthSignInButton({
  providerId,
  providerName,
  callbackUrl,
}: CallbackProps & { providerId: string; providerName: string }) {
  const t = useTranslations("SignInPage");
  const [isRedirecting, setIsRedirecting] = useState(false);

  const handlePress = async () => {
    setIsRedirecting(true);
    const { error } = await authClient.signIn.social({
      provider: providerId,
      callbackURL: callbackUrl,
      errorCallbackURL: SIGN_IN_ERROR_URL,
    });
    if (error) setIsRedirecting(false);
  };

  return (
    <PendingButton isPending={isRedirecting} onPress={handlePress}>
      <LogIn className="h-4 w-4" />
      {t("signInWith", { provider: providerName })}
    </PendingButton>
  );
}

function EmailSignInForm({ callbackUrl }: CallbackProps) {
  const t = useTranslations("SignInPage");
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    const { error } = await authClient.signIn.magicLink({
      email,
      callbackURL: callbackUrl,
      errorCallbackURL: SIGN_IN_ERROR_URL,
    });
    if (error) {
      setIsSubmitting(false);
      router.push(
        `${SIGN_IN_ERROR_URL}?error=${encodeURIComponent(error.code ?? "")}`,
      );
      return;
    }
    router.push(VERIFY_REQUEST_URL);
  };

  return (
    <form className="flex flex-col gap-2" onSubmit={handleSubmit}>
      <TextInputField
        type="email"
        name="email"
        label={t("email.label")}
        placeholder={t("email.placeholder")}
        autoComplete="email"
        value={email}
        onChange={setEmail}
        isRequired
      />
      <PendingButton type="submit" variant="tertiary" isPending={isSubmitting}>
        <Mail className="h-4 w-4" />
        {t("email.submit")}
      </PendingButton>
    </form>
  );
}

function PasskeySignInButton({
  callbackUrl,
  onError,
}: CallbackProps & { onError: (message: string | null) => void }) {
  const t = useTranslations("SignInPage");
  const router = useRouter();
  const [isSupported, setIsSupported] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(
    () => setIsSupported(typeof window.PublicKeyCredential === "function"),
    [],
  );

  if (!isSupported) return null;

  const handlePress = async () => {
    onError(null);
    setIsSigningIn(true);
    const { error } = await authClient.signIn.passkey();
    if (error) {
      setIsSigningIn(false);
      onError(
        t(
          `errors.${getPasskeyErrorKey("code" in error ? error.code : undefined)}`,
        ),
      );
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  };

  return (
    <PendingButton
      variant="outline"
      isPending={isSigningIn}
      onPress={handlePress}
    >
      <KeyRound className="h-4 w-4" />
      {t("passkey")}
    </PendingButton>
  );
}

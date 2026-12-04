"use client";

import { Card, Spinner } from "@heroui/react";
import { TextInputField } from "~/app/_components/ui/TextInputField";
import { PendingButton } from "~/app/_components/ui/PendingButton";
import { Info, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { authClient } from "~/lib/authClient";
import { PASSKEY_LABEL_MAX_LENGTH } from "~/lib/passkey";
import { api } from "~/trpc/react";
import PasskeyListItem from "./PasskeyListItem";

function useIsBefore(isoDate: string | null): boolean {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!isoDate) return;
    const remainingMs = new Date(isoDate).getTime() - Date.now();
    if (remainingMs <= 0) return;
    const timeout = setTimeout(() => setNow(Date.now()), remainingMs);
    return () => clearTimeout(timeout);
  }, [isoDate]);

  return isoDate !== null && now < new Date(isoDate).getTime();
}

export default function PasskeySection() {
  const t = useTranslations("PasskeySection");
  const utils = api.useUtils();
  const [label, setLabel] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data, isLoading } = api.passkey.list.useQuery();

  const isWindowOpen = useIsBefore(data?.addableUntil ?? null);
  const isLimitReached = !!data && data.passkeys.length >= data.maxPasskeys;

  const getRegistrationErrorMessage = (registrationError: {
    code?: string;
    message?: string;
  }) => {
    switch (registrationError.code) {
      case "ERROR_CEREMONY_ABORTED":
      case "ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY":
        return t("errors.cancelled");
      case "ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED":
        return t("errors.alreadyRegistered");
      default:
        return registrationError.message || t("errors.generic");
    }
  };

  const handleAddPasskey = async () => {
    setError(null);
    setIsRegistering(true);
    const result = await authClient.passkey.addPasskey({
      name: label.trim() || undefined,
    });
    setIsRegistering(false);
    if (result?.error) {
      setError(getRegistrationErrorMessage(result.error));
      return;
    }
    setLabel("");
    await utils.passkey.list.invalidate();
  };

  return (
    <section>
      <h2 className="mb-1 text-2xl font-bold">{t("title")}</h2>
      <p className="mb-4 text-muted">{t("description")}</p>

      <Card className="mb-4">
        <Card.Content className="gap-3">
          <div className="flex flex-wrap items-end gap-2">
            <TextInputField
              className="min-w-50 flex-1"
              fullWidth={false}
              label={t("add.labelField")}
              placeholder={t("add.labelPlaceholder")}
              value={label}
              onChange={setLabel}
              maxLength={PASSKEY_LABEL_MAX_LENGTH}
              isDisabled={!isWindowOpen || isLimitReached}
            />
            <PendingButton
              isPending={isRegistering}
              isDisabled={!isWindowOpen || isLimitReached}
              onPress={() => void handleAddPasskey()}
            >
              {!isRegistering && <Plus className="h-4 w-4" />}
              {t("add.button")}
            </PendingButton>
          </div>
          {isLimitReached ? (
            <InfoText>
              {t("info.limitReached", { max: data.maxPasskeys })}
            </InfoText>
          ) : isWindowOpen && data?.addableUntil ? (
            <InfoText>
              {t("info.windowOpen", {
                time: new Date(data.addableUntil).toLocaleTimeString(
                  undefined,
                  {
                    hour: "2-digit",
                    minute: "2-digit",
                  },
                ),
              })}
            </InfoText>
          ) : (
            <InfoText>{t("info.windowClosed")}</InfoText>
          )}
          {error && (
            <div className="rounded-lg bg-danger-soft p-3 text-sm text-danger">
              {error}
            </div>
          )}
        </Card.Content>
      </Card>

      {isLoading ? (
        <div className="flex justify-center py-4">
          <Spinner />
        </div>
      ) : data && data.passkeys.length > 0 ? (
        <div className="space-y-2">
          <p className="text-sm text-muted">
            {t("count", { count: data.passkeys.length, max: data.maxPasskeys })}
          </p>
          {data.passkeys.map((passkey) => (
            <PasskeyListItem key={passkey.id} passkey={passkey} />
          ))}
        </div>
      ) : (
        <Card>
          <Card.Content>
            <p className="text-muted">{t("empty")}</p>
          </Card.Content>
        </Card>
      )}
    </section>
  );
}

function InfoText({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2 text-sm text-muted">
      <Info className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

"use client";

import { useState } from "react";
import { Card, Chip, Spinner } from "@heroui/react";
import { TextInputField } from "~/app/_components/ui/TextInputField";
import { PendingButton } from "~/app/_components/ui/PendingButton";
import { api } from "~/trpc/react";
import { useTranslations } from "next-intl";

export default function SystemSettingsSection() {
  const t = useTranslations("GeneralSettings");
  const utils = api.useUtils();

  const { data: settings, isLoading: isRegStatusLoading } =
    api.admin.systemSettings.getEmailAuthSettings.useQuery();
  const { data: headData, isLoading: isHeadLoading } =
    api.admin.systemSettings.getHeadInjection.useQuery();

  const [headValue, setHeadValue] = useState<string | null>(null);

  const setHeadMutation = api.admin.systemSettings.setHeadInjection.useMutation(
    {
      onSuccess: () => {
        void utils.admin.systemSettings.getHeadInjection.invalidate();
      },
    },
  );

  if (isRegStatusLoading || isHeadLoading) {
    return (
      <Card>
        <Card.Content>
          <div className="flex min-h-[400px] flex-col items-center justify-center gap-2">
            <Spinner size="lg" />
            <span className="text-sm text-muted">{t("loading")}</span>
          </div>
        </Card.Content>
      </Card>
    );
  }

  const registrationEnabled = settings?.registrationEnabled ?? true;
  const emailAllowlist = settings?.emailAllowlist ?? ["*"];
  const allowsEveryone = emailAllowlist.includes("*");
  const currentHead = headValue ?? headData?.value ?? "";

  const handleSaveHead = () => {
    setHeadMutation.mutate({ value: currentHead });
  };

  return (
    <div className="space-y-6">
      <Card>
        <Card.Header>
          <h3 className="text-lg font-semibold">{t("authSettings.title")}</h3>
        </Card.Header>
        <Card.Content>
          <div className="flex flex-wrap gap-2 items-center justify-between">
            <div className="flex-1">
              <h4 className="text-sm font-medium">
                {t("authSettings.emailRegistration.title")}
              </h4>
              <p className="text-sm text-muted">
                {t("authSettings.emailRegistration.description", {
                  status: registrationEnabled
                    ? t("authSettings.status.enabled")
                    : t("authSettings.status.disabled"),
                })}
              </p>
              <p className="text-xs text-muted mt-2">
                {t("authSettings.emailRegistration.note")}
              </p>
            </div>
            <Chip
              color={registrationEnabled ? "success" : "default"}
              variant="soft"
            >
              {registrationEnabled
                ? t("authSettings.status.enabled")
                : t("authSettings.status.disabled")}
            </Chip>
          </div>

          <div className="mt-4 flex flex-wrap items-start justify-between gap-2 border-t border-separator pt-4">
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-medium">
                {t("authSettings.emailAllowlist.title")}
              </h4>
              <p className="text-sm text-muted">
                {allowsEveryone
                  ? t("authSettings.emailAllowlist.descriptionAll")
                  : t("authSettings.emailAllowlist.descriptionRestricted")}
              </p>
              {!allowsEveryone && (
                <ul
                  className="mt-2 flex flex-wrap gap-1.5"
                  aria-label={t("authSettings.emailAllowlist.title")}
                >
                  {emailAllowlist.map((entry) => (
                    <li key={entry}>
                      <Chip size="sm" variant="soft">
                        <span className="font-mono">{entry}</span>
                      </Chip>
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-xs text-muted mt-2">
                {t("authSettings.emailAllowlist.note")}
              </p>
            </div>
            <Chip color={allowsEveryone ? "default" : "accent"} variant="soft">
              {allowsEveryone
                ? t("authSettings.emailAllowlist.status.all")
                : t("authSettings.emailAllowlist.status.restricted")}
            </Chip>
          </div>
        </Card.Content>
      </Card>

      <Card>
        <Card.Header>
          <h3 className="text-lg font-semibold">{t("headInjection.title")}</h3>
        </Card.Header>
        <Card.Content className="gap-4">
          <p className="text-sm text-muted">{t("headInjection.description")}</p>
          <TextInputField
            label={t("headInjection.label")}
            placeholder={t("headInjection.placeholder")}
            value={currentHead}
            onChange={setHeadValue}
            multiline
            rows={6}
            inputClassName="font-mono text-sm"
          />
          <div className="flex justify-end">
            <PendingButton
              onPress={handleSaveHead}
              isPending={setHeadMutation.isPending}
            >
              {t("headInjection.save")}
            </PendingButton>
          </div>
          {setHeadMutation.isSuccess && (
            <p className="text-sm text-success">
              {t("headInjection.saveSuccess")}
            </p>
          )}
          {setHeadMutation.isError && (
            <p className="text-sm text-danger">
              {t("headInjection.saveError")}
            </p>
          )}
        </Card.Content>
      </Card>
    </div>
  );
}

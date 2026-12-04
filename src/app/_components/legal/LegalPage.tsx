"use client";

import { api } from "~/trpc/react";
import { Tabs, Card } from "@heroui/react";
import { useTranslations } from "next-intl";

export default function LegalPage() {
  const t = useTranslations("LegalPage");
  const {
    data: legalInfos,
    isLoading,
    error,
  } = api.admin.legalInformation.getAllEnabledLegalInfo.useQuery();

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-default rounded w-1/3"></div>
          <div className="h-4 bg-default rounded w-full"></div>
          <div className="h-4 bg-default rounded w-5/6"></div>
        </div>
      </div>
    );
  }

  if ((error ?? !legalInfos) || legalInfos.length === 0) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <Card>
          <Card.Content className="text-center py-12">
            <h1 className="text-2xl font-bold mb-4">{t("title")}</h1>
            <p className="text-muted">{t("empty")}</p>
          </Card.Content>
        </Card>
      </div>
    );
  }

  // If only one legal page, show it directly without tabs
  if (legalInfos.length === 1) {
    const info = legalInfos[0];
    if (!info) return null;

    return (
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <div className="prose prose-slate dark:prose-invert max-w-none">
          <h1>{info.label}</h1>
          <p className="text-sm text-muted">
            {t("lastUpdated", {
              date: new Date(info.updatedAt).toLocaleDateString(),
            })}
          </p>
          <div dangerouslySetInnerHTML={{ __html: info.content }} />
        </div>
      </div>
    );
  }

  // Multiple pages: show with tabs
  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">{t("title")}</h1>
      <Tabs variant="secondary" className="w-full">
        <Tabs.ListContainer>
          <Tabs.List aria-label={t("tabsAriaLabel")}>
            {legalInfos.map((info) => (
              <Tabs.Tab key={info.id} id={info.id}>
                {info.label}
                <Tabs.Indicator />
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </Tabs.ListContainer>
        {legalInfos.map((info) => (
          <Tabs.Panel key={info.id} id={info.id} className="py-6">
            <div className="prose prose-slate dark:prose-invert max-w-none">
              <p className="text-sm text-muted mb-6">
                {t("lastUpdated", {
                  date: new Date(info.updatedAt).toLocaleDateString(),
                })}
              </p>
              <div dangerouslySetInnerHTML={{ __html: info.content }} />
            </div>
          </Tabs.Panel>
        ))}
      </Tabs>
    </div>
  );
}

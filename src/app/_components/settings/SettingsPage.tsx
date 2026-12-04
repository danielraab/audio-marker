"use client";

import { Tabs } from "@heroui/react";
import UserListSection from "./UserListSection";
import SystemSettingsSection from "./SystemSettingsSection";
import SoftDeletedSection from "./SoftDeletedSection";
import LegalInformationSection from "./LegalInformationSection";
import StatisticsSection from "./StatisticsSection";
import { useTranslations } from "next-intl";

export default function SettingsPage() {
  const t = useTranslations("SettingsPage");
  return (
    <div className="container mx-auto max-w-7xl py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">{t("title")}</h1>
        <p className="mt-2 text-muted">{t("description")}</p>
      </div>

      <Tabs id="settings-tabs" variant="secondary" className="w-full">
        <Tabs.ListContainer>
          <Tabs.List aria-label={t("tabs.ariaLabel")}>
            <Tabs.Tab id="statistics">
              {t("tabs.statistics")}
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="users">
              {t("tabs.users")}
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="softDeleted">
              {t("tabs.softDeleted")}
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="legal">
              {t("tabs.legal")}
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="system">
              {t("tabs.system")}
              <Tabs.Indicator />
            </Tabs.Tab>
          </Tabs.List>
        </Tabs.ListContainer>
        <Tabs.Panel id="statistics" className="py-4">
          <StatisticsSection />
        </Tabs.Panel>
        <Tabs.Panel id="users" className="py-4">
          <UserListSection />
        </Tabs.Panel>
        <Tabs.Panel id="softDeleted" className="py-4">
          <SoftDeletedSection />
        </Tabs.Panel>
        <Tabs.Panel id="legal" className="py-4">
          <LegalInformationSection />
        </Tabs.Panel>
        <Tabs.Panel id="system" className="py-4">
          <SystemSettingsSection />
        </Tabs.Panel>
      </Tabs>
    </div>
  );
}

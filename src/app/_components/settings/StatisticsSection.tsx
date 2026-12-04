"use client";

import { api } from "~/trpc/react";
import { Card, Spinner } from "@heroui/react";
import { useTranslations } from "next-intl";
import OverviewStatsCards from "./statistics/OverviewStatsCards";
import TopAudiosCard from "./statistics/TopAudiosCard";
import ListenTrendsCard from "./statistics/ListenTrendsCard";
import InactiveAudiosCard from "./statistics/InactiveAudiosCard";

export default function StatisticsSection() {
  const t = useTranslations("AdminStatistics");

  const {
    data: stats,
    isLoading: statsLoading,
    refetch: refetchStats,
  } = api.admin.statistics.getOverallStatistics.useQuery();

  if (statsLoading) {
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

  if (!stats) {
    return (
      <Card>
        <Card.Content>
          <p className="text-danger">{t("error")}</p>
        </Card.Content>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <OverviewStatsCards stats={stats} />
      <TopAudiosCard topAudios={stats.topAudios} />
      <ListenTrendsCard />
      <InactiveAudiosCard onDelete={() => void refetchStats()} />
    </div>
  );
}

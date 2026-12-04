"use client";

import { Card } from "@heroui/react";
import { SelectField } from "~/app/_components/ui/SelectField";
import { api } from "~/trpc/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import Link from "next/link";
import {
  Play,
  Edit,
  BarChart3,
  TrendingUp,
  Calendar,
  Music,
  Headphones,
} from "lucide-react";
import { ListenChart } from "../../audio/statistics/ListenChart";
import { AudioListenMultiChart } from "./AudioListenMultiChart";

interface PlaylistStatisticsViewProps {
  playlistId: string;
}

const periodOptions = [
  { value: 7, labelKey: "last7Days" },
  { value: 14, labelKey: "last14Days" },
  { value: 30, labelKey: "last30Days" },
  { value: 90, labelKey: "last90Days" },
  { value: 365, labelKey: "lastYear" },
];

export function PlaylistStatisticsView({
  playlistId,
}: PlaylistStatisticsViewProps) {
  const [days, setDays] = useState(30);
  const t = useTranslations("PlaylistStatistics");

  const [statistics] = api.playlist.getListenStatistics.useSuspenseQuery({
    id: playlistId,
    days,
  });

  // Calculate some derived stats
  const avgListensPerDay =
    statistics.periodListens > 0
      ? (statistics.periodListens / days).toFixed(1)
      : "0";

  const maxListensInDay = Math.max(
    ...statistics.dailyStats.map((d) => d.listens),
  );
  const peakDay = statistics.dailyStats.find(
    (d) => d.listens === maxListensInDay && maxListensInDay > 0,
  );

  // Derived audio stats
  const totalAudioListens = statistics.audioStats.reduce(
    (sum, a) => sum + a.totalListens,
    0,
  );
  const totalAudioPeriodListens = statistics.audioStats.reduce(
    (sum, a) => sum + a.periodListens,
    0,
  );
  const mostListenedAudio = statistics.audioStats.reduce<
    (typeof statistics.audioStats)[number] | null
  >((max, a) => (!max || a.totalListens > max.totalListens ? a : max), null);

  return (
    <div className="w-full max-w-4xl px-4 flex flex-col gap-6">
      {/* Header with navigation */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            {t("title", { name: statistics.playlistName })}
          </h1>
          <p className="text-muted text-sm">{t("subtitle")}</p>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/playlists/${playlistId}/listen`}
            className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-success bg-success/10 hover:bg-success/20 rounded-lg transition-colors"
          >
            <Play size={16} />
            {t("actions.listen")}
          </Link>
          <Link
            href={`/playlists/${playlistId}/edit`}
            className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-accent bg-accent/10 hover:bg-accent/20 rounded-lg transition-colors"
          >
            <Edit size={16} />
            {t("actions.edit")}
          </Link>
        </div>
      </div>

      {/* Period Selector */}
      <div className="flex justify-end">
        <SelectField
          label={t("periodSelector.label")}
          options={periodOptions.map((option) => ({
            id: option.value.toString(),
            label: t(`periodSelector.${option.labelKey}`),
          }))}
          value={days.toString()}
          onChange={(value) => setDays(Number(value))}
          className="max-w-xs"
        />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <Card.Content className="flex flex-row items-center gap-4">
            <div className="p-3 rounded-lg bg-accent/10">
              <BarChart3 className="text-accent" size={24} />
            </div>
            <div>
              <p className="text-sm text-muted">{t("stats.totalListens")}</p>
              <p className="text-2xl font-bold">{statistics.totalListens}</p>
            </div>
          </Card.Content>
        </Card>

        <Card>
          <Card.Content className="flex flex-row items-center gap-4">
            <div className="p-3 rounded-lg bg-success/10">
              <TrendingUp className="text-success" size={24} />
            </div>
            <div>
              <p className="text-sm text-muted">
                {t("stats.periodListens", { days })}
              </p>
              <p className="text-2xl font-bold">{statistics.periodListens}</p>
            </div>
          </Card.Content>
        </Card>

        <Card>
          <Card.Content className="flex flex-row items-center gap-4">
            <div className="p-3 rounded-lg bg-warning/10">
              <Calendar className="text-warning" size={24} />
            </div>
            <div>
              <p className="text-sm text-muted">{t("stats.avgPerDay")}</p>
              <p className="text-2xl font-bold">{avgListensPerDay}</p>
            </div>
          </Card.Content>
        </Card>
      </div>

      {/* Audio Stats Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <Card.Content className="flex flex-row items-center gap-4">
            <div className="p-3 rounded-lg bg-accent/10">
              <Music className="text-accent" size={24} />
            </div>
            <div>
              <p className="text-sm text-muted">
                {t("audioStats.totalAudios")}
              </p>
              <p className="text-2xl font-bold">
                {statistics.audioStats.length}
              </p>
            </div>
          </Card.Content>
        </Card>

        <Card>
          <Card.Content className="flex flex-row items-center gap-4">
            <div className="p-3 rounded-lg bg-accent/10">
              <Headphones className="text-accent" size={24} />
            </div>
            <div>
              <p className="text-sm text-muted">
                {t("audioStats.totalAudioListens")}
              </p>
              <p className="text-2xl font-bold">{totalAudioListens}</p>
            </div>
          </Card.Content>
        </Card>

        <Card>
          <Card.Content className="flex flex-row items-center gap-4">
            <div className="p-3 rounded-lg bg-success/10">
              <TrendingUp className="text-success" size={24} />
            </div>
            <div>
              <p className="text-sm text-muted">
                {t("audioStats.periodAudioListens", { days })}
              </p>
              <p className="text-2xl font-bold">{totalAudioPeriodListens}</p>
            </div>
          </Card.Content>
        </Card>
      </div>

      {/* Most Listened Audio */}
      {mostListenedAudio && mostListenedAudio.totalListens > 0 && (
        <Card>
          <Card.Content>
            <p className="text-sm text-muted">
              {t("audioStats.mostListened", {
                name: mostListenedAudio.audioName,
                count: mostListenedAudio.totalListens,
              })}
            </p>
          </Card.Content>
        </Card>
      )}

      {/* Chart */}
      <Card>
        <Card.Header className="flex flex-col items-start">
          <h2 className="text-lg font-semibold">{t("chart.title")}</h2>
          <p className="text-sm text-muted">{t("chart.subtitle", { days })}</p>
        </Card.Header>
        <Card.Content>
          {statistics.periodListens === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <BarChart3 className="text-muted mb-4" size={48} />
              <p className="text-muted">{t("chart.noData")}</p>
            </div>
          ) : (
            <ListenChart
              data={statistics.dailyStats}
              translationNamespace="PlaylistStatistics"
            />
          )}
        </Card.Content>
      </Card>

      {/* Peak day info */}
      {peakDay && (
        <Card>
          <Card.Content>
            <p className="text-sm text-muted">
              {t("peakDay", {
                date: new Date(peakDay.date).toLocaleDateString(),
                count: peakDay.listens,
              })}
            </p>
          </Card.Content>
        </Card>
      )}

      {/* Combined Audio Listens Chart */}
      {statistics.audioStats.length > 0 && (
        <Card>
          <Card.Header className="flex flex-col items-start">
            <h2 className="text-lg font-semibold">
              {t("audioStats.chartTitle")}
            </h2>
            <p className="text-sm text-muted">
              {t("audioStats.chartSubtitle", { days })}
            </p>
          </Card.Header>
          <Card.Content>
            {totalAudioPeriodListens === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Music className="text-muted mb-4" size={48} />
                <p className="text-muted">{t("chart.noData")}</p>
              </div>
            ) : (
              <AudioListenMultiChart audioStats={statistics.audioStats} />
            )}
          </Card.Content>
        </Card>
      )}

      {/* Per-Audio Statistics Breakdown */}
      {statistics.audioStats.length > 0 && (
        <Card>
          <Card.Header className="flex flex-col items-start">
            <h2 className="text-lg font-semibold">
              {t("audioStats.breakdownTitle")}
            </h2>
            <p className="text-sm text-muted">
              {t("audioStats.breakdownSubtitle")}
            </p>
          </Card.Header>
          <Card.Content className="flex flex-col gap-4">
            {statistics.audioStats.map((audio) => (
              <Card key={audio.audioId} variant="secondary">
                <Card.Content className="flex flex-col gap-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <Link
                      href={`/audios/${audio.audioId}/statistics`}
                      className="text-md font-semibold text-accent hover:underline"
                    >
                      {audio.audioName}
                    </Link>
                    <div className="flex gap-4 text-sm text-muted">
                      <span>
                        {t("audioStats.total")}:{" "}
                        <strong>{audio.totalListens}</strong>
                      </span>
                      <span>
                        {t("audioStats.period", { days })}:{" "}
                        <strong>{audio.periodListens}</strong>
                      </span>
                      <span>
                        {t("audioStats.avg")}:{" "}
                        <strong>{audio.avgPerDay}</strong>
                      </span>
                    </div>
                  </div>
                  {audio.peakDay && (
                    <p className="text-xs text-muted">
                      {t("audioStats.audioPeakDay", {
                        date: new Date(audio.peakDay.date).toLocaleDateString(),
                        count: audio.peakDay.listens,
                      })}
                    </p>
                  )}
                </Card.Content>
              </Card>
            ))}
          </Card.Content>
        </Card>
      )}

      {/* Playlist created date */}
      <p className="text-xs text-muted text-center">
        {t("createdAt", {
          date: new Date(statistics.playlistCreatedAt).toLocaleDateString(),
        })}
      </p>
    </div>
  );
}

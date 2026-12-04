"use client";

import { useState } from "react";
import { api } from "~/trpc/react";
import { Card, Spinner } from "@heroui/react";
import { SelectField } from "~/app/_components/ui/SelectField";
import { BarChart3 } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// Second categorical hue after the accent; validated for light and dark surfaces.
const PLAYLIST_LINE_COLOR = "#e76624";

const TREND_RANGE_OPTIONS = [
  { value: "7", label: "7 days" },
  { value: "14", label: "14 days" },
  { value: "30", label: "30 days" },
  { value: "60", label: "60 days" },
  { value: "90", label: "90 days" },
];

export default function ListenTrendsCard() {
  const t = useTranslations("AdminStatistics");
  const [trendDays, setTrendDays] = useState(30);
  const [hiddenLines, setHiddenLines] = useState<Set<string>>(new Set());

  const { data: trendsData, isLoading: trendsLoading } =
    api.admin.statistics.getListenTrends.useQuery({ days: trendDays });

  const toggleLine = (dataKey: string) => {
    setHiddenLines((prev) => {
      const next = new Set(prev);
      if (next.has(dataKey)) {
        next.delete(dataKey);
      } else {
        next.add(dataKey);
      }
      return next;
    });
  };

  return (
    <Card>
      <Card.Header className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 size={20} />
          <div>
            <h3 className="text-lg font-semibold">{t("listenTrends.title")}</h3>
            <p className="text-xs text-muted">{t("listenTrends.subtitle")}</p>
          </div>
        </div>
        <SelectField
          aria-label={t("listenTrends.timeRange")}
          options={TREND_RANGE_OPTIONS.map((option) => ({
            id: option.value,
            label: option.label,
          }))}
          value={String(trendDays)}
          onChange={(value) => setTrendDays(Number(value))}
          className="w-40"
        />
      </Card.Header>
      <Card.Content>
        {trendsLoading ? (
          <div className="flex items-center justify-center py-8">
            <Spinner size="sm" />
          </div>
        ) : trendsData?.some(
            (d) => d.audioListens > 0 || d.playlistListens > 0,
          ) ? (
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={trendsData}
                margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value: string) => {
                    const d = new Date(`${value}T00:00:00`);
                    return d.toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    });
                  }}
                  interval={Math.max(
                    0,
                    Math.floor((trendsData?.length ?? 0) / 8) - 1,
                  )}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip
                  labelFormatter={(value) => {
                    const d = new Date(`${String(value)}T00:00:00`);
                    return d.toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    });
                  }}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid var(--border)",
                    backgroundColor: "var(--surface)",
                  }}
                />
                <Legend
                  onClick={(e) => {
                    if (typeof e.dataKey === "string") toggleLine(e.dataKey);
                  }}
                  formatter={(value, entry) => (
                    <span
                      style={{
                        color: hiddenLines.has(entry.dataKey as string)
                          ? "var(--muted)"
                          : undefined,
                        cursor: "pointer",
                      }}
                    >
                      {value}
                    </span>
                  )}
                />
                <Line
                  type="monotone"
                  dataKey="audioListens"
                  name={t("listenTrends.audioListens")}
                  stroke="var(--accent)"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                  hide={hiddenLines.has("audioListens")}
                />
                <Line
                  type="monotone"
                  dataKey="playlistListens"
                  name={t("listenTrends.playlistListens")}
                  stroke={PLAYLIST_LINE_COLOR}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                  hide={hiddenLines.has("playlistListens")}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <BarChart3 className="mb-2 text-muted" size={32} />
            <p className="text-muted">{t("listenTrends.noData")}</p>
          </div>
        )}
      </Card.Content>
    </Card>
  );
}

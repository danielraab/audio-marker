"use client";

import Link from "next/link";
import { buttonVariants, Card, Chip } from "@heroui/react";
import { Play } from "lucide-react";
import { formatTimeAgo } from "~/lib/time";
import type { PlaylistAudio } from "~/types/Playlist";
import { useTranslations } from "next-intl";

interface ListenPlaylistAudioItemProps {
  playlistAudio: PlaylistAudio;
  playlistId: string;
}

export function ListenPlaylistAudioItem({
  playlistAudio,
  playlistId,
}: ListenPlaylistAudioItemProps) {
  const { audio } = playlistAudio;
  const t = useTranslations("PlaylistAudioItem");
  const tGlobal = useTranslations();

  return (
    <Card className="shadow-sm">
      <Card.Content className="gap-2">
        <div className="flex flex-row flex-wrap items-center gap-x-2">
          {/* Audio Info */}
          <h4 className="text-md font-semibold">{audio.name}</h4>

          <div className="grow flex justify-between items-center gap-2">
            <Chip size="sm" variant="soft" color="accent">
              {tGlobal("AudioListItem.markers", { count: audio.markerCount })}
            </Chip>
            {/* Actions */}
            <Link
              href={`/audios/${audio.id}/listen?playlistId=${playlistId}`}
              className={buttonVariants({
                variant: "ghost",
                size: "sm",
                isIconOnly: true,
              })}
              aria-label={t("actions.play")}
              title={t("actions.play")}
            >
              <Play size={16} />
            </Link>
          </div>
        </div>

        <div className="space-y-1 text-xs sm:text-sm text-muted">
          <p>
            <span className="font-medium">{t("labels.originalFile")}</span>{" "}
            {audio.originalFileName}
          </p>
          <p>
            <span className="font-medium">{t("labels.addedToPlaylist")}</span>{" "}
            {formatTimeAgo(new Date(playlistAudio.addedAt))}
          </p>
        </div>
      </Card.Content>
    </Card>
  );
}

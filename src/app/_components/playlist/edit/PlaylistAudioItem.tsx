"use client";

import Link from "next/link";
import { buttonVariants, Card, Chip, Tooltip } from "@heroui/react";
import { PendingButton } from "~/app/_components/ui/PendingButton";
import { GripVertical, X, Play, Edit } from "lucide-react";
import { formatTimeAgo } from "~/lib/time";
import type { PlaylistAudio } from "~/types/Playlist";
import { useTranslations } from "next-intl";

interface PlaylistAudioItemProps {
  playlistAudio: PlaylistAudio;
  onRemove: () => void;
  isRemoving: boolean;
}

export function PlaylistAudioItem({
  playlistAudio,
  onRemove,
  isRemoving,
}: PlaylistAudioItemProps) {
  const { audio } = playlistAudio;
  const t = useTranslations("PlaylistAudioItem");
  const tAudio = useTranslations("AudioListItem");

  return (
    <Card className="shadow-sm">
      <Card.Content className="flex flex-row gap-2 p-1 sm:p-4">
        {/* Drag Handle */}
        <div className="flex items-center text-muted cursor-grab active:cursor-grabbing flex-shrink-0">
          <GripVertical size={16} />
        </div>
        <div className="w-full">
          <div className="flex flex-row flex-wrap items-center gap-1">
            {/* Audio Info */}
            <h4 className="text-sm sm:text-md font-semibold">{audio.name}</h4>
            <div className="flex flex-row grow items-center justify-between">
              <Chip size="sm" variant="soft" color="accent" className="w-fit">
                {tAudio("markers", { count: audio.markerCount })}
              </Chip>

              {/* Actions */}
              <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                <Link
                  href={`/audios/${audio.id}/listen`}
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
                <Link
                  href={`/audios/${audio.id}/edit`}
                  className={buttonVariants({
                    variant: "ghost",
                    size: "sm",
                    isIconOnly: true,
                  })}
                  aria-label={t("actions.edit")}
                  title={t("actions.edit")}
                >
                  <Edit size={16} />
                </Link>
                <Tooltip>
                  <PendingButton
                    isIconOnly
                    size="sm"
                    variant="danger-soft"
                    onPress={onRemove}
                    isPending={isRemoving}
                    aria-label={t("actions.remove")}
                  >
                    {!isRemoving && <X size={16} />}
                  </PendingButton>
                  <Tooltip.Content>{t("actions.remove")}</Tooltip.Content>
                </Tooltip>
              </div>
            </div>
          </div>

          <div className="space-y-1 text-xs sm:text-sm text-muted mt-2">
            <p>
              <span className="font-medium">{t("labels.originalFile")}</span>{" "}
              {audio.originalFileName}
            </p>
            <p>
              <span className="font-medium">{t("labels.addedToPlaylist")}</span>{" "}
              {formatTimeAgo(new Date(playlistAudio.addedAt))}
            </p>
          </div>
        </div>
      </Card.Content>
    </Card>
  );
}

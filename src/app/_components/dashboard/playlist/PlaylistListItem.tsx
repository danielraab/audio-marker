"use client";

import { useState } from "react";
import { Button, Card, Chip, Modal, useOverlayState } from "@heroui/react";
import { Globe, Lock, Headphones } from "lucide-react";
import { useRouter } from "next/navigation";
import { api } from "~/trpc/react";
import { PlaylistActionsDropdown } from "./PlaylistActionsDropdown";
import { PendingButton } from "~/app/_components/ui/PendingButton";
import { formatTimeAgo } from "~/lib/time";
import { useLocale, useTranslations } from "next-intl";

interface PlaylistListItemProps {
  playlist: {
    id: string;
    name: string;
    description?: string | null;
    isPublic: boolean;
    createdAt: Date;
    updatedAt: Date;
    audioCount: number;
    listenCounter?: number;
    lastListenAt?: Date | null;
  };
}

export function PlaylistListItem({ playlist }: PlaylistListItemProps) {
  const router = useRouter();
  const deleteModal = useOverlayState();
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string>("");
  const locale = useLocale();
  const t = useTranslations("PlaylistListItem");

  const deletePlaylistMutation = api.playlist.deletePlaylist.useMutation({
    onSuccess: () => {
      router.refresh();
      deleteModal.close();
    },
    onError: (error) => {
      console.error("Delete error:", error);
    },
  });

  const handleDeleteClick = () => {
    setSelectedPlaylistId(playlist.id);
    deleteModal.open();
  };

  const handleConfirmDelete = () => {
    if (selectedPlaylistId) {
      deletePlaylistMutation.mutate({ id: selectedPlaylistId });
    }
  };

  const handleEditClick = () => {
    router.push(`/playlists/${playlist.id}/edit`);
  };

  return (
    <>
      <Card className="shadow-sm">
        <Card.Content className="gap-2">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 min-w-0 flex-1">
              <h3 className="flex-shrink-0 text-lg font-semibold">
                {playlist.name}
              </h3>
              <div className="flex grow items-center gap-2 justify-between">
                <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
                  <Chip size="sm" variant="soft" color="accent">
                    {t("audioCount", { count: playlist.audioCount })}
                  </Chip>
                  {playlist.listenCounter !== undefined &&
                    playlist.listenCounter > 0 && (
                      <Chip size="sm" variant="soft" color="accent">
                        <Headphones size={14} />
                        {t("listens", { count: playlist.listenCounter })}
                      </Chip>
                    )}
                  <div
                    className="flex items-center"
                    title={
                      playlist.isPublic
                        ? t("visibility.public")
                        : t("visibility.private")
                    }
                  >
                    {playlist.isPublic ? (
                      <Globe size={16} className="text-success" />
                    ) : (
                      <Lock size={16} className="text-warning" />
                    )}
                  </div>
                </div>
                <PlaylistActionsDropdown
                  playlistId={playlist.id}
                  onEditClick={handleEditClick}
                  onDeleteClick={handleDeleteClick}
                  isDeleteDisabled={deletePlaylistMutation.isPending}
                />
              </div>
            </div>
          </div>
          {playlist.description && (
            <p className="text-sm text-muted line-clamp-2">
              {playlist.description.substring(0, 100)}
              {playlist.description.length > 100 ? "..." : ""}
            </p>
          )}
          <div className="space-y-1 text-sm text-muted">
            <p>
              <span className="font-medium">{t("labels.created")}</span>{" "}
              {formatTimeAgo(new Date(playlist.createdAt), locale)}
            </p>
            <p>
              <span className="font-medium">{t("labels.lastUpdated")}</span>{" "}
              {formatTimeAgo(new Date(playlist.updatedAt), locale)}
            </p>
            {playlist.lastListenAt && (
              <p>
                <span className="font-medium">{t("labels.lastListened")}</span>{" "}
                {formatTimeAgo(new Date(playlist.lastListenAt), locale)}
              </p>
            )}
          </div>
        </Card.Content>
      </Card>

      <Modal.Backdrop
        isOpen={deleteModal.isOpen}
        onOpenChange={deleteModal.setOpen}
      >
        <Modal.Container>
          <Modal.Dialog>
            <Modal.Header>
              <Modal.Heading>{t("DeleteModal.title")}</Modal.Heading>
            </Modal.Header>
            <Modal.Body>
              <p>{t("DeleteModal.body")}</p>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="tertiary" slot="close">
                {t("DeleteModal.cancel")}
              </Button>
              <PendingButton
                variant="danger"
                onPress={handleConfirmDelete}
                isPending={deletePlaylistMutation.isPending}
              >
                {t("DeleteModal.delete")}
              </PendingButton>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </>
  );
}

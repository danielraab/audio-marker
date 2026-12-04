"use client";

import { api } from "~/trpc/react";
import { Button, Card, Spinner, Popover } from "@heroui/react";
import { PendingButton } from "~/app/_components/ui/PendingButton";
import { Info } from "lucide-react";
import { useTranslations } from "next-intl";

export default function SoftDeletedSection() {
  const t = useTranslations("SoftDeletedSection");
  const {
    data: audios,
    isLoading: audiosLoading,
    refetch: refetchAudios,
  } = api.admin.softDeletedContent.getSoftDeletedAudios.useQuery();

  const {
    data: playlists,
    isLoading: playlistsLoading,
    refetch: refetchPlaylists,
  } = api.admin.softDeletedContent.getSoftDeletedPlaylists.useQuery();

  const recoverAudioMutation =
    api.admin.softDeletedContent.recoverAudio.useMutation({
      onSuccess: () => {
        void refetchAudios();
      },
    });

  const deleteAudioMutation =
    api.admin.softDeletedContent.permanentlyDeleteAudio.useMutation({
      onSuccess: () => {
        void refetchAudios();
      },
    });

  const recoverPlaylistMutation =
    api.admin.softDeletedContent.recoverPlaylist.useMutation({
      onSuccess: () => {
        void refetchPlaylists();
      },
    });

  const deletePlaylistMutation =
    api.admin.softDeletedContent.permanentlyDeletePlaylist.useMutation({
      onSuccess: () => {
        void refetchPlaylists();
      },
    });

  const handleRecoverAudio = (id: string) => {
    recoverAudioMutation.mutate({ id });
  };

  const handleDeleteAudio = (id: string) => {
    if (confirm(t("confirm.deleteAudio"))) {
      deleteAudioMutation.mutate({ id });
    }
  };

  const handleRecoverPlaylist = (id: string) => {
    recoverPlaylistMutation.mutate({ id });
  };

  const handleDeletePlaylist = (id: string) => {
    if (confirm(t("confirm.deletePlaylist"))) {
      deletePlaylistMutation.mutate({ id });
    }
  };

  const isLoading = audiosLoading || playlistsLoading;

  if (isLoading) {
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

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold mb-4">{t("audios.title")}</h2>
        {!audios || audios.length === 0 ? (
          <Card>
            <Card.Content>
              <p className="text-muted">{t("audios.empty")}</p>
            </Card.Content>
          </Card>
        ) : (
          <div className="space-y-2">
            {audios.map((audio) => (
              <Card key={audio.id}>
                <Card.Content>
                  <div className="flex flex-wrap justify-center items-center gap-3">
                    <div className="flex items-center gap-2 flex-1 min-w-50">
                      <div className="flex-1">
                        <h3 className="font-medium">{audio.name}</h3>
                        <p className="text-sm text-muted">
                          {t("by")} {audio.createdBy?.name ?? t("unknown")} •{" "}
                          {t("deletedOn")}{" "}
                          {audio.deletedAt
                            ? new Date(audio.deletedAt).toLocaleDateString()
                            : t("unknown")}
                        </p>
                      </div>
                      <Popover>
                        <Button
                          isIconOnly
                          variant="ghost"
                          size="sm"
                          className="text-muted"
                          aria-label={t("audios.fileDetails")}
                        >
                          <Info className="w-4 h-4" />
                        </Button>
                        <Popover.Content placement="top" className="p-3">
                          <Popover.Dialog aria-label={t("audios.fileDetails")}>
                            <div className="space-y-2">
                              <div>
                                <p className="text-xs font-medium text-muted">
                                  {t("audios.originalFilename")}
                                </p>
                                <p className="font-mono text-xs text-foreground">
                                  {audio.originalFileName}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs font-medium text-muted">
                                  {t("audios.filePath")}
                                </p>
                                <p className="font-mono text-xs text-foreground">
                                  {audio.filePath}
                                </p>
                              </div>
                            </div>
                          </Popover.Dialog>
                        </Popover.Content>
                      </Popover>
                    </div>
                    <div className="flex gap-2">
                      <PendingButton
                        variant="outline"
                        size="sm"
                        isPending={recoverAudioMutation.isPending}
                        onPress={() => handleRecoverAudio(audio.id)}
                      >
                        {t("actions.recover")}
                      </PendingButton>
                      <PendingButton
                        variant="danger-soft"
                        size="sm"
                        isPending={deleteAudioMutation.isPending}
                        onPress={() => handleDeleteAudio(audio.id)}
                      >
                        {t("actions.deletePermanently")}
                      </PendingButton>
                    </div>
                  </div>
                </Card.Content>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-4">{t("playlists.title")}</h2>
        {!playlists || playlists.length === 0 ? (
          <Card>
            <Card.Content>
              <p className="text-muted">{t("playlists.empty")}</p>
            </Card.Content>
          </Card>
        ) : (
          <div className="space-y-2">
            {playlists.map((playlist) => (
              <Card key={playlist.id}>
                <Card.Content>
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium">{playlist.name}</h3>
                      <p className="text-sm text-muted">
                        {t("by")} {playlist.createdBy?.name ?? t("unknown")} •{" "}
                        {t("deletedOn")}{" "}
                        {playlist.deletedAt
                          ? new Date(playlist.deletedAt).toLocaleDateString()
                          : t("unknown")}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <PendingButton
                        variant="outline"
                        size="sm"
                        isPending={recoverPlaylistMutation.isPending}
                        onPress={() => handleRecoverPlaylist(playlist.id)}
                      >
                        {t("actions.recover")}
                      </PendingButton>
                      <PendingButton
                        variant="danger-soft"
                        size="sm"
                        isPending={deletePlaylistMutation.isPending}
                        onPress={() => handleDeletePlaylist(playlist.id)}
                      >
                        {t("actions.deletePermanently")}
                      </PendingButton>
                    </div>
                  </div>
                </Card.Content>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

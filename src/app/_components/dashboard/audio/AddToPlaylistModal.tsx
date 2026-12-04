"use client";

import { useState } from "react";
import { Button, Card, Chip, Modal, SearchField, Spinner } from "@heroui/react";
import { Plus, Music, Check } from "lucide-react";
import { PendingButton } from "~/app/_components/ui/PendingButton";
import { api } from "~/trpc/react";
import { useRouter } from "next/navigation";
import { formatTimeAgo } from "~/lib/time";
import { useTranslations } from "next-intl";

interface AddToPlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  audioId: string;
}

export function AddToPlaylistModal({
  isOpen,
  onClose,
  audioId,
}: AddToPlaylistModalProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const utils = api.useUtils();
  const t = useTranslations("AddToPlaylistModal");

  const { data: playlists, isLoading } =
    api.playlist.getUserPlaylistsForAudio.useQuery(
      { audioId },
      { enabled: isOpen },
    );

  const addAudioMutation = api.playlist.addAudioToPlaylist.useMutation({
    onSuccess: () => {
      router.refresh();
      void utils.playlist.getUserPlaylistsForAudio.invalidate({ audioId });
    },
    onError: (error) => {
      console.error("Add audio to playlist error:", error);
    },
  });

  const handleAddToPlaylist = (playlistId: string) => {
    addAudioMutation.mutate({
      playlistId,
      audioId,
    });
  };

  const filteredPlaylists =
    playlists?.filter((playlist) =>
      playlist.name.toLowerCase().includes(searchTerm.toLowerCase()),
    ) ?? [];

  return (
    <Modal.Backdrop
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Modal.Container size="lg" scroll="inside">
        <Modal.Dialog className="sm:max-w-2xl">
          <Modal.Header>
            <Modal.Heading>{t("title")}</Modal.Heading>
          </Modal.Header>
          <Modal.Body>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Spinner size="lg" />
              </div>
            ) : (
              <>
                {/* Search */}
                <SearchField
                  aria-label={t("searchPlaceholder")}
                  value={searchTerm}
                  onChange={setSearchTerm}
                  fullWidth
                  className="mb-4"
                >
                  <SearchField.Group>
                    <SearchField.SearchIcon />
                    <SearchField.Input placeholder={t("searchPlaceholder")} />
                    <SearchField.ClearButton />
                  </SearchField.Group>
                </SearchField>

                {/* Available Playlists */}
                {filteredPlaylists.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted">
                      {searchTerm ? t("empty.noMatches") : t("empty.noneFound")}
                    </p>
                    {!searchTerm && (
                      <p className="text-sm text-muted mt-2">
                        {t("empty.suggestion")}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {filteredPlaylists.map((playlist) => (
                      <Card key={playlist.id} className="shadow-sm">
                        <Card.Content className="gap-2">
                          <div className="flex flex-row justify-between items-center gap-2">
                            <div className="grow flex items-center gap-2">
                              <Music size={16} className="text-accent" />
                              <h4 className="text-md font-semibold truncate">
                                {playlist.name}
                              </h4>
                              <Chip size="sm" variant="soft" color="accent">
                                {t("chipAudioCount", {
                                  count: playlist.audioCount,
                                })}
                              </Chip>
                            </div>
                            {playlist.hasAudio ? (
                              <Chip size="md" variant="soft" color="success">
                                <Check size={14} />
                                {t("button.added")}
                              </Chip>
                            ) : (
                              <PendingButton
                                variant="primary"
                                size="sm"
                                onPress={() => handleAddToPlaylist(playlist.id)}
                                isPending={addAudioMutation.isPending}
                              >
                                {!addAudioMutation.isPending && (
                                  <Plus size={14} />
                                )}
                                {t("button.add")}
                              </PendingButton>
                            )}
                          </div>
                          <div className="space-y-1 text-sm text-muted">
                            <p>
                              <span className="font-medium">
                                {t("labels.created")}
                              </span>{" "}
                              {formatTimeAgo(new Date(playlist.createdAt))}
                            </p>
                            <p>
                              <span className="font-medium">
                                {t("labels.visibility")}
                              </span>{" "}
                              {playlist.isPublic
                                ? t("visibility.public")
                                : t("visibility.private")}
                            </p>
                          </div>
                        </Card.Content>
                      </Card>
                    ))}
                  </div>
                )}
              </>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="tertiary" slot="close">
              {t("close")}
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

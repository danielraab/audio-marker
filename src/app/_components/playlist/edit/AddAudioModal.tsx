"use client";

import { useState } from "react";
import { Button, Card, Chip, Modal, SearchField, Spinner } from "@heroui/react";
import { PendingButton } from "~/app/_components/ui/PendingButton";
import { Plus, Check } from "lucide-react";
import { api } from "~/trpc/react";
import { formatTimeAgo } from "~/lib/time";
import { useTranslations } from "next-intl";

interface AddAudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  playlistId: string;
  onAudioAdded: () => void;
}

export function AddAudioModal({
  isOpen,
  onClose,
  playlistId,
  onAudioAdded,
}: AddAudioModalProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const utils = api.useUtils();
  const t = useTranslations("AddAudioModal");
  const tAudio = useTranslations("AudioListItem");

  const { data: allAudios, isLoading } =
    api.playlist.getUserAudiosForPlaylist.useQuery(
      { playlistId },
      { enabled: isOpen },
    );

  const addAudioMutation = api.playlist.addAudioToPlaylist.useMutation({
    onSuccess: () => {
      void utils.playlist.getUserAudiosForPlaylist.invalidate({
        playlistId: playlistId,
      });
      onAudioAdded();
    },
    onError: (error) => {
      console.error("Add audio error:", error);
    },
  });

  const handleAddAudio = (audioId: string) => {
    addAudioMutation.mutate({
      playlistId,
      audioId,
    });
  };

  const filteredAudios =
    allAudios?.filter(
      (audio) =>
        audio.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        audio.originalFileName.toLowerCase().includes(searchTerm.toLowerCase()),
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

                {/* Available Audios */}
                {filteredAudios.length === 0 ? (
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
                    {filteredAudios.map((audio) => (
                      <Card key={audio.id} className="shadow-sm">
                        <Card.Content className="gap-2">
                          <div className="flex flex-row justify-between items-center gap-2">
                            <div className="grow flex items-center gap-2">
                              <h4 className="text-md font-semibold truncate">
                                {audio.name}
                              </h4>
                              <Chip size="sm" variant="soft" color="accent">
                                {tAudio("markers", {
                                  count: audio.markerCount,
                                })}
                              </Chip>
                            </div>
                            {audio.isInPlaylist ? (
                              <Chip size="md" variant="soft" color="success">
                                <Check size={14} />
                                {t("button.added")}
                              </Chip>
                            ) : (
                              <PendingButton
                                size="sm"
                                onPress={() => handleAddAudio(audio.id)}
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
                                {t("labels.originalFile")}
                              </span>{" "}
                              {audio.originalFileName}
                            </p>
                            <p>
                              <span className="font-medium">
                                {t("labels.uploaded")}
                              </span>{" "}
                              {formatTimeAgo(new Date(audio.createdAt))}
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

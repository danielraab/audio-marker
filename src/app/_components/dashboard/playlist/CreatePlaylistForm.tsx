"use client";

import { useState } from "react";
import { Button, Card } from "@heroui/react";
import { PendingButton } from "~/app/_components/ui/PendingButton";
import { SwitchField } from "~/app/_components/ui/SwitchField";
import { TextInputField } from "~/app/_components/ui/TextInputField";
import { ListMusic, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { api } from "~/trpc/react";
import { useTranslations } from "next-intl";

export function CreatePlaylistForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const t = useTranslations("CreatePlaylistForm");

  const createPlaylistMutation = api.playlist.createPlaylist.useMutation({
    onSuccess: () => {
      setName("");
      setDescription("");
      setIsPublic(false);
      setIsExpanded(false);
      router.refresh();
    },
    onError: (error) => {
      console.error("Create playlist error:", error);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      createPlaylistMutation.mutate({
        name: name.trim(),
        description: description.trim() || undefined,
        isPublic,
      });
    }
  };

  const handleCancel = () => {
    setName("");
    setDescription("");
    setIsPublic(false);
    setIsExpanded(false);
  };

  if (!isExpanded) {
    return (
      <div className="max-w-4xl mx-auto">
        <Button variant="primary" onPress={() => setIsExpanded(true)}>
          <Plus size={16} />
          {t("cta")} <ListMusic />
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <Card.Header>
          <Card.Title className="text-lg font-semibold">
            {t("title")}
          </Card.Title>
        </Card.Header>
        <Card.Content>
          <form onSubmit={handleSubmit} className="space-y-4">
            <TextInputField
              label={t("name.label")}
              placeholder={t("name.placeholder")}
              value={name}
              onChange={setName}
              isRequired
              maxLength={100}
              description={t("name.description")}
              autoFocus
            />

            <TextInputField
              label={t("description.label")}
              placeholder={t("description.placeholder")}
              value={description}
              onChange={setDescription}
              maxLength={500}
              multiline
              rows={3}
            />

            <div className="flex items-center gap-2">
              <SwitchField
                isSelected={isPublic}
                onChange={setIsPublic}
                size="sm"
              >
                {t("visibility.makePublic")}
              </SwitchField>
            </div>

            <div className="flex justify-betweens gap-2">
              <Button
                type="button"
                variant="ghost"
                onPress={handleCancel}
                isDisabled={createPlaylistMutation.isPending}
              >
                {t("cancel")}
              </Button>
              <PendingButton
                type="submit"
                variant="primary"
                isPending={createPlaylistMutation.isPending}
                isDisabled={!name.trim()}
              >
                {t("submit")}
              </PendingButton>
            </div>
          </form>
        </Card.Content>
      </Card>
    </div>
  );
}

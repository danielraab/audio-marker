"use client";

import { Button, Card } from "@heroui/react";
import { PendingButton } from "~/app/_components/ui/PendingButton";
import { SwitchField } from "~/app/_components/ui/SwitchField";
import { TextInputField } from "~/app/_components/ui/TextInputField";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { api } from "~/trpc/react";
import { UnsavedChangesModal } from "../../global/UnsavedChangesModal";
import { Save } from "lucide-react";
import { useTranslations } from "next-intl";

interface EditPlaylistFormProps {
  playlistId: string;
}

export default function EditPlaylistForm({
  playlistId,
}: EditPlaylistFormProps) {
  const router = useRouter();
  const [isFormDirty, setIsFormDirty] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const utils = api.useUtils();
  const t = useTranslations("EditPlaylistForm");

  const [playlist] = api.playlist.getUserPlaylistById.useSuspenseQuery({
    id: playlistId,
  });

  const updatePlaylistMutation = api.playlist.updatePlaylist.useMutation({
    onSuccess: () => {
      void utils.playlist.getUserPlaylistById.invalidate({ id: playlistId });
      setIsFormDirty(false);
      setPendingNavigation(null);
    },
    onError: (error) => {
      console.error("Update playlist error:", error);
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    submitForm(e.currentTarget);
  };

  const submitForm = (form: HTMLFormElement) => {
    const formData = new FormData(form);
    const name = (formData.get("name") as string).trim();
    const description = formData.get("description") as string;
    const isPublic = formData.get("isPublic") !== null;

    if (!name) {
      setError(t("errors.nameRequired"));
      return;
    }

    updatePlaylistMutation.mutate({
      id: playlistId,
      name: name,
      description: description || undefined,
      isPublic,
    });
  };

  const handleFormChange = () => {
    setIsFormDirty(true);
  };

  const handleNavigationAttempt = (path: string) => {
    if (isFormDirty) {
      setPendingNavigation(path);
      setShowModal(true);
      return;
    }
    router.push(path);
  };

  return (
    <Card>
      <Card.Header>
        <Card.Title className="text-md font-semibold">
          {t("title", { name: playlist.name })}
        </Card.Title>
        <Card.Description className="text-sm text-muted">
          {t("subtitle")}
        </Card.Description>
      </Card.Header>
      <Card.Content>
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
          <TextInputField
            name="name"
            type="text"
            label={t("fields.name.label")}
            placeholder={t("fields.name.placeholder")}
            defaultValue={playlist.name}
            onChange={handleFormChange}
            isRequired
            maxLength={100}
          />

          <TextInputField
            name="description"
            label={t("fields.description.label")}
            placeholder={t("fields.description.placeholder")}
            defaultValue={playlist.description ?? ""}
            onChange={handleFormChange}
            maxLength={500}
            multiline
            rows={3}
          />

          <SwitchField
            name="isPublic"
            defaultSelected={playlist.isPublic}
            size="sm"
            onChange={handleFormChange}
          >
            {t("fields.isPublic.label")}
          </SwitchField>

          {error && <p className="text-danger text-sm">{error}</p>}

          <div className="flex gap-2 justify-between">
            <Button
              variant="ghost"
              onPress={() => {
                handleNavigationAttempt("/");
              }}
            >
              {t("actions.cancel")}
            </Button>
            <PendingButton
              type="submit"
              variant="primary"
              isPending={updatePlaylistMutation.isPending}
            >
              {!updatePlaylistMutation.isPending && <Save size={16} />}
              {t("actions.save")}
            </PendingButton>
          </div>
        </form>
      </Card.Content>
      <UnsavedChangesModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onDiscard={() => {
          setShowModal(false);
          setIsFormDirty(false);
          if (pendingNavigation) {
            router.push(pendingNavigation);
          }
        }}
        onSave={() => {
          setShowModal(false);
          if (formRef.current) {
            submitForm(formRef.current);
          }
        }}
      />
    </Card>
  );
}

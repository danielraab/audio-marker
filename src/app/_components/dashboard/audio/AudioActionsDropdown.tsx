"use client";

import {
  Button,
  Dropdown,
  type Key,
  Label,
  useOverlayState,
} from "@heroui/react";
import {
  MoreVertical,
  Play,
  Edit,
  Trash2,
  Link2,
  Check,
  ListMusic,
  BarChart3,
} from "lucide-react";
import { useState, useCallback } from "react";
import { AddToPlaylistModal } from "./AddToPlaylistModal";
import { useTranslations } from "next-intl";

interface AudioActionsDropdownProps {
  audioId: string;
  onDeleteClick: () => void;
  isDeleteDisabled?: boolean;
}

export function AudioActionsDropdown({
  audioId,
  onDeleteClick,
  isDeleteDisabled = false,
}: AudioActionsDropdownProps) {
  const [copySuccess, setCopySuccess] = useState(false);
  const addToPlaylistModal = useOverlayState();
  const t = useTranslations("AudioActionsDropdown");

  const handleCopyLink = useCallback(async () => {
    const listenUrl = `${window.location.origin}/audios/${audioId}/listen`;
    try {
      await navigator.clipboard.writeText(listenUrl);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000); // Reset after 2 seconds
    } catch (err) {
      console.error("Failed to copy link:", err);
    }
  }, [audioId]);

  const handleAction = (key: Key) => {
    if (key === "copy") void handleCopyLink();
    else if (key === "add-to-playlist") addToPlaylistModal.open();
    else if (key === "delete") onDeleteClick();
  };

  return (
    <>
      <Dropdown>
        <Button
          isIconOnly
          size="sm"
          variant="ghost"
          aria-label={t("aria.actions")}
        >
          <MoreVertical size={16} />
        </Button>
        <Dropdown.Popover>
          <Dropdown.Menu
            aria-label={t("aria.menu")}
            onAction={handleAction}
            disabledKeys={isDeleteDisabled ? ["delete"] : []}
          >
            <Dropdown.Item
              id="play"
              textValue={t("play")}
              href={`/audios/${audioId}/listen`}
            >
              <Play size={16} className="shrink-0 text-success" />
              <Label>{t("play")}</Label>
            </Dropdown.Item>
            <Dropdown.Item
              id="copy"
              textValue={copySuccess ? t("copied") : t("copyPlayLink")}
            >
              {copySuccess ? (
                <Check size={16} className="shrink-0 text-success" />
              ) : (
                <Link2 size={16} className="shrink-0 text-muted" />
              )}
              <Label>{copySuccess ? t("copied") : t("copyPlayLink")}</Label>
            </Dropdown.Item>
            <Dropdown.Item
              id="edit"
              textValue={t("edit")}
              href={`/audios/${audioId}/edit`}
            >
              <Edit size={16} className="shrink-0 text-accent" />
              <Label>{t("edit")}</Label>
            </Dropdown.Item>
            <Dropdown.Item
              id="statistics"
              textValue={t("statistics")}
              href={`/audios/${audioId}/statistics`}
            >
              <BarChart3 size={16} className="shrink-0 text-warning" />
              <Label>{t("statistics")}</Label>
            </Dropdown.Item>
            <Dropdown.Item id="add-to-playlist" textValue={t("addToPlaylist")}>
              <ListMusic size={16} className="shrink-0 text-accent" />
              <Label>{t("addToPlaylist")}</Label>
            </Dropdown.Item>
            <Dropdown.Item id="delete" textValue={t("delete")} variant="danger">
              <Trash2 size={16} className="shrink-0 text-danger" />
              <Label>{t("delete")}</Label>
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown.Popover>
      </Dropdown>

      <AddToPlaylistModal
        isOpen={addToPlaylistModal.isOpen}
        onClose={addToPlaylistModal.close}
        audioId={audioId}
      />
    </>
  );
}

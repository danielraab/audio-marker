"use client";

import { Button, Dropdown, type Key, Label } from "@heroui/react";
import {
  MoreVertical,
  Edit,
  Trash2,
  Play,
  Check,
  Link2,
  BarChart3,
} from "lucide-react";
import { useCallback, useState } from "react";
import { useTranslations } from "next-intl";

interface PlaylistActionsDropdownProps {
  playlistId: string;
  onEditClick: () => void;
  onDeleteClick: () => void;
  isDeleteDisabled?: boolean;
}

export function PlaylistActionsDropdown({
  playlistId,
  onEditClick,
  onDeleteClick,
  isDeleteDisabled = false,
}: PlaylistActionsDropdownProps) {
  const [copySuccess, setCopySuccess] = useState(false);
  const t = useTranslations("PlaylistActionsDropdown");

  const handleCopyLink = useCallback(async () => {
    const listenUrl = `${window.location.origin}/playlists/${playlistId}/listen`;
    try {
      await navigator.clipboard.writeText(listenUrl);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000); // Reset after 2 seconds
    } catch (err) {
      console.error("Failed to copy link:", err);
    }
  }, [playlistId]);

  const handleAction = (key: Key) => {
    if (key === "copy") void handleCopyLink();
    else if (key === "edit") onEditClick();
    else if (key === "delete") onDeleteClick();
  };

  return (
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
            id="listen"
            textValue={t("listen")}
            href={`/playlists/${playlistId}/listen`}
          >
            <Play size={16} className="shrink-0 text-success" />
            <Label>{t("listen")}</Label>
          </Dropdown.Item>
          <Dropdown.Item
            id="copy"
            textValue={copySuccess ? t("copied") : t("copyListenLink")}
          >
            {copySuccess ? (
              <Check size={16} className="shrink-0 text-success" />
            ) : (
              <Link2 size={16} className="shrink-0 text-muted" />
            )}
            <Label>{copySuccess ? t("copied") : t("copyListenLink")}</Label>
          </Dropdown.Item>
          <Dropdown.Item id="edit" textValue={t("edit")}>
            <Edit size={16} className="shrink-0 text-accent" />
            <Label>{t("edit")}</Label>
          </Dropdown.Item>
          <Dropdown.Item
            id="statistics"
            textValue={t("statistics")}
            href={`/playlists/${playlistId}/statistics`}
          >
            <BarChart3 size={16} className="shrink-0 text-warning" />
            <Label>{t("statistics")}</Label>
          </Dropdown.Item>
          <Dropdown.Item id="delete" textValue={t("delete")} variant="danger">
            <Trash2 size={16} className="shrink-0 text-danger" />
            <Label>{t("delete")}</Label>
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}

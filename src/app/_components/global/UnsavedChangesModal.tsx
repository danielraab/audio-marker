"use client";

import { Button, Modal } from "@heroui/react";
import { useTranslations } from "next-intl";

interface UnsavedChangesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDiscard: () => void;
  onSave: () => void;
}

export function UnsavedChangesModal({
  isOpen,
  onClose,
  onDiscard,
  onSave,
}: UnsavedChangesModalProps) {
  const t = useTranslations("UnsavedChangesModal");
  return (
    <Modal.Backdrop
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Modal.Container>
        <Modal.Dialog>
          <Modal.Header>
            <Modal.Heading>{t("title")}</Modal.Heading>
          </Modal.Header>
          <Modal.Body>{t("body")}</Modal.Body>
          <Modal.Footer>
            <Button variant="danger-soft" onPress={onDiscard}>
              {t("discard")}
            </Button>
            <Button variant="primary" onPress={onSave}>
              {t("save")}
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

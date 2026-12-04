"use client";

import { Button, Modal, ProgressBar } from "@heroui/react";
import { PlayCircle, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

interface AutoplayCountdownModalProps {
  isOpen: boolean;
  nextAudioName: string;
  onCancel: () => void;
  onPlayNext: () => void;
  countdownSeconds?: number;
}

export function AutoplayCountdownModal({
  isOpen,
  nextAudioName,
  onCancel,
  onPlayNext,
  countdownSeconds = 5,
}: AutoplayCountdownModalProps) {
  const [countdown, setCountdown] = useState(countdownSeconds);
  const t = useTranslations("AutoplayCountdownModal");

  useEffect(() => {
    if (!isOpen) {
      setCountdown(countdownSeconds);
      return;
    }

    if (countdown <= 0) {
      onPlayNext();
      return;
    }

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [isOpen, countdown, countdownSeconds, onPlayNext]);

  const progress = ((countdownSeconds - countdown) / countdownSeconds) * 100;

  return (
    <Modal.Backdrop
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
    >
      <Modal.Container size="md">
        <Modal.Dialog>
          <Modal.CloseTrigger />
          <Modal.Header>
            <Modal.Heading>{t("title")}</Modal.Heading>
          </Modal.Header>
          <Modal.Body>
            <div className="space-y-4">
              <p className="text-center text-lg">
                {t("message", { audioName: nextAudioName })}
              </p>

              <div className="text-center">
                <span className="text-5xl font-bold text-accent">
                  {countdown}
                </span>
                <p className="text-sm text-muted mt-1">{t("seconds")}</p>
              </div>

              <ProgressBar
                value={progress}
                color="accent"
                className="w-full"
                aria-label={t("progressLabel")}
              >
                <ProgressBar.Track>
                  <ProgressBar.Fill />
                </ProgressBar.Track>
              </ProgressBar>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="danger-soft" onPress={onCancel}>
              <X size={16} />
              {t("cancel")}
            </Button>
            <Button onPress={onPlayNext}>
              <PlayCircle size={16} />
              {t("playNow")}
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

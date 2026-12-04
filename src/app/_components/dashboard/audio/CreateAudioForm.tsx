"use client";

import type React from "react";
import { useId, useState } from "react";
import {
  Button,
  Card,
  Chip,
  Description,
  Label,
  ProgressBar,
} from "@heroui/react";
import { PendingButton } from "~/app/_components/ui/PendingButton";
import { TextInputField } from "~/app/_components/ui/TextInputField";
import { useRouter } from "next/navigation";
import { Music4, Plus } from "lucide-react";
import { useTranslations } from "next-intl";

export default function CreateAudioForm() {
  const t = useTranslations("CreateAudioForm");
  const [audioName, setAudioName] = useState("");
  const [description, setDescription] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"" | "uploading" | "success" | "error">(
    "",
  );
  const [message, setMessage] = useState<string>("");
  const fileInputId = useId();
  const fileDescriptionId = useId();
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const router = useRouter();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const selectedFile = e.target.files[0];

      // Validate file type on the frontend
      if (
        !selectedFile.type.includes("audio/mpeg") &&
        !selectedFile.type.includes("audio/mp3")
      ) {
        setStatus("error");
        setMessage(t("fileInvalidType"));
        setFile(null);
        return;
      }

      // Validate file extension
      const fileExtension = selectedFile.name.split(".").pop()?.toLowerCase();
      if (fileExtension !== "mp3") {
        setStatus("error");
        setMessage(t("fileInvalidExtension"));
        setFile(null);
        return;
      }

      setFile(selectedFile);
      if (!audioName) {
        const nameWithoutExtension = selectedFile.name.replace(/\.[^.]+$/, "");
        setAudioName(nameWithoutExtension);
      }
      setStatus(""); // Clear any previous error messages
    }
  };

  const uploadFileWithProgress = (
    file: File,
    name: string,
    description: string,
  ): Promise<{ id: string }> => {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      // Track upload progress
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percentComplete = Math.round(
            (event.loaded / event.total) * 100,
          );
          setUploadProgress(percentComplete);
        }
      };

      // Handle completion
      xhr.onload = () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText) as {
            success: boolean;
            id: string;
          };
          resolve(response);
        } else {
          const error = JSON.parse(xhr.responseText) as { error: string };
          reject(new Error(error.error || t("uploadError")));
        }
      };

      // Handle errors
      xhr.onerror = () => {
        reject(new Error(t("networkError")));
      };

      // Prepare form data
      const formData = new FormData();
      formData.append("file", file);
      formData.append("name", name);
      if (description) {
        formData.append("description", description);
      }

      // Send request
      xhr.open("POST", "/api/upload");
      xhr.send(formData);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !audioName) {
      setStatus("error");
      setMessage(t("uploadInputError"));
      return;
    }

    setStatus("uploading");
    setMessage(t("uploading"));
    setUploadProgress(0);
    setIsUploading(true);

    try {
      await uploadFileWithProgress(file, audioName, description);

      setStatus("success");
      setMessage(t("uploadSuccess"));
      router.refresh(); // Refresh to show the new audio file in the list
      setAudioName("");
      setDescription("");
      setFile(null);

      // Reset progress after a delay
      setTimeout(() => {
        setUploadProgress(0);
        setIsUploading(false);
      }, 2000);
    } catch (err) {
      console.error("Upload error:", err);
      setStatus("error");
      setMessage(err instanceof Error ? err.message : t("uploadError"));
      setUploadProgress(0);
      setIsUploading(false);
    }
  };

  if (!isExpanded) {
    return (
      <div className="max-w-4xl mx-auto">
        <Button variant="primary" onPress={() => setIsExpanded(true)}>
          <Plus size={16} />
          {t("title")} <Music4 />
        </Button>
      </div>
    );
  }

  return (
    <Card className="max-w-xl mx-auto">
      <Card.Header>
        <Card.Title className="text-md font-semibold">{t("title")}</Card.Title>
        <Card.Description className="text-sm text-muted">
          {t("subtitle")}
        </Card.Description>
      </Card.Header>
      <Card.Content>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <Label htmlFor={fileInputId} isRequired>
              {t("fileLabel")}
            </Label>
            <input
              id={fileInputId}
              type="file"
              accept="audio/mpeg,audio/mp3,.mp3"
              onChange={handleFileChange}
              required
              aria-describedby={fileDescriptionId}
              className="w-full cursor-pointer rounded-xl border border-field-border bg-field p-2 text-sm text-field-foreground hover:border-accent/30 file:mr-4 file:rounded-full file:border-0 file:bg-accent-soft file:px-3 file:py-1 file:text-sm file:font-medium file:text-accent"
            />
            <Description id={fileDescriptionId}>
              {file
                ? t("selectedFile", { fileName: file.name })
                : t("selectFile")}
            </Description>
          </div>

          <TextInputField
            type="text"
            label={t("namePlaceholder")}
            placeholder={t("namePlaceholder")}
            value={audioName}
            onChange={setAudioName}
            isRequired
            autoFocus
          />

          <TextInputField
            label={t("descriptionLabel")}
            placeholder={t("descriptionPlaceholder")}
            value={description}
            onChange={setDescription}
            maxLength={500}
            multiline
            rows={3}
          />

          <div className="flex justify-between gap-2">
            <Button
              onPress={() => setIsExpanded(false)}
              type="button"
              variant="ghost"
              isDisabled={isUploading}
            >
              {t("cancel")}
            </Button>
            <PendingButton
              type="submit"
              variant="primary"
              isPending={isUploading}
            >
              {isUploading ? t("uploading") : t("uploadButton")}
            </PendingButton>
          </div>

          {status === "uploading" && uploadProgress > 0 && (
            <ProgressBar
              value={uploadProgress}
              color="accent"
              size="sm"
              className="w-full"
            >
              <Label>{t("uploading")}</Label>
              <ProgressBar.Output />
              <ProgressBar.Track>
                <ProgressBar.Fill />
              </ProgressBar.Track>
            </ProgressBar>
          )}

          {status && status !== "uploading" && (
            <Chip
              color={
                status === "success"
                  ? "success"
                  : status === "error"
                    ? "danger"
                    : "default"
              }
              variant="soft"
              className="w-full justify-center"
            >
              {message}
            </Chip>
          )}
        </form>
      </Card.Content>
    </Card>
  );
}

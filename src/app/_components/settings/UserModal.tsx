"use client";

import { useState, useEffect } from "react";
import { Button, Modal, Switch } from "@heroui/react";
import type { ReactNode } from "react";
import { PendingButton } from "~/app/_components/ui/PendingButton";
import { TextInputField } from "~/app/_components/ui/TextInputField";
import { api } from "~/trpc/react";
import { Shield, Ban, KeyRound } from "lucide-react";
import { useTranslations } from "next-intl";

interface User {
  id: string;
  name: string | null;
  email: string | null;
  isAdmin: boolean;
  isDisabled: boolean;
}

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  user?: User | null;
  onSuccess: () => void;
}

export default function UserModal({
  isOpen,
  onClose,
  user,
  onSuccess,
}: UserModalProps) {
  const t = useTranslations("UserModal");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [isDisabled, setIsDisabled] = useState(false);
  const [passkeysRevoked, setPasskeysRevoked] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    general?: string;
  }>({});

  const utils = api.useUtils();
  const isEditMode = !!user;

  // Reset form when modal opens/closes or user changes
  useEffect(() => {
    if (isOpen) {
      if (user) {
        setName(user.name ?? "");
        setEmail(user.email ?? "");
        setIsAdmin(user.isAdmin);
        setIsDisabled(user.isDisabled);
      } else {
        setName("");
        setEmail("");
        setIsAdmin(false);
        setIsDisabled(false);
      }
      setErrors({});
      setPasskeysRevoked(false);
    }
  }, [isOpen, user]);

  const createUserMutation = api.admin.userManagement.createUser.useMutation({
    onSuccess: () => {
      void utils.admin.userManagement.getAllUsers.invalidate();
      onSuccess();
      onClose();
    },
    onError: (error) => {
      setErrors({ general: error.message });
    },
  });

  const updateUserMutation = api.admin.userManagement.updateUser.useMutation({
    onSuccess: () => {
      void utils.admin.userManagement.getAllUsers.invalidate();
      onSuccess();
      onClose();
    },
    onError: (error) => {
      setErrors({ general: error.message });
    },
  });

  const revokeAllPasskeysMutation =
    api.admin.userManagement.revokeAllPasskeys.useMutation({
      onSuccess: () => setPasskeysRevoked(true),
      onError: (error) => {
        setErrors({ general: error.message });
      },
    });

  const handleRevokeAllPasskeys = () => {
    if (user && confirm(t("passkeys.confirmRevokeAll"))) {
      revokeAllPasskeysMutation.mutate({ userId: user.id });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // Validation
    const newErrors: { name?: string; email?: string } = {};
    if (!name.trim()) {
      newErrors.name = t("errors.nameRequired");
    }
    if (!email.trim()) {
      newErrors.email = t("errors.emailRequired");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = t("errors.emailInvalid");
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (isEditMode && user) {
      updateUserMutation.mutate({
        id: user.id,
        name,
        email,
        isAdmin,
        isDisabled,
      });
    } else {
      createUserMutation.mutate({
        name,
        email,
        isAdmin,
        isDisabled,
      });
    }
  };

  const isLoading =
    createUserMutation.isPending || updateUserMutation.isPending;

  return (
    <Modal.Backdrop
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Modal.Container placement="center">
        <Modal.Dialog>
          <form onSubmit={handleSubmit}>
            <Modal.Header>
              <Modal.Heading>
                {isEditMode ? t("title.edit") : t("title.add")}
              </Modal.Heading>
            </Modal.Header>
            <Modal.Body className="flex flex-col gap-4">
              {errors.general && (
                <div className="rounded-lg bg-danger-soft p-3 text-sm text-danger">
                  {errors.general}
                </div>
              )}

              <TextInputField
                label={t("fields.name.label")}
                placeholder={t("fields.name.placeholder")}
                value={name}
                onChange={setName}
                errorMessage={errors.name}
                isRequired
                autoFocus
              />

              <TextInputField
                label={t("fields.email.label")}
                placeholder={t("fields.email.placeholder")}
                type="email"
                value={email}
                onChange={setEmail}
                errorMessage={errors.email}
                isRequired
              />

              <CardSwitch
                isSelected={isAdmin}
                onChange={setIsAdmin}
                label={t("fields.isAdmin.label")}
                description={t("fields.isAdmin.description")}
                selectedBorderClassName="data-[selected=true]:border-warning"
                selectedIcon={<Shield className="h-4 w-4 text-warning" />}
              />

              <CardSwitch
                isSelected={isDisabled}
                onChange={setIsDisabled}
                label={t("fields.isDisabled.label")}
                description={t("fields.isDisabled.description")}
                selectedBorderClassName="data-[selected=true]:border-danger"
                selectedIcon={<Ban className="h-4 w-4 text-danger" />}
              />

              {isEditMode && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface p-4">
                  <div className="flex flex-col gap-1">
                    <p className="text-base">{t("passkeys.label")}</p>
                    <p className="text-xs text-muted">
                      {passkeysRevoked
                        ? t("passkeys.revoked")
                        : t("passkeys.description")}
                    </p>
                  </div>
                  <PendingButton
                    variant="danger-soft"
                    size="sm"
                    isPending={revokeAllPasskeysMutation.isPending}
                    isDisabled={passkeysRevoked}
                    onPress={handleRevokeAllPasskeys}
                  >
                    <KeyRound className="h-4 w-4" />
                    {t("passkeys.revokeAll")}
                  </PendingButton>
                </div>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button
                variant="tertiary"
                onPress={onClose}
                isDisabled={isLoading}
              >
                {t("actions.cancel")}
              </Button>
              <PendingButton type="submit" isPending={isLoading}>
                {isEditMode ? t("actions.update") : t("actions.create")}
              </PendingButton>
            </Modal.Footer>
          </form>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

interface CardSwitchProps {
  isSelected: boolean;
  onChange: (isSelected: boolean) => void;
  label: string;
  description: string;
  selectedBorderClassName: string;
  selectedIcon: ReactNode;
}

function CardSwitch({
  isSelected,
  onChange,
  label,
  description,
  selectedBorderClassName,
  selectedIcon,
}: CardSwitchProps) {
  return (
    <Switch
      isSelected={isSelected}
      onChange={onChange}
      className={`w-full cursor-pointer rounded-lg border-2 border-transparent bg-surface p-4 hover:bg-surface-secondary ${selectedBorderClassName}`}
    >
      <Switch.Content className="flex w-full items-center justify-between gap-2">
        <div className="flex flex-col gap-1">
          <span className="text-base">{label}</span>
          <span className="text-xs text-muted">{description}</span>
        </div>
        <div className="flex items-center gap-2">
          {isSelected && selectedIcon}
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
        </div>
      </Switch.Content>
    </Switch>
  );
}

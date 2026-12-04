"use client";

import { useState } from "react";
import {
  Avatar,
  Button,
  Card,
  Chip,
  Dropdown,
  Label,
  Spinner,
  Table,
  useOverlayState,
} from "@heroui/react";
import {
  User,
  Shield,
  FileAudio,
  ListMusic,
  Plus,
  MoreVertical,
  Pencil,
  Trash2,
  Ban,
} from "lucide-react";
import { api } from "~/trpc/react";
import UserModal from "./UserModal";
import { useTranslations } from "next-intl";

interface UserData {
  id: string;
  name: string | null;
  email: string | null;
  emailVerified: boolean;
  isAdmin: boolean;
  isDisabled: boolean;
  image: string | null;
  _count: {
    audios: number;
    playlists: number;
    sessions: number;
  };
}

export default function UserListSection() {
  const t = useTranslations("UserList");
  const {
    data: users,
    isLoading,
    error,
  } = api.admin.userManagement.getAllUsers.useQuery();
  const userModal = useOverlayState();
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const utils = api.useUtils();

  const deleteUserMutation = api.admin.userManagement.deleteUser.useMutation({
    onSuccess: () => {
      void utils.admin.userManagement.getAllUsers.invalidate();
      setSuccessMessage(t("messages.userDeleted"));
      setTimeout(() => setSuccessMessage(null), 3000);
    },
    onError: (error) => {
      alert(t("messages.deleteError", { message: error.message }));
    },
  });

  const handleAddUser = () => {
    setSelectedUser(null);
    userModal.open();
  };

  const handleEditUser = (user: UserData) => {
    setSelectedUser(user);
    userModal.open();
  };

  const handleDeleteUser = (userId: string) => {
    if (confirm(t("confirm.deleteUser"))) {
      deleteUserMutation.mutate({ id: userId });
    }
  };

  const handleModalSuccess = () => {
    setSuccessMessage(
      selectedUser ? t("messages.userUpdated") : t("messages.userCreated"),
    );
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  if (isLoading) {
    return (
      <Card>
        <Card.Content>
          <div className="flex min-h-[400px] flex-col items-center justify-center gap-2">
            <Spinner size="lg" />
            <span className="text-sm text-muted">{t("loading")}</span>
          </div>
        </Card.Content>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <Card.Content>
          <div className="flex min-h-[400px] items-center justify-center">
            <p className="text-danger">
              {t("errors.loadingUsers", { message: error.message })}
            </p>
          </div>
        </Card.Content>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <Card.Header className="flex justify-between gap-3">
          <div className="flex gap-3">
            <User className="h-5 w-5" />
            <div className="flex flex-col">
              <p className="text-lg font-semibold">{t("title")}</p>
              <p className="text-sm text-muted">
                {t("total", { count: users?.length ?? 0 })}
              </p>
            </div>
          </div>
          <Button onPress={handleAddUser}>
            <Plus className="h-4 w-4" />
            {t("actions.addUser")}
          </Button>
        </Card.Header>
        <Card.Content>
          {successMessage && (
            <div className="mb-4 rounded-lg bg-success-soft p-3 text-sm text-success">
              {successMessage}
            </div>
          )}
          <Table className="min-h-[400px]">
            <Table.ScrollContainer>
              <Table.Content aria-label={t("table.ariaLabel")}>
                <Table.Header>
                  <Table.Column isRowHeader>
                    {t("table.columns.user")}
                  </Table.Column>
                  <Table.Column>{t("table.columns.email")}</Table.Column>
                  <Table.Column>{t("table.columns.role")}</Table.Column>
                  <Table.Column>{t("table.columns.status")}</Table.Column>
                  <Table.Column>{t("table.columns.audios")}</Table.Column>
                  <Table.Column>{t("table.columns.playlists")}</Table.Column>
                  <Table.Column>{t("table.columns.actions")}</Table.Column>
                </Table.Header>
                <Table.Body
                  items={users ?? []}
                  renderEmptyState={() => (
                    <span className="text-sm text-muted">
                      {t("table.empty")}
                    </span>
                  )}
                >
                  {(user) => (
                    <Table.Row id={user.id}>
                      <Table.Cell>
                        <div className="flex items-center gap-3">
                          <Avatar size="sm">
                            {user.image && (
                              <Avatar.Image
                                src={user.image}
                                alt={
                                  user.name ?? user.email ?? t("labels.user")
                                }
                              />
                            )}
                            <Avatar.Fallback>
                              <User className="h-4 w-4" />
                            </Avatar.Fallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <p className="text-sm font-semibold">
                              {user.name ?? t("labels.noName")}
                            </p>
                            <p className="text-xs text-muted">{user.id}</p>
                          </div>
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <p className="text-sm">
                          {user.email ?? t("labels.noEmail")}
                        </p>
                      </Table.Cell>
                      <Table.Cell>
                        {user.isAdmin ? (
                          <Chip color="warning" size="sm" variant="soft">
                            <Shield className="h-3 w-3" />
                            {t("roles.admin")}
                          </Chip>
                        ) : (
                          <Chip color="default" size="sm" variant="soft">
                            {t("roles.user")}
                          </Chip>
                        )}
                      </Table.Cell>
                      <Table.Cell>
                        <div className="flex flex-col gap-1">
                          {user.isDisabled ? (
                            <Chip color="danger" size="sm" variant="soft">
                              <Ban className="h-3 w-3" />
                              {t("status.disabled")}
                            </Chip>
                          ) : user.emailVerified ? (
                            <Chip color="success" size="sm" variant="soft">
                              {t("status.active")}
                            </Chip>
                          ) : (
                            <Chip color="warning" size="sm" variant="soft">
                              {t("status.unverified")}
                            </Chip>
                          )}
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="flex items-center gap-2">
                          <FileAudio className="h-4 w-4 text-muted" />
                          <span className="text-sm">{user._count.audios}</span>
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="flex items-center gap-2">
                          <ListMusic className="h-4 w-4 text-muted" />
                          <span className="text-sm">
                            {user._count.playlists}
                          </span>
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <Dropdown>
                          <Button
                            isIconOnly
                            size="sm"
                            variant="ghost"
                            aria-label={t("actions.ariaLabel")}
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                          <Dropdown.Popover>
                            <Dropdown.Menu
                              aria-label={t("actions.ariaLabel")}
                              onAction={(key) => {
                                if (key === "edit") handleEditUser(user);
                                else if (key === "delete")
                                  handleDeleteUser(user.id);
                              }}
                            >
                              <Dropdown.Item
                                id="edit"
                                textValue={t("actions.edit")}
                              >
                                <Pencil className="size-4 shrink-0 text-muted" />
                                <Label>{t("actions.edit")}</Label>
                              </Dropdown.Item>
                              <Dropdown.Item
                                id="delete"
                                textValue={t("actions.delete")}
                                variant="danger"
                              >
                                <Trash2 className="size-4 shrink-0 text-danger" />
                                <Label>{t("actions.delete")}</Label>
                              </Dropdown.Item>
                            </Dropdown.Menu>
                          </Dropdown.Popover>
                        </Dropdown>
                      </Table.Cell>
                    </Table.Row>
                  )}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
        </Card.Content>
      </Card>

      <UserModal
        isOpen={userModal.isOpen}
        onClose={userModal.close}
        user={selectedUser}
        onSuccess={handleModalSuccess}
      />
    </>
  );
}

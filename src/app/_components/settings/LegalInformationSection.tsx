"use client";

import { useState, useEffect } from "react";
import { api } from "~/trpc/react";
import { Button, Card, Modal, Spinner } from "@heroui/react";
import { SwitchField } from "~/app/_components/ui/SwitchField";
import { TextInputField } from "~/app/_components/ui/TextInputField";
import { PendingButton } from "~/app/_components/ui/PendingButton";
import { Plus, Edit, Trash2, Save, X, GripVertical } from "lucide-react";
import RichTextEditor from "./RichTextEditor";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import type { DropResult } from "@hello-pangea/dnd";
import { useTranslations } from "next-intl";

type LegalInfo = {
  id: string;
  label: string;
  content: string;
  enabled: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  updatedBy: {
    id: string;
    name: string | null;
    email: string | null;
  } | null;
  updatedById: string | null;
};

export default function LegalInformationSection() {
  const t = useTranslations("LegalInformationSection");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<LegalInfo | null>(null);
  const [localItems, setLocalItems] = useState<LegalInfo[]>([]);
  const [formData, setFormData] = useState({
    label: "",
    content: "",
    enabled: true,
  });

  const utils = api.useUtils();

  // Queries
  const { data: legalInfos, isLoading } =
    api.admin.legalInformation.getAllLegalInfo.useQuery();

  // Sync local state with server data
  useEffect(() => {
    if (legalInfos) {
      setLocalItems(legalInfos);
    }
  }, [legalInfos]);

  // Mutations
  const createMutation = api.admin.legalInformation.createLegalInfo.useMutation(
    {
      onSuccess: () => {
        void utils.admin.legalInformation.getAllLegalInfo.invalidate();
        closeModal();
      },
    },
  );

  const updateMutation = api.admin.legalInformation.updateLegalInfo.useMutation(
    {
      onSuccess: () => {
        void utils.admin.legalInformation.getAllLegalInfo.invalidate();
        closeModal();
      },
    },
  );

  const deleteMutation = api.admin.legalInformation.deleteLegalInfo.useMutation(
    {
      onSuccess: () => {
        void utils.admin.legalInformation.getAllLegalInfo.invalidate();
      },
    },
  );

  const updateSortOrderMutation =
    api.admin.legalInformation.updateSortOrder.useMutation({
      onError: (error) => {
        console.error("Reorder error:", error);
        // On error, refetch to restore correct state
        void utils.admin.legalInformation.getAllLegalInfo.invalidate();
      },
    });

  const openCreateModal = () => {
    setEditingItem(null);
    setFormData({ label: "", content: "", enabled: true });
    setIsModalOpen(true);
  };

  const openEditModal = (item: LegalInfo) => {
    setEditingItem(item);
    setFormData({
      label: item.label,
      content: item.content,
      enabled: item.enabled,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setFormData({ label: "", content: "", enabled: true });
  };

  const handleSubmit = () => {
    if (editingItem) {
      updateMutation.mutate({
        id: editingItem.id,
        ...formData,
      });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm(t("confirmDelete"))) {
      deleteMutation.mutate({ id });
    }
  };

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) {
      return;
    }

    const items = Array.from(localItems);
    const [reorderedItem] = items.splice(result.source.index, 1);
    if (reorderedItem) {
      items.splice(result.destination.index, 0, reorderedItem);
    }

    // Update local state immediately for smooth UI
    setLocalItems(items);

    // Update sort order for all items
    const updates = items.map((item, index) => ({
      id: item.id,
      sortOrder: index,
    }));

    updateSortOrderMutation.mutate({ items: updates });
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

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">{t("title")}</h2>
          <p className="text-sm text-muted">{t("description")}</p>
        </div>
        <Button onPress={openCreateModal}>
          <Plus size={18} />
          {t("addPage")}
        </Button>
      </div>

      <div className="grid gap-4">
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="legal-info-list">
            {(provided) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className="space-y-4"
              >
                {localItems?.map((item, index) => (
                  <Draggable key={item.id} draggableId={item.id} index={index}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        className={snapshot.isDragging ? "opacity-50" : ""}
                      >
                        <Card>
                          <Card.Header className="flex justify-between">
                            <div className="flex items-center gap-3 flex-1">
                              <div
                                {...provided.dragHandleProps}
                                className="cursor-grab active:cursor-grabbing text-muted hover:text-muted"
                              >
                                <GripVertical size={20} />
                              </div>
                              <SwitchField
                                isSelected={item.enabled}
                                onChange={(enabled) =>
                                  updateMutation.mutate({
                                    id: item.id,
                                    enabled,
                                  })
                                }
                                size="sm"
                                aria-label={t("aria.toggleEnabled")}
                              />
                              <div>
                                <h3 className="font-semibold">{item.label}</h3>
                                <p className="text-xs text-muted">
                                  {t("lastUpdated", {
                                    date: new Date(
                                      item.updatedAt,
                                    ).toLocaleDateString(),
                                  })}
                                  {item.updatedBy &&
                                    ` ${t("updatedBy", {
                                      name:
                                        item.updatedBy.name ??
                                        item.updatedBy.email ??
                                        t("unknown"),
                                    })}`}
                                </p>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="ghost"
                                isIconOnly
                                aria-label={t("aria.edit")}
                                onPress={() => openEditModal(item)}
                              >
                                <Edit size={18} />
                              </Button>
                              <Button
                                size="sm"
                                variant="danger-soft"
                                isIconOnly
                                aria-label={t("aria.delete")}
                                onPress={() => handleDelete(item.id)}
                              >
                                <Trash2 size={18} />
                              </Button>
                            </div>
                          </Card.Header>
                          <Card.Content>
                            <div
                              className="prose prose-sm dark:prose-invert max-w-none line-clamp-3"
                              dangerouslySetInnerHTML={{ __html: item.content }}
                            />
                          </Card.Content>
                        </Card>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>

        {localItems?.length === 0 && (
          <Card>
            <Card.Content className="text-center py-12">
              <p className="text-muted">{t("empty")}</p>
            </Card.Content>
          </Card>
        )}
      </div>

      <Modal.Backdrop
        isOpen={isModalOpen}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
      >
        <Modal.Container size="lg" scroll="inside">
          <Modal.Dialog className="sm:max-w-5xl">
            <Modal.Header>
              <Modal.Heading>
                {editingItem ? t("modal.editTitle") : t("modal.createTitle")}
              </Modal.Heading>
            </Modal.Header>
            <Modal.Body>
              <div className="space-y-4">
                <TextInputField
                  label={t("fields.label.label")}
                  placeholder={t("fields.label.placeholder")}
                  value={formData.label}
                  onChange={(value) =>
                    setFormData({ ...formData, label: value })
                  }
                  isRequired
                />

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    {t("fields.content")}
                  </label>
                  <RichTextEditor
                    content={formData.content}
                    onChange={(content) =>
                      setFormData({ ...formData, content })
                    }
                  />
                </div>

                <SwitchField
                  isSelected={formData.enabled}
                  onChange={(enabled) => setFormData({ ...formData, enabled })}
                >
                  {t("fields.enabled")}
                </SwitchField>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="ghost" onPress={closeModal}>
                <X size={18} />
                {t("actions.cancel")}
              </Button>
              <PendingButton
                onPress={handleSubmit}
                isPending={createMutation.isPending || updateMutation.isPending}
              >
                <Save size={18} />
                {editingItem ? t("actions.update") : t("actions.create")}
              </PendingButton>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </div>
  );
}

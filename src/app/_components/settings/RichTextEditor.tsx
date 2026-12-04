"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import { Button, ToggleButton } from "@heroui/react";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  Link2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Heading1,
  Heading2,
  Undo,
  Redo,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { LucideIcon } from "lucide-react";

interface RichTextEditorProps {
  content: string;
  onChange: (content: string) => void;
}

export default function RichTextEditor({
  content,
  onChange,
}: RichTextEditorProps) {
  const t = useTranslations("RichTextEditor");
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-accent underline cursor-pointer",
        },
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
    ],
    content,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-sm dark:prose-invert max-w-none min-h-[300px] p-4 focus:outline-none border border-separator rounded-lg",
      },
    },
  });

  if (!editor) {
    return null;
  }

  const setLink = () => {
    const url = window.prompt(t("enterUrl"));
    if (url) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  };

  const toolbarGroups: {
    id: string;
    label: string;
    icon: LucideIcon;
    isActive: boolean;
    onToggle: () => void;
  }[][] = [
    [
      {
        id: "bold",
        label: t("toolbar.bold"),
        icon: Bold,
        isActive: editor.isActive("bold"),
        onToggle: () => editor.chain().focus().toggleBold().run(),
      },
      {
        id: "italic",
        label: t("toolbar.italic"),
        icon: Italic,
        isActive: editor.isActive("italic"),
        onToggle: () => editor.chain().focus().toggleItalic().run(),
      },
      {
        id: "underline",
        label: t("toolbar.underline"),
        icon: UnderlineIcon,
        isActive: editor.isActive("underline"),
        onToggle: () => editor.chain().focus().toggleUnderline().run(),
      },
    ],
    [
      {
        id: "heading1",
        label: t("toolbar.heading1"),
        icon: Heading1,
        isActive: editor.isActive("heading", { level: 1 }),
        onToggle: () =>
          editor.chain().focus().toggleHeading({ level: 1 }).run(),
      },
      {
        id: "heading2",
        label: t("toolbar.heading2"),
        icon: Heading2,
        isActive: editor.isActive("heading", { level: 2 }),
        onToggle: () =>
          editor.chain().focus().toggleHeading({ level: 2 }).run(),
      },
    ],
    [
      {
        id: "bulletList",
        label: t("toolbar.bulletList"),
        icon: List,
        isActive: editor.isActive("bulletList"),
        onToggle: () => editor.chain().focus().toggleBulletList().run(),
      },
      {
        id: "orderedList",
        label: t("toolbar.orderedList"),
        icon: ListOrdered,
        isActive: editor.isActive("orderedList"),
        onToggle: () => editor.chain().focus().toggleOrderedList().run(),
      },
    ],
    [
      {
        id: "alignLeft",
        label: t("toolbar.alignLeft"),
        icon: AlignLeft,
        isActive: editor.isActive({ textAlign: "left" }),
        onToggle: () => editor.chain().focus().setTextAlign("left").run(),
      },
      {
        id: "alignCenter",
        label: t("toolbar.alignCenter"),
        icon: AlignCenter,
        isActive: editor.isActive({ textAlign: "center" }),
        onToggle: () => editor.chain().focus().setTextAlign("center").run(),
      },
      {
        id: "alignRight",
        label: t("toolbar.alignRight"),
        icon: AlignRight,
        isActive: editor.isActive({ textAlign: "right" }),
        onToggle: () => editor.chain().focus().setTextAlign("right").run(),
      },
    ],
    [
      {
        id: "link",
        label: t("toolbar.link"),
        icon: Link2,
        isActive: editor.isActive("link"),
        onToggle: setLink,
      },
    ],
  ];

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1 border border-separator rounded-lg p-2 bg-surface-secondary">
        {toolbarGroups.map((group) => (
          <div
            key={group.map((item) => item.id).join("-")}
            className="flex gap-1 border-r border-separator pr-1 mr-1"
          >
            {group.map(({ id, label, icon: Icon, isActive, onToggle }) => (
              <ToggleButton
                key={id}
                size="sm"
                variant="ghost"
                isIconOnly
                aria-label={label}
                isSelected={isActive}
                onChange={onToggle}
              >
                <Icon size={18} />
              </ToggleButton>
            ))}
          </div>
        ))}

        <Button
          size="sm"
          variant="ghost"
          isIconOnly
          aria-label={t("toolbar.undo")}
          onPress={() => editor.chain().focus().undo().run()}
          isDisabled={!editor.can().undo()}
        >
          <Undo size={18} />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          isIconOnly
          aria-label={t("toolbar.redo")}
          onPress={() => editor.chain().focus().redo().run()}
          isDisabled={!editor.can().redo()}
        >
          <Redo size={18} />
        </Button>
      </div>

      <EditorContent editor={editor} />
    </div>
  );
}

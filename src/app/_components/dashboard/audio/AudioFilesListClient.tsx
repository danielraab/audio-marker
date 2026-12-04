"use client";

import { useState, useMemo } from "react";
import { SearchField } from "@heroui/react";
import { PagePagination } from "~/app/_components/ui/PagePagination";
import { AudioListItem } from "./AudioListItem";
import { useTranslations } from "next-intl";

interface Audio {
  id: string;
  name: string;
  description?: string | null;
  originalFileName: string;
  createdAt: Date;
  markerCount: number;
  isPublic: boolean;
  listenCounter?: number;
  lastListenAt?: Date | null;
}

interface AudioFilesListClientProps {
  audios: Audio[];
}

const ITEMS_PER_PAGE = 10;

export function AudioFilesListClient({ audios }: AudioFilesListClientProps) {
  const t = useTranslations("AudioFilesList");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredAudios = useMemo(() => {
    if (!searchQuery.trim()) {
      return audios;
    }
    const query = searchQuery.toLowerCase();
    return audios.filter(
      (audio) =>
        audio.name.toLowerCase().includes(query) ||
        audio.originalFileName.toLowerCase().includes(query) ||
        (audio.description?.toLowerCase().includes(query) ?? false),
    );
  }, [audios, searchQuery]);

  const totalPages = Math.ceil(filteredAudios.length / ITEMS_PER_PAGE);

  const paginatedAudios = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredAudios.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredAudios, currentPage]);

  // Reset to page 1 when search changes
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-4">
      <SearchField
        aria-label={t("searchPlaceholder")}
        value={searchQuery}
        onChange={handleSearchChange}
        fullWidth
      >
        <SearchField.Group>
          <SearchField.SearchIcon />
          <SearchField.Input placeholder={t("searchPlaceholder")} />
          <SearchField.ClearButton />
        </SearchField.Group>
      </SearchField>

      {filteredAudios.length === 0 ? (
        <div className="flex items-center justify-center py-8">
          <p className="text-muted">
            {searchQuery ? t("noResults") : t("empty")}
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {paginatedAudios.map((audio) => (
              <AudioListItem key={audio.id} audio={audio} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center pt-4">
              <PagePagination
                total={totalPages}
                page={currentPage}
                onChange={setCurrentPage}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}

"use client";

import { Pagination } from "@heroui/react";
import { useTranslations } from "next-intl";

export type PageItem = number | "ellipsis-start" | "ellipsis-end";

const MAX_ITEMS_WITHOUT_ELLIPSIS = 7;

export function getPageItems(page: number, total: number): PageItem[] {
  if (total <= MAX_ITEMS_WITHOUT_ELLIPSIS) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const start = Math.max(2, page - 1);
  const end = Math.min(total - 1, page + 1);
  const items: PageItem[] = [1];
  if (start > 2) items.push("ellipsis-start");
  for (let current = start; current <= end; current++) items.push(current);
  if (end < total - 1) items.push("ellipsis-end");
  items.push(total);
  return items;
}

interface PagePaginationProps {
  page: number;
  total: number;
  onChange: (page: number) => void;
}

export function PagePagination({ page, total, onChange }: PagePaginationProps) {
  const t = useTranslations("Pagination");

  return (
    <Pagination>
      <Pagination.Content>
        <Pagination.Item>
          <Pagination.Previous
            aria-label={t("previous")}
            isDisabled={page <= 1}
            onPress={() => onChange(page - 1)}
          >
            <Pagination.PreviousIcon />
          </Pagination.Previous>
        </Pagination.Item>
        {getPageItems(page, total).map((item) =>
          typeof item === "number" ? (
            <Pagination.Item key={item}>
              <Pagination.Link
                isActive={item === page}
                aria-label={t("page", { page: item })}
                onPress={() => onChange(item)}
              >
                {item}
              </Pagination.Link>
            </Pagination.Item>
          ) : (
            <Pagination.Item key={item}>
              <Pagination.Ellipsis />
            </Pagination.Item>
          ),
        )}
        <Pagination.Item>
          <Pagination.Next
            aria-label={t("next")}
            isDisabled={page >= total}
            onPress={() => onChange(page + 1)}
          >
            <Pagination.NextIcon />
          </Pagination.Next>
        </Pagination.Item>
      </Pagination.Content>
    </Pagination>
  );
}

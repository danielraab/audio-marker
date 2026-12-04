import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import messages from "~/messages/en.json";
import { getPageItems, PagePagination } from "./PagePagination";

describe("getPageItems", () => {
  it("lists every page up to seven pages", () => {
    expect(getPageItems(1, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("collapses the end when on the first pages", () => {
    expect(getPageItems(2, 12)).toEqual([1, 2, 3, "ellipsis-end", 12]);
  });

  it("collapses both sides in the middle", () => {
    expect(getPageItems(6, 12)).toEqual([
      1,
      "ellipsis-start",
      5,
      6,
      7,
      "ellipsis-end",
      12,
    ]);
  });

  it("collapses the start when on the last pages", () => {
    expect(getPageItems(12, 12)).toEqual([1, "ellipsis-start", 11, 12]);
  });
});

function renderPagination(page: number, total: number, onChange = vi.fn()) {
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <PagePagination page={page} total={total} onChange={onChange} />
    </NextIntlClientProvider>,
  );
  return onChange;
}

describe("PagePagination", () => {
  it("marks the current page", () => {
    renderPagination(2, 3);

    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("disables previous on the first page and next on the last", () => {
    renderPagination(1, 1);

    expect(
      screen.getByRole("button", { name: "Previous page" }),
    ).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  });

  it("reports the chosen page", async () => {
    const onChange = renderPagination(2, 3);

    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    await userEvent.click(screen.getByRole("button", { name: "Page 1" }));

    expect(onChange.mock.calls).toEqual([[3], [1]]);
  });
});

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import messages from "~/messages/en.json";
import UserMenu from "./User";

type Session = { user: { email: string; isAdmin: boolean } } | null;
let session: Session = null;

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("~/lib/authClient", () => ({
  authClient: {
    useSession: () => ({ data: session, isPending: false }),
    signOut: vi.fn(),
  },
}));

function menu() {
  return (
    <NextIntlClientProvider locale="en" messages={messages}>
      <UserMenu />
    </NextIntlClientProvider>
  );
}

describe("UserMenu", () => {
  it("shows the sign-in item when the session ends while the menu is open", async () => {
    session = { user: { email: "owner@example.com", isAdmin: false } };
    const { rerender } = render(menu());
    await userEvent.click(screen.getByRole("button", { name: "User menu" }));
    await screen.findByRole("menuitem", { name: "Sign Out" });

    session = null;
    rerender(menu());

    expect(
      await screen.findByRole("menuitem", { name: "Sign In" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: "Sign Out" })).toBeNull();
  });
});

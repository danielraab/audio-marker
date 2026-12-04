import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PendingButton } from "./PendingButton";

describe("PendingButton", () => {
  it("shows a spinner and ignores presses while pending", async () => {
    const onPress = vi.fn();
    render(
      <PendingButton isPending onPress={onPress}>
        Save
      </PendingButton>,
    );

    const button = screen.getByRole("button", { name: /Save/ });
    expect(within(button).getByRole("status")).toBeInTheDocument();

    await userEvent.click(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it("calls onPress when not pending", async () => {
    const onPress = vi.fn();
    render(<PendingButton onPress={onPress}>Save</PendingButton>);

    const button = screen.getByRole("button", { name: "Save" });
    expect(within(button).queryByRole("status")).not.toBeInTheDocument();

    await userEvent.click(button);
    expect(onPress).toHaveBeenCalledOnce();
  });
});

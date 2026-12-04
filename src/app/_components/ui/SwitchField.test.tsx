import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SwitchField } from "./SwitchField";

describe("SwitchField", () => {
  it("uses the children as accessible name", () => {
    render(<SwitchField>Make public</SwitchField>);

    expect(
      screen.getByRole("switch", { name: "Make public" }),
    ).not.toBeChecked();
  });

  it("uses the aria-label without visible label", () => {
    render(<SwitchField aria-label="Enabled" isSelected />);

    expect(screen.getByRole("switch", { name: "Enabled" })).toBeChecked();
  });

  it("reports the new state", async () => {
    const onChange = vi.fn();
    render(<SwitchField onChange={onChange}>Autoplay</SwitchField>);

    await userEvent.click(screen.getByRole("switch", { name: "Autoplay" }));

    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("submits its value with a form name", () => {
    render(
      <form aria-label="settings">
        <SwitchField name="isPublic" defaultSelected>
          Public
        </SwitchField>
      </form>,
    );

    const form = screen.getByRole("form", { name: "settings" });
    expect(new FormData(form as HTMLFormElement).get("isPublic")).toBe("on");
  });
});

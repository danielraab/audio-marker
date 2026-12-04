import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TextInputField } from "./TextInputField";

describe("TextInputField", () => {
  it("associates the label with the input", () => {
    render(<TextInputField label="Name" placeholder="Your name" />);

    const input = screen.getByLabelText("Name");
    expect(input.tagName).toBe("INPUT");
    expect(input).toHaveAttribute("placeholder", "Your name");
  });

  it("renders a textarea when multiline", () => {
    render(<TextInputField label="Description" multiline rows={4} />);

    const textarea = screen.getByLabelText("Description");
    expect(textarea.tagName).toBe("TEXTAREA");
    expect(textarea).toHaveAttribute("rows", "4");
  });

  it("shows the description", () => {
    render(<TextInputField label="Name" description="Shown to listeners" />);

    expect(screen.getByLabelText("Name")).toHaveAccessibleDescription(
      "Shown to listeners",
    );
  });

  it("marks the field invalid and links the error message", () => {
    render(<TextInputField label="Email" errorMessage="Email is required" />);

    const input = screen.getByLabelText("Email");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Email is required");
  });

  it("is valid without an error message", () => {
    render(<TextInputField label="Email" />);

    expect(screen.getByLabelText("Email")).not.toHaveAttribute("aria-invalid");
  });

  it("reports the typed value", async () => {
    const onChange = vi.fn();
    render(<TextInputField label="Name" onChange={onChange} />);

    await userEvent.type(screen.getByLabelText("Name"), "Intro");

    expect(onChange).toHaveBeenLastCalledWith("Intro");
  });
});

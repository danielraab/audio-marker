import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SelectField } from "./SelectField";

const options = [
  { id: "7", label: "Last 7 days" },
  { id: "30", label: "Last 30 days" },
];

describe("SelectField", () => {
  it("shows the label and the selected option", () => {
    render(
      <SelectField
        label="Period"
        options={options}
        value="7"
        onChange={vi.fn()}
      />,
    );

    const trigger = screen.getByRole("button", { name: /Period/ });
    expect(trigger).toHaveTextContent("Last 7 days");
  });

  it("uses the aria-label when there is no visible label", () => {
    render(
      <SelectField
        aria-label="Time range"
        options={options}
        value="30"
        onChange={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("button", { name: /Time range/ }),
    ).toHaveTextContent("Last 30 days");
  });

  it("calls onChange with the key of the chosen option", async () => {
    const onChange = vi.fn();
    render(
      <SelectField
        label="Period"
        options={options}
        value="7"
        onChange={onChange}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: /Period/ }));
    await userEvent.click(
      await screen.findByRole("option", { name: "Last 30 days" }),
    );

    expect(onChange).toHaveBeenCalledWith("30");
  });
});

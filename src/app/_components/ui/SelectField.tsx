"use client";

import { Label, ListBox, Select } from "@heroui/react";

export interface SelectFieldOption {
  id: string;
  label: string;
}

type SelectFieldProps = {
  options: SelectFieldOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
} & (
  | { label: string; "aria-label"?: never }
  | { label?: never; "aria-label": string }
);

export function SelectField({
  options,
  value,
  onChange,
  className,
  label,
  "aria-label": ariaLabel,
}: SelectFieldProps) {
  return (
    <Select
      className={className}
      aria-label={ariaLabel}
      value={value}
      onChange={(key) => {
        if (key !== null) onChange(String(key));
      }}
    >
      {label && <Label>{label}</Label>}
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {options.map((option) => (
            <ListBox.Item
              key={option.id}
              id={option.id}
              textValue={option.label}
            >
              {option.label}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}

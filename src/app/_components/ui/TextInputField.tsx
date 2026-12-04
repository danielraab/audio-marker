"use client";

import {
  Description,
  FieldError,
  Input,
  Label,
  TextArea,
  TextField,
  type TextFieldProps,
} from "@heroui/react";

type TextInputFieldProps = Omit<TextFieldProps, "children" | "isInvalid"> & {
  label: string;
  placeholder?: string;
  description?: string;
  errorMessage?: string;
  multiline?: boolean;
  rows?: number;
  inputClassName?: string;
};

export function TextInputField({
  label,
  placeholder,
  description,
  errorMessage,
  multiline = false,
  rows = 3,
  inputClassName,
  fullWidth = true,
  ...textFieldProps
}: TextInputFieldProps) {
  return (
    <TextField
      {...textFieldProps}
      fullWidth={fullWidth}
      isInvalid={!!errorMessage}
    >
      <Label>{label}</Label>
      {multiline ? (
        <TextArea
          placeholder={placeholder}
          rows={rows}
          className={inputClassName}
        />
      ) : (
        <Input placeholder={placeholder} className={inputClassName} />
      )}
      {description && <Description>{description}</Description>}
      <FieldError>{errorMessage}</FieldError>
    </TextField>
  );
}

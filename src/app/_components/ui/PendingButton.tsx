"use client";

import { Button, type ButtonProps, Spinner } from "@heroui/react";
import type { ReactNode } from "react";

type PendingButtonProps = Omit<ButtonProps, "children"> & {
  children: ReactNode;
};

export function PendingButton({
  children,
  ...buttonProps
}: PendingButtonProps) {
  return (
    <Button {...buttonProps}>
      {({ isPending }) => (
        <>
          {isPending && <Spinner color="current" size="sm" />}
          {children}
        </>
      )}
    </Button>
  );
}

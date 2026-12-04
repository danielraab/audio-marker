"use client";

import { Switch, type SwitchProps } from "@heroui/react";
import type { ReactNode } from "react";

type SwitchFieldProps = Omit<SwitchProps, "children"> &
  (
    | { children: ReactNode; "aria-label"?: string }
    | { children?: never; "aria-label": string }
  );

export function SwitchField({ children, ...switchProps }: SwitchFieldProps) {
  return (
    <Switch {...switchProps}>
      <Switch.Content>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        {children}
      </Switch.Content>
    </Switch>
  );
}

"use client";

import { useId, type ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = ComponentProps<typeof Input> & { label: string; error?: string };

// Associate validation feedback with its input in both reading directions.
export function LabeledInput({ label, error, id, ...props }: Props) {
  const generated = useId();
  const fieldId = id ?? generated;
  const description = [props["aria-describedby"], error && fieldId + "-error"]
    .filter(Boolean)
    .join(" ");
  return (
    <div className="grid gap-2 text-start">
      <Label htmlFor={fieldId}>{label}</Label>
      <Input
        {...props}
        id={fieldId}
        aria-invalid={error ? true : props["aria-invalid"]}
        aria-describedby={description || undefined}
      />
      {error && (
        <p id={fieldId + "-error"} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

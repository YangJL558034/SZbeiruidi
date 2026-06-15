"use client";

import { useFormStatus } from "react-dom";
import { Button, type ButtonProps } from "@/components/ui/button";

export function AdminSubmitButton({
  children,
  pendingText = "正在保存...",
  className = "",
  ...props
}: ButtonProps & { pendingText?: string }) {
  const { pending } = useFormStatus();

  return (
    <Button
      {...props}
      className={`admin-save-button ${pending ? "is-saving" : ""} ${className}`}
      disabled={pending || props.disabled}
      type="submit"
    >
      <span className="admin-save-spinner" aria-hidden="true" />
      <span>{pending ? pendingText : children}</span>
    </Button>
  );
}

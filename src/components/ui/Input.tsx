"use client";

import {
  useState,
  type InputHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { Eye, EyeOff } from "lucide-react";
import { FIELD_CONTROL_CLASS } from "./FormField";

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

/**
 * Standard themed text/email/tel input control.
 */
export function TextInput({
  hasError = false,
  className = "",
  ...props
}: TextInputProps) {
  const errorBorder = hasError ? "border-danger-border focus:border-brand" : "";
  return (
    <input
      className={`${FIELD_CONTROL_CLASS} ${errorBorder} ${className}`}
      {...props}
    />
  );
}

export interface PasswordInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  hasError?: boolean;
  showLabel?: string;
  hideLabel?: string;
}

/**
 * Password input with an integrated visibility toggle button.
 */
export function PasswordInput({
  hasError = false,
  showLabel = "Show password",
  hideLabel = "Hide password",
  className = "",
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <TextInput
        type={visible ? "text" : "password"}
        hasError={hasError}
        className={`pr-10 ${className}`}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? hideLabel : showLabel}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink transition-colors cursor-pointer"
      >
        {visible ? (
          <EyeOff className="w-4 h-4" strokeWidth={1.8} />
        ) : (
          <Eye className="w-4 h-4" strokeWidth={1.8} />
        )}
      </button>
    </div>
  );
}

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

/**
 * Standard themed multiline textarea control.
 */
export function Textarea({
  hasError = false,
  className = "",
  rows = 3,
  ...props
}: TextareaProps) {
  const errorBorder = hasError ? "border-danger-border focus:border-brand" : "";
  return (
    <textarea
      rows={rows}
      className={`${FIELD_CONTROL_CLASS} h-auto py-2.5 leading-relaxed ${errorBorder} ${className}`}
      {...props}
    />
  );
}


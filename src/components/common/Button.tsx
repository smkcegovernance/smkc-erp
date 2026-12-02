import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./ui.module.css";

export type ButtonVariant = "primary" | "secondary" | "outline";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  fullWidth?: boolean;
  children: ReactNode;
}

const VARIANT_CLASS: Record<ButtonVariant, string | undefined> = {
  primary: styles.btnPrimary,
  secondary: styles.btnSecondary,
  outline: styles.btnOutline,
};

export function Button({
  variant = "primary",
  fullWidth = false,
  className = "",
  disabled,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  const classes = [
    styles.btn,
    VARIANT_CLASS[variant],
    fullWidth ? styles.btnFullWidth : "",
    disabled ? styles.btnDisabled : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} disabled={disabled} className={classes} {...props}>
      {children}
    </button>
  );
}

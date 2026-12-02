import Image from "next/image";
import styles from "./SmkcLogo.module.css";

export type SmkcLogoVariant =
  | "header"
  | "mobile"
  | "admin-login"
  | "admin-sidebar";

interface SmkcLogoProps {
  variant?: SmkcLogoVariant;
  alt: string;
  priority?: boolean;
}

/**
 * Renders the unmodified official 725x725 transparent SMKC municipal emblem
 * inside context-appropriate circular sizing without distorting aspect ratio.
 */
export function SmkcLogo({
  variant = "header",
  alt,
  priority = false,
}: SmkcLogoProps) {
  return (
    <span className={`${styles.logoFrame ?? ""} ${styles[variant] ?? ""}`.trim()}>
      <Image
        src="/logos/smkc-logo.png"
        alt={alt}
        width={725}
        height={725}
        priority={priority}
        className={styles.logoImage}
      />
    </span>
  );
}

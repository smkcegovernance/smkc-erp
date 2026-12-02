import type { ReactNode } from "react";
import styles from "./ui.module.css";

interface CardProps {
  elevated?: boolean;
  className?: string;
  children: ReactNode;
}

export function Card({ elevated = false, className = "", children }: CardProps) {
  const classes = [
    elevated ? styles.cardElevated : styles.card,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <section className={classes}>{children}</section>;
}

interface CardHeaderProps {
  title: string;
  badge?: ReactNode;
}

export function CardHeader({ title, badge }: CardHeaderProps) {
  return (
    <div className={styles.cardHeader}>
      <h2 className={styles.cardTitle}>{title}</h2>
      {badge}
    </div>
  );
}

import styles from "./AdminPortal.module.css";

interface DashboardMetricCardProps {
  label: string;
  value: string;
  subnote?: string;
  accent?: "red" | "gold";
}

export function DashboardMetricCard({
  label,
  value,
  subnote,
  accent = "red",
}: DashboardMetricCardProps) {
  return (
    <article
      className={`${styles.metricCard} ${
        accent === "gold" ? styles.metricCardGold : ""
      }`.trim()}
    >
      <p className={styles.metricLabel}>{label}</p>
      <p className={styles.metricValue}>{value}</p>
      {subnote ? <p className={styles.metricSubnote}>{subnote}</p> : null}
    </article>
  );
}

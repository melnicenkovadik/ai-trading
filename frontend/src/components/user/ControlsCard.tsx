import styles from "@/styles/Home.module.css";

type ControlsCardProps = {
  onStart: () => void;
  onStop: () => void;
  onRefresh: () => void;
  isActive: boolean | null;
};

export const ControlsCard = ({
  onStart,
  onStop,
  onRefresh,
  isActive
}: ControlsCardProps) => {
  const statusLabel =
    isActive === null ? "Status: Unknown" : isActive ? "Status: Running" : "Status: Stopped";
  const statusClass =
    isActive === null
      ? styles.statusUnknown
      : isActive
        ? styles.statusActive
        : styles.statusInactive;
  const isStartDisabled = isActive === true;
  const isStopDisabled = isActive === false;

  return (
    <section className={styles.card}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>Step 5: Start Bot</h2>
        <span className={styles.stepBadge}>Step 5</span>
      </div>
      <p className={styles.helper}>
        Start or stop the bot. In dry run mode, trades are simulated only.
      </p>
      <div className={styles.buttonGroup}>
        <button className={styles.button} onClick={onStart} disabled={isStartDisabled}>
          Start
        </button>
        <button
          className={`${styles.button} ${styles.buttonSecondary}`}
          onClick={onStop}
          disabled={isStopDisabled}
        >
          Stop
        </button>
        <button className={`${styles.button} ${styles.buttonSecondary}`} onClick={onRefresh}>
          Refresh status
        </button>
      </div>
      <span className={`${styles.statusPill} ${statusClass}`}>{statusLabel}</span>
      <span className={styles.muted}>
        Real swaps require Base mainnet and dry run disabled.
      </span>
    </section>
  );
};

import styles from "@/styles/Home.module.css";
import { VaultStatus } from "@/types/trading";

type StatusCardProps = {
  status: VaultStatus | null;
  tokenLabel: (address: string) => string;
  formatBalance: (token: string, raw: string) => string;
};

export const StatusCard = ({ status, tokenLabel, formatBalance }: StatusCardProps) => {
  const isActive = status?.active ?? false;

  return (
    <section className={styles.card}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>Vault Status</h2>
        <span className={`${styles.statusPill} ${isActive ? styles.statusActive : styles.statusInactive}`}>
          {isActive ? "🟢 Active" : "⚫ Inactive"}
        </span>
      </div>

      {!status && (
        <div className={styles.infoBox}>
          <span className={styles.infoIcon}>ℹ️</span>
          <p className={styles.infoText}>
            Create a vault and start trading to see status updates here.
          </p>
        </div>
      )}

      {status && (
        <>
          <div className={styles.statusGrid}>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Selling</span>
              <span className={styles.statusValue}>
                {status.tokenIn ? tokenLabel(status.tokenIn) : "Not configured"}
              </span>
            </div>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Buying</span>
              <span className={styles.statusValue}>
                {status.tokenOut ? tokenLabel(status.tokenOut) : "Not configured"}
              </span>
            </div>
          </div>

          {status.balances && status.balances.length > 0 && (
            <>
              <div className={styles.divider} />
              <h3 className={styles.subsectionTitle}>Vault Balances</h3>
              <div className={styles.balanceList}>
                {status.balances.map((item) => (
                  <div className={styles.balanceRow} key={item.token}>
                    <span className={styles.balanceLabel}>{tokenLabel(item.token)}</span>
                    <span className={styles.balanceValue}>{formatBalance(item.token, item.balance)}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {status.lastTrade && (
            <>
              <div className={styles.divider} />
              <h3 className={styles.subsectionTitle}>Last Trade</h3>
              <div className={styles.statusBox}>
                <div className={styles.statusItem}>
                  <span className={styles.statusLabel}>Time</span>
                  <span className={styles.statusValue}>
                    {new Date(status.lastTrade.executedAt).toLocaleString()}
                  </span>
                </div>
                <div className={styles.statusItem}>
                  <span className={styles.statusLabel}>Type</span>
                  <span className={styles.statusValue}>
                    {status.lastTrade.simulated ? "🧪 Simulated" : "✅ Executed"}
                  </span>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
};

import styles from "@/styles/Dashboard.module.css";
import { HistoryRow } from "@/types/trading";

type HistoryTableProps = {
  rows: HistoryRow[];
  tokenLabel: (address: string) => string;
};

export const HistoryTable = ({ rows, tokenLabel }: HistoryTableProps) => {
  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>Trade History</h2>
      </div>
      <div className={styles.panelContent}>
        {rows.length === 0 ? (
          <div className={styles.infoBox}>
            <span className={styles.infoIcon}>ℹ️</span>
            <span>No trades executed yet. Start trading to see history.</span>
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Pair</th>
                  <th>Amount In</th>
                  <th>Min Out</th>
                  <th>Status</th>
                  <th>Tx</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.executedAt}>
                    <td>{new Date(row.executedAt).toLocaleString()}</td>
                    <td>
                      {tokenLabel(row.tokenIn)} → {tokenLabel(row.tokenOut)}
                    </td>
                    <td>{row.amountIn}</td>
                    <td>{row.minAmountOut}</td>
                    <td>
                      <span
                        className={`${styles.statusBadge} ${row.simulated ? styles.statusBadgeSimulated : styles.statusBadgeExecuted}`}
                      >
                        {row.simulated ? "🧪 Simulated" : "✅ Executed"}
                      </span>
                    </td>
                    <td>
                      {row.transactionHash ? (
                        <a
                          href={`https://sepolia.basescan.org/tx/${row.transactionHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.txLink}
                        >
                          {row.transactionHash.slice(0, 6)}...{row.transactionHash.slice(-4)}
                        </a>
                      ) : (
                        "-"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

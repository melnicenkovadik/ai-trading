import styles from "@/styles/Dashboard.module.css";
import { TokenOption } from "@/types/trading";

type TradingPanelProps = {
  vaultAddress: string;
  tokenOptions: TokenOption[];
  tradeTokenIn: string;
  tradeTokenOut: string;
  tradeAmount: string;
  tradeMinOut: string;
  onTokenIn: (value: string) => void;
  onTokenOut: (value: string) => void;
  onAmount: (value: string) => void;
  onMinOut: (value: string) => void;
  onStart: () => void;
  onStop: () => void;
  isActive: boolean | null;
};

export const TradingPanel = ({
  vaultAddress,
  tokenOptions,
  tradeTokenIn,
  tradeTokenOut,
  tradeAmount,
  tradeMinOut,
  onTokenIn,
  onTokenOut,
  onAmount,
  onMinOut,
  onStart,
  onStop,
  isActive
}: TradingPanelProps) => {
  const hasVault = vaultAddress.length > 0;

  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>Trading Controls</h2>
        <div className={`${styles.botStatus} ${isActive ? styles.botStatusActive : styles.botStatusInactive}`}>
          <span className={styles.botStatusDot} />
          {isActive === null ? "Unknown" : isActive ? "Bot Active" : "Bot Stopped"}
        </div>
      </div>

      {!hasVault && (
        <div className={styles.warningBox}>
          <span className={styles.warningIcon}>⚠️</span>
          <span>Create a vault first to enable trading</span>
        </div>
      )}

      <div className={styles.panelContent}>
        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Trading Pair</label>
          <div className={styles.formRow}>
            <select
              className={styles.formSelect}
              value={tradeTokenIn}
              onChange={(e) => onTokenIn(e.target.value)}
              disabled={!hasVault}
            >
              {tokenOptions.map((option) => (
                <option key={option.address} value={option.address}>
                  {option.label}
                </option>
              ))}
            </select>
            <span className={styles.formArrow}>→</span>
            <select
              className={styles.formSelect}
              value={tradeTokenOut}
              onChange={(e) => onTokenOut(e.target.value)}
              disabled={!hasVault}
            >
              {tokenOptions.map((option) => (
                <option key={option.address} value={option.address}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Trade Amount</label>
          <input
            className={styles.formInput}
            type="number"
            step="0.001"
            value={tradeAmount}
            onChange={(e) => onAmount(e.target.value)}
            placeholder="1.0"
            disabled={!hasVault}
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Min Amount Out (Slippage Protection)</label>
          <input
            className={styles.formInput}
            type="number"
            step="0.001"
            value={tradeMinOut}
            onChange={(e) => onMinOut(e.target.value)}
            placeholder="0.95"
            disabled={!hasVault}
          />
        </div>

        <div className={styles.buttonGroup}>
          <button
            className={`${styles.button} ${styles.buttonPrimary}`}
            onClick={onStart}
            disabled={!hasVault || isActive === true}
          >
            <span className={styles.buttonIcon}>▶️</span>
            Start Trading
          </button>
          <button
            className={`${styles.button} ${styles.buttonDanger}`}
            onClick={onStop}
            disabled={!hasVault || isActive === false}
          >
            <span className={styles.buttonIcon}>⏸️</span>
            Stop Trading
          </button>
        </div>

        <div className={styles.infoBox}>
          <span className={styles.infoIcon}>ℹ️</span>
          <span>Strategy: Mean Reversion (AI-Powered)</span>
        </div>
      </div>
    </div>
  );
};

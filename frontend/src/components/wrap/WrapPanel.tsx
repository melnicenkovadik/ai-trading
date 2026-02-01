import styles from "@/styles/Dashboard.module.css";

type WrapPanelProps = {
  wrapAmount: string;
  ethBalance: string;
  onWrapAmount: (value: string) => void;
  onWrap: () => void;
  onUnwrap: () => void;
};

export const WrapPanel = ({
  wrapAmount,
  ethBalance,
  onWrapAmount,
  onWrap,
  onUnwrap
}: WrapPanelProps) => {
  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>Wrap ETH</h2>
      </div>
      <div className={styles.panelContent}>
        <div className={styles.infoBox}>
          <span className={styles.infoIcon}>ℹ️</span>
          <span>Convert ETH to WETH to use it in vault deposits and trading.</span>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Amount (ETH)</label>
          <div className={styles.inputWithButton}>
            <input
              className={styles.formInput}
              type="number"
              step="0.001"
              value={wrapAmount}
              onChange={(event) => onWrapAmount(event.target.value)}
              placeholder="0.01"
            />
            <button
              className={styles.maxButton}
              type="button"
              onClick={() => onWrapAmount(ethBalance || "0")}
            >
              Max
            </button>
          </div>
          <div className={styles.inputHint}>Wallet ETH: {ethBalance || "0"}</div>
        </div>

        <div className={styles.buttonGroup}>
          <button className={`${styles.button} ${styles.buttonPrimary}`} onClick={onWrap}>
            Wrap ETH → WETH
          </button>
          <button className={`${styles.button} ${styles.buttonSecondary}`} onClick={onUnwrap}>
            Unwrap WETH → ETH
          </button>
        </div>
      </div>
    </div>
  );
};

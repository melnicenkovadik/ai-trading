import styles from "@/styles/Home.module.css";

type TestControlsCardProps = {
  dryRun: boolean;
  vaultAddress: string;
  tokenIn: string;
  tokenOut: string;
  amountIn: string;
  minAmountOut: string;
  onDryRun: (value: boolean) => void;
  onVaultAddress: (value: string) => void;
  onTokenIn: (value: string) => void;
  onTokenOut: (value: string) => void;
  onAmountIn: (value: string) => void;
  onMinAmountOut: (value: string) => void;
  onStart: () => void;
  onStop: () => void;
  onRefresh: () => void;
};

export const TestControlsCard = ({
  dryRun,
  vaultAddress,
  tokenIn,
  tokenOut,
  amountIn,
  minAmountOut,
  onDryRun,
  onVaultAddress,
  onTokenIn,
  onTokenOut,
  onAmountIn,
  onMinAmountOut,
  onStart,
  onStop,
  onRefresh
}: TestControlsCardProps) => {
  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>Test Controls</h2>
      <p className={styles.helper}>
        Advanced controls for testing. These use base units and raw addresses.
      </p>
      <label className={styles.inline}>
        <input
          type="checkbox"
          checked={dryRun}
          onChange={(event) => onDryRun(event.target.checked)}
        />
        Dry run enabled
      </label>
      <div className={styles.row}>
        <span className={styles.label}>Vault Address</span>
        <input
          className={styles.input}
          value={vaultAddress}
          onChange={(event) => onVaultAddress(event.target.value)}
          placeholder="0x..."
        />
      </div>
      <div className={styles.row}>
        <span className={styles.label}>Token In Address</span>
        <input
          className={styles.input}
          value={tokenIn}
          onChange={(event) => onTokenIn(event.target.value)}
          placeholder="0x..."
        />
      </div>
      <div className={styles.row}>
        <span className={styles.label}>Token Out Address</span>
        <input
          className={styles.input}
          value={tokenOut}
          onChange={(event) => onTokenOut(event.target.value)}
          placeholder="0x..."
        />
      </div>
      <div className={styles.row}>
        <span className={styles.label}>Amount In (base units)</span>
        <input
          className={styles.input}
          value={amountIn}
          onChange={(event) => onAmountIn(event.target.value)}
          placeholder="1000000"
        />
      </div>
      <div className={styles.row}>
        <span className={styles.label}>Min Amount Out (base units)</span>
        <input
          className={styles.input}
          value={minAmountOut}
          onChange={(event) => onMinAmountOut(event.target.value)}
          placeholder="1"
        />
      </div>
      <div className={styles.buttonGroup}>
        <button className={styles.button} onClick={onStart}>
          Start
        </button>
        <button className={`${styles.button} ${styles.buttonSecondary}`} onClick={onStop}>
          Stop
        </button>
        <button className={`${styles.button} ${styles.buttonSecondary}`} onClick={onRefresh}>
          Refresh status
        </button>
      </div>
    </section>
  );
};

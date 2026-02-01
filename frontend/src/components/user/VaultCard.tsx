import styles from "@/styles/Home.module.css";

type VaultCardProps = {
  vaultAddress: string;
  onChange: (value: string) => void;
  onCreate: () => void;
};

export const VaultCard = ({ vaultAddress, onChange, onCreate }: VaultCardProps) => {
  const hasVault = vaultAddress.length > 0;

  return (
    <section className={styles.card}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>Step 2: Your Trading Vault</h2>
        <span className={styles.stepBadge}>Step 2</span>
      </div>

      {!hasVault && (
        <div className={styles.infoBox}>
          <span className={styles.infoIcon}>🔒</span>
          <p className={styles.infoText}>
            Create a secure vault contract. You remain the sole owner and can withdraw funds anytime.
          </p>
        </div>
      )}

      {hasVault && (
        <div className={styles.successBox}>
          <span className={styles.successIcon}>✓</span>
          <p className={styles.successText}>Vault is ready. You have full control of your funds.</p>
        </div>
      )}

      <div className={styles.buttonGroup}>
        {!hasVault ? (
          <button className={styles.button} onClick={onCreate}>
            Create New Vault
          </button>
        ) : (
          <button className={`${styles.button} ${styles.buttonSuccess}`} disabled>
            ✓ Vault Created
          </button>
        )}
      </div>

      <div className={styles.row}>
        <span className={styles.label}>Vault Contract Address</span>
        <input
          className={styles.input}
          value={vaultAddress}
          onChange={(event) => onChange(event.target.value)}
          placeholder="0x... (or create new)"
        />
      </div>

      {hasVault && (
        <div className={styles.row}>
          <code className={styles.addressText}>
            {vaultAddress.slice(0, 6)}...{vaultAddress.slice(-4)}
          </code>
        </div>
      )}
    </section>
  );
};

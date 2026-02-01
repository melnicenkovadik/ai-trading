import styles from "@/styles/Home.module.css";
import { WalletBalance } from "@/types/trading";
import { env } from "@/lib/env";

type WalletCardProps = {
  walletAddress: string;
  chainId: number | null;
  balances: WalletBalance[];
  onConnect: () => void;
  onSwitchNetwork: () => void;
  onRefreshBalances: () => void;
};

export const WalletCard = ({
  walletAddress,
  chainId,
  balances,
  onConnect,
  onSwitchNetwork,
  onRefreshBalances
}: WalletCardProps) => {
  const isConnected = !!walletAddress;
  const isCorrectNetwork = chainId === env.chainId;
  const showNetworkWarning = isConnected && !isCorrectNetwork;

  return (
    <section className={styles.card}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>Step 1: Connect Wallet</h2>
        <span className={styles.stepBadge}>Step 1</span>
      </div>

      {!isConnected && (
        <div className={styles.infoBox}>
          <span className={styles.infoIcon}>💡</span>
          <p className={styles.infoText}>
            Connect your MetaMask wallet to get started. Your wallet will own the trading vault.
          </p>
        </div>
      )}

      {showNetworkWarning && (
        <div className={styles.warningBox}>
          <span className={styles.warningIcon}>⚠️</span>
          <p className={styles.warningText}>
            Wrong network detected. Please switch to Base Sepolia (Chain ID: {env.chainId})
          </p>
        </div>
      )}

      {isConnected && isCorrectNetwork && (
        <div className={styles.successBox}>
          <span className={styles.successIcon}>✓</span>
          <p className={styles.successText}>
            Wallet connected to {chainId === 84532 ? "Base Sepolia" : `Chain ${chainId}`}
          </p>
        </div>
      )}

      <div className={styles.buttonGroup}>
        {!isConnected ? (
          <button className={styles.button} onClick={onConnect}>
            Connect Wallet
          </button>
        ) : (
          <>
            <button
              className={`${styles.button} ${isCorrectNetwork ? styles.buttonSuccess : styles.buttonWarning}`}
              disabled={isCorrectNetwork}
            >
              {isCorrectNetwork ? "✓ Connected" : "⚠️ Wrong Network"}
            </button>
            {!isCorrectNetwork && (
              <button className={styles.button} onClick={onSwitchNetwork}>
                Switch to Base Sepolia
              </button>
            )}
            <button
              className={`${styles.button} ${styles.buttonSecondary}`}
              onClick={onRefreshBalances}
            >
              Refresh Balances
            </button>
          </>
        )}
      </div>

      {isConnected && (
        <>
          <div className={styles.divider} />
          <div className={styles.infoRow}>
            <span className={styles.label}>Wallet Address</span>
            <code className={styles.addressText}>
              {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
            </code>
          </div>
          <div className={styles.divider} />
          <div className={styles.balanceList}>
            {balances.length === 0 ? (
              <div className={styles.muted}>Click "Refresh Balances" to load your token balances.</div>
            ) : (
              balances.map((item) => (
                <div className={styles.balanceRow} key={item.label}>
                  <span className={styles.balanceLabel}>{item.label}</span>
                  <span className={styles.balanceValue}>{item.balance}</span>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </section>
  );
};

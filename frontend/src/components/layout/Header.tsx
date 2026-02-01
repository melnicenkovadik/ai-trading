import { useRouter } from "next/router";
import styles from "@/styles/Layout.module.css";
import { env } from "@/lib/env";

type HeaderProps = {
  walletAddress: string;
  chainId: number | null;
  isCorrectNetwork: boolean;
  vaultAddress: string;
  onConnect: () => void;
  onSwitchNetwork: () => void;
};

export const Header = ({
  walletAddress,
  chainId,
  isCorrectNetwork,
  vaultAddress,
  onConnect,
  onSwitchNetwork
}: HeaderProps) => {
  const router = useRouter();
  const isConnected = !!walletAddress;
  const hasVault = vaultAddress.length > 0;
  const networkName =
    chainId === 84532
      ? "Base Sepolia"
      : chainId === 8453
        ? "Base Mainnet"
        : chainId
          ? `Chain ${chainId}`
          : "Not connected";

  return (
    <header className={styles.header}>
      <div className={styles.headerLeft}>
        <h1 className={styles.headerTitle}>
          {router.pathname === "/wrap" ? "Wrap ETH" : "Dashboard"}
        </h1>
        <div className={styles.breadcrumb}>
          <span>Home</span>
          <span className={styles.breadcrumbSeparator}>/</span>
          <span className={styles.breadcrumbCurrent}>
            {router.pathname === "/wrap" ? "Wrap" : "Trading"}
          </span>
        </div>
      </div>

      <div className={styles.headerRight}>
        <div className={styles.networkBadge}>
          <span
            className={`${styles.networkStatus} ${isCorrectNetwork ? styles.networkStatusSuccess : styles.networkStatusError}`}
          />
          <span className={styles.networkName}>{networkName}</span>
        </div>

        {hasVault && (
          <div className={styles.vaultBadge}>
            <span className={styles.vaultBadgeLabel}>Vault</span>
            <span className={styles.vaultBadgeValue}>
              {vaultAddress.slice(0, 6)}...{vaultAddress.slice(-4)}
            </span>
          </div>
        )}

        {!isConnected ? (
          <button className={styles.connectButton} onClick={onConnect}>
            <span className={styles.connectIcon}>🔗</span>
            Connect Wallet
          </button>
        ) : (
          <>
            {!isCorrectNetwork && (
              <button className={styles.switchButton} onClick={onSwitchNetwork}>
                Switch to Base Sepolia
              </button>
            )}
            <div className={styles.walletInfo}>
              <div className={styles.walletAddress}>
                <span className={styles.walletIcon}>👛</span>
                <span className={styles.walletText}>
                  {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </header>
  );
};

import styles from "@/styles/Dashboard.module.css";

type StatsOverviewProps = {
  walletBalances: { label: string; balance: string }[];
  vaultBalances: { token: string; balance: string }[];
  tokenLabel: (address: string) => string;
  formatBalance: (token: string, raw: string) => string;
  vaultAddress: string;
  onRefreshWallet: () => void;
  onRefreshVault: () => void;
};

export const StatsOverview = ({
  walletBalances,
  vaultBalances,
  tokenLabel,
  formatBalance,
  vaultAddress,
  onRefreshWallet,
  onRefreshVault
}: StatsOverviewProps) => {
  const walletDisplay =
    walletBalances.length > 0
      ? walletBalances.map((b) => `${b.label}: ${b.balance}`).join(" | ")
      : "Connect wallet";

  const hasVault = vaultAddress.length > 0;
  const vaultShort = hasVault
    ? `${vaultAddress.slice(0, 6)}...${vaultAddress.slice(-4)}`
    : null;
  const vaultDisplay =
    vaultBalances.length > 0
      ? vaultBalances
          .map((b) => `${tokenLabel(b.token)}: ${formatBalance(b.token, b.balance)}`)
          .join(" | ")
      : hasVault
        ? "Vault active"
        : "No vault";
  const vaultDetail = hasVault
    ? [`Vault: ${vaultShort}`, vaultBalances.length > 0 ? `${vaultBalances.length} tokens` : "Syncing balances"]
        .filter(Boolean)
        .join(" • ")
    : null;

  const stats = [
    {
      label: "Wallet Balance",
      value: walletDisplay,
      change: null,
      icon: "👛",
      detail: walletBalances.length > 0 ? `${walletBalances.length} tokens` : null,
      onRefresh: onRefreshWallet
    },
    {
      label: "Vault Balance",
      value: vaultDisplay,
      change: null,
      icon: "🔒",
      detail: vaultDetail,
      onRefresh: onRefreshVault
    },
    {
      label: "Today's P&L",
      value: "+0.00%",
      change: "+0.00%",
      icon: "📈",
      detail: null,
      onRefresh: undefined
    },
    {
      label: "Active Strategies",
      value: "1",
      change: null,
      icon: "🤖",
      detail: "Mean Reversion",
      onRefresh: undefined
    }
  ];

  return (
    <div className={styles.statsGrid}>
      {stats.map((stat, index) => (
        <div key={index} className={styles.statCard}>
          <div className={styles.statIcon}>{stat.icon}</div>
          <div className={styles.statContent}>
            <div className={styles.statHeader}>
              <div className={styles.statLabel}>{stat.label}</div>
              {stat.onRefresh && (
                <button className={styles.statRefresh} onClick={stat.onRefresh} type="button">
                  🔄
                </button>
              )}
            </div>
            <div className={styles.statValue}>{stat.value}</div>
            {stat.detail && <div className={styles.statDetail}>{stat.detail}</div>}
            {stat.change && (
              <div
                className={`${styles.statChange} ${stat.change.startsWith("+") ? styles.statChangePositive : styles.statChangeNegative}`}
              >
                {stat.change}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

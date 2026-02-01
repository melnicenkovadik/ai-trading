import { useEffect, useMemo, useState } from "react";
import styles from "@/styles/Dashboard.module.css";
import { normalizeAddress } from "@/lib/trading";
import { TokenOption, WalletBalance } from "@/types/trading";

type VaultManagerProps = {
  vaultAddress: string;
  vaults: string[];
  walletAddress: string;
  walletBalances: WalletBalance[];
  vaultBalances: { token: string; balance: string }[];
  vaultBalancesMap: Record<string, { token: string; balance: string }[]>;
  tokenLabel: (address: string) => string;
  formatBalance: (token: string, raw: string) => string;
  fundToken: string;
  fundAmount: string;
  tokenOptions: TokenOption[];
  onVaultAddress: (value: string) => void;
  onCreate: () => void;
  onRefreshVault: () => void;
  onFundToken: (value: string) => void;
  onFundAmount: (value: string) => void;
  onDeposit: () => void;
  onWithdraw: () => void;
};

export const VaultManager = ({
  vaultAddress,
  vaults,
  walletAddress,
  walletBalances,
  vaultBalances,
  vaultBalancesMap,
  tokenLabel,
  formatBalance,
  fundToken,
  fundAmount,
  tokenOptions,
  onVaultAddress,
  onCreate,
  onRefreshVault,
  onFundToken,
  onFundAmount,
  onDeposit,
  onWithdraw
}: VaultManagerProps) => {
  const hasVault = vaultAddress.length > 0;
  const [activeTab, setActiveTab] = useState<"deposit" | "withdraw">("deposit");
  const [hiddenVaults, setHiddenVaults] = useState<string[]>([]);
  const [showHidden, setShowHidden] = useState(false);

  useEffect(() => {
    if (!walletAddress) {
      setHiddenVaults([]);
      return;
    }
    const stored = localStorage.getItem(`ai_trader_hidden_vaults_${walletAddress.toLowerCase()}`);
    if (stored) {
      try {
        setHiddenVaults(JSON.parse(stored));
      } catch {
        setHiddenVaults([]);
      }
    }
  }, [walletAddress]);

  const persistHidden = (next: string[]) => {
    setHiddenVaults(next);
    if (walletAddress) {
      localStorage.setItem(`ai_trader_hidden_vaults_${walletAddress.toLowerCase()}`, JSON.stringify(next));
    }
  };

  const displayVaults = useMemo(() => {
    const baseList = vaults.includes(vaultAddress) || !vaultAddress
      ? vaults
      : [vaultAddress, ...vaults];
    if (showHidden) {
      return baseList;
    }
    const hiddenSet = new Set(hiddenVaults.map((item) => item.toLowerCase()));
    return baseList.filter((vault) => !hiddenSet.has(vault.toLowerCase()));
  }, [vaults, vaultAddress, hiddenVaults, showHidden]);

  const hideVault = (vault: string) => {
    if (hiddenVaults.find((item) => item.toLowerCase() === vault.toLowerCase())) {
      return;
    }
    persistHidden([...hiddenVaults, vault]);
  };

  const restoreVault = (vault: string) => {
    persistHidden(hiddenVaults.filter((item) => item.toLowerCase() !== vault.toLowerCase()));
  };

  const maxWalletBalance = useMemo(() => {
    if (!fundToken) {
      return "";
    }
    let token = fundToken;
    try {
      token = normalizeAddress(fundToken);
    } catch {
      return "";
    }
    const match = walletBalances.find((item) => item.token === token);
    return match?.balance ?? "";
  }, [fundToken, walletBalances]);

  const maxVaultBalance = useMemo(() => {
    if (!fundToken) {
      return "";
    }
    let token = fundToken;
    try {
      token = normalizeAddress(fundToken);
    } catch {
      return "";
    }
    const match = vaultBalances.find((item) => {
      try {
        return normalizeAddress(item.token) === token;
      } catch {
        return false;
      }
    });
    if (!match) {
      return "";
    }
    return formatBalance(match.token, match.balance);
  }, [fundToken, vaultBalances, formatBalance]);

  const vaultBalancesText = (vault: string) => {
    let key = vault;
    try {
      key = normalizeAddress(vault);
    } catch {
      key = vault;
    }
    const balances = vaultBalancesMap[key] ?? [];
    if (balances.length === 0) {
      return "No balances";
    }
    return balances
      .map((item) => `${tokenLabel(item.token)}: ${formatBalance(item.token, item.balance)}`)
      .join(" | ");
  };

  const copyAddress = () => {
    if (vaultAddress) {
      navigator.clipboard.writeText(vaultAddress);
    }
  };

  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>Vault Management</h2>
        {hasVault && (
          <div className={styles.vaultBadge}>
            <span className={styles.vaultIcon}>✓</span>
            Active
          </div>
        )}
      </div>

      <div className={styles.panelContent}>
        {!hasVault && (
          <div className={styles.infoBox}>
            <span className={styles.infoIcon}>💡</span>
            <span>Create a vault to securely store your funds. You remain the sole owner.</span>
          </div>
        )}

        {hasVault && (
          <div className={styles.successBox}>
            <span className={styles.successIcon}>✓</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, marginBottom: "4px" }}>Your Vault is Active</div>
              <div style={{ fontSize: "12px", opacity: 0.9 }}>
                {vaultAddress.slice(0, 6)}...{vaultAddress.slice(-4)}
              </div>
            </div>
            <button
              className={`${styles.button} ${styles.buttonSecondary}`}
              onClick={onRefreshVault}
              style={{ minWidth: "auto", padding: "8px 12px" }}
              type="button"
            >
              🔄 Sync
            </button>
            <button
              className={`${styles.button} ${styles.buttonSecondary}`}
              onClick={copyAddress}
              style={{ minWidth: "auto", padding: "8px 12px" }}
            >
              📋 Copy
            </button>
          </div>
        )}

        {hasVault && (
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <h3 className={styles.sectionTitle}>Your Vaults</h3>
              {hiddenVaults.length > 0 && (
                <button
                  className={styles.textButton}
                  type="button"
                  onClick={() => setShowHidden((prev) => !prev)}
                >
                  {showHidden ? "Hide hidden" : `Show hidden (${hiddenVaults.length})`}
                </button>
              )}
            </div>
            <div className={styles.vaultList}>
              {displayVaults.length === 0 && (
                <div className={styles.muted}>No vaults to show.</div>
              )}
              {displayVaults.map((vault) => {
                const isActive = vault.toLowerCase() === vaultAddress.toLowerCase();
                const isHidden = hiddenVaults.some(
                  (item) => item.toLowerCase() === vault.toLowerCase()
                );
                return (
                  <div
                    key={vault}
                    className={`${styles.vaultItem} ${isActive ? styles.vaultItemActive : ""}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => onVaultAddress(vault)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        onVaultAddress(vault);
                      }
                    }}
                  >
                    <div className={styles.vaultItemInfo}>
                      <div className={styles.vaultItemTitle}>
                        {vault.slice(0, 6)}...{vault.slice(-4)}
                      </div>
                      <div className={styles.vaultItemSub}>{vaultBalancesText(vault)}</div>
                    </div>
                    <div className={styles.vaultItemActions}>
                      {isHidden ? (
                        <button
                          className={styles.vaultItemAction}
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            restoreVault(vault);
                          }}
                        >
                          Restore
                        </button>
                      ) : (
                        <button
                          className={styles.vaultItemAction}
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            hideVault(vault);
                          }}
                        >
                          Hide
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {!hasVault && (
          <div className={styles.section}>
            <div className={styles.buttonGroup}>
              <button
                className={`${styles.button} ${styles.buttonPrimary}`}
                onClick={onCreate}
                style={{ flex: 1 }}
              >
                🔒 Create New Vault
              </button>
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Or enter existing vault address</label>
              <input
                className={styles.formInput}
                value={vaultAddress}
                onChange={(e) => onVaultAddress(e.target.value)}
                placeholder="0x..."
              />
            </div>
          </div>
        )}

        {hasVault && (
          <>
            <div className={styles.divider} />

            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>Vault Funding</h3>
              <div className={styles.tabGroup}>
                <button
                  type="button"
                  className={`${styles.tab} ${activeTab === "deposit" ? styles.tabActive : ""}`}
                  onClick={() => setActiveTab("deposit")}
                >
                  Deposit
                </button>
                <button
                  type="button"
                  className={`${styles.tab} ${activeTab === "withdraw" ? styles.tabActive : ""}`}
                  onClick={() => setActiveTab("withdraw")}
                >
                  Withdraw
                </button>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Token</label>
                <select
                  className={styles.formSelect}
                  value={fundToken}
                  onChange={(e) => onFundToken(e.target.value)}
                >
                  {tokenOptions.map((option) => (
                    <option key={option.address} value={option.address}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Amount</label>
                <div className={styles.inputWithButton}>
                  <input
                    className={styles.formInput}
                    type="number"
                    step="0.001"
                    value={fundAmount}
                    onChange={(e) => onFundAmount(e.target.value)}
                    placeholder="1.0"
                  />
                  <button
                    className={styles.maxButton}
                    type="button"
                    onClick={() =>
                      onFundAmount(activeTab === "deposit" ? maxWalletBalance : maxVaultBalance)
                    }
                  >
                    Max
                  </button>
                </div>
                <div className={styles.inputHint}>
                  {activeTab === "deposit"
                    ? `Wallet: ${maxWalletBalance || "0"}`
                    : `Vault: ${maxVaultBalance || "0"}`}
                </div>
              </div>

              <div className={styles.buttonGroup}>
                {activeTab === "deposit" ? (
                  <button className={`${styles.button} ${styles.buttonPrimary}`} onClick={onDeposit}>
                    Deposit
                  </button>
                ) : (
                  <button className={`${styles.button} ${styles.buttonDanger}`} onClick={onWithdraw}>
                    Withdraw
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

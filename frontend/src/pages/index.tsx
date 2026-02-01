import Head from "next/head";
import { useEffect, useMemo, useState } from "react";
import { formatBalance } from "@/lib/trading";
import styles from "@/styles/Dashboard.module.css";
import { Layout } from "@/components/layout/Layout";
import { StatsOverview } from "@/components/dashboard/StatsOverview";
import { TradingPanel } from "@/components/dashboard/TradingPanel";
import { VaultManager } from "@/components/dashboard/VaultManager";
import { ChartCard } from "@/components/user/ChartCard";
import { HistoryTable } from "@/components/user/HistoryTable";
import { useTokenOptions } from "@/hooks/useTokenOptions";
import { useWallet } from "@/hooks/useWallet";
import { useWalletBalances } from "@/hooks/useWalletBalances";
import { useVault } from "@/hooks/useVault";
import { useStatus } from "@/hooks/useStatus";
import { useFunding } from "@/hooks/useFunding";
import { useTrading } from "@/hooks/useTrading";
import { useChart } from "@/hooks/useChart";
import { useVaultListBalances } from "@/hooks/useVaultListBalances";

export default function Home() {
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dryRun] = useState<boolean>(true);

  const { options: tokenOptions, labelFor } = useTokenOptions();
  const wallet = useWallet({
    onError: setError
  });
  const walletBalances = useWalletBalances({
    provider: wallet.provider,
    walletAddress: wallet.walletAddress,
    tokenOptions,
    onError: setError
  });
  const vault = useVault({
    provider: wallet.provider,
    walletAddress: wallet.walletAddress,
    onError: setError,
    onLoading: setLoading
  });
  const status = useStatus({ vaultAddress: vault.vaultAddress });
  const vaultList = useMemo(
    () => Array.from(new Set([vault.vaultAddress, ...vault.vaults].filter((item) => item.length > 0))),
    [vault.vaultAddress, vault.vaults]
  );
  const vaultListBalances = useVaultListBalances({
    vaults: vaultList,
    onError: setError
  });
  const funding = useFunding({
    provider: wallet.provider,
    vaultAddress: vault.vaultAddress,
    onError: setError,
    onLoading: setLoading,
    onAfterTx: () => {
      status.fetchStatus().catch(() => undefined);
      walletBalances.fetchWalletBalances().catch(() => undefined);
    }
  });
  const trading = useTrading({
    vaultAddress: vault.vaultAddress,
    dryRun,
    onError: setError,
    onLoading: setLoading,
    onStatus: status.setStatus
  });
  const chart = useChart("COINBASE:ETHUSD");

  useEffect(() => {
    if (!wallet.walletAddress) {
      return;
    }
    walletBalances.fetchWalletBalances().catch(() => undefined);
    vault.loadVaultFromFactory().catch(() => undefined);
  }, [wallet.walletAddress, wallet.chainId, walletBalances.fetchWalletBalances, vault.loadVaultFromFactory]);

  useEffect(() => {
    if (!vault.vaultAddress) {
      return;
    }
    status.fetchStatus().catch(() => undefined);
    vaultListBalances.refresh().catch(() => undefined);
  }, [vault.vaultAddress, wallet.chainId, status.fetchStatus, vaultListBalances.refresh]);

  return (
    <>
      <Head>
        <title>AI Trading Dashboard | MVP</title>
        <meta name="description" content="Non-custodial AI trading platform" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <Layout
        walletAddress={wallet.walletAddress}
        chainId={wallet.chainId}
        isCorrectNetwork={wallet.isOnBase}
        vaultAddress={vault.vaultAddress}
        onConnect={wallet.connectWallet}
        onSwitchNetwork={wallet.switchNetwork}
      >
        {loading && (
          <div style={{ padding: "12px 16px", background: "#422006", border: "1px solid #92400e", borderRadius: "10px", color: "#fde68a", marginBottom: "24px" }}>
            Loading: {loading}
          </div>
        )}
        {error && (
          <div style={{ padding: "12px 16px", background: "#7f1d1d", border: "1px solid #991b1b", borderRadius: "10px", color: "#fecaca", marginBottom: "24px" }}>
            {error}
          </div>
        )}

        <StatsOverview
          walletBalances={walletBalances.walletBalances}
          vaultBalances={status.status?.balances ?? []}
          tokenLabel={labelFor}
          formatBalance={formatBalance}
          vaultAddress={vault.vaultAddress}
          onRefreshWallet={walletBalances.fetchWalletBalances}
          onRefreshVault={() => {
            vault.loadVaultFromFactory().catch(() => undefined);
            vaultListBalances.refresh().catch(() => undefined);
            status.fetchStatus().catch(() => undefined);
          }}
        />

        <div className={styles.dashboardGrid}>
          <div className={styles.mainColumn}>
            <div className={styles.chartContainer}>
              <div className={styles.chartHeader}>
                <h2 className={styles.chartTitle}>Market Chart</h2>
              </div>
              <div className={styles.chartWrapper}>
                <ChartCard
                  chartRef={chart.chartRef as any}
                  symbol="COINBASE:ETHUSD"
                />
              </div>
            </div>

            <HistoryTable rows={status.historyRows} tokenLabel={labelFor} />
          </div>

          <div className={styles.sideColumn}>
            <VaultManager
              vaultAddress={vault.vaultAddress}
              vaults={vault.vaults}
              walletAddress={wallet.walletAddress}
              walletBalances={walletBalances.walletBalances}
              vaultBalances={status.status?.balances ?? []}
              vaultBalancesMap={vaultListBalances.balances}
              tokenLabel={labelFor}
              formatBalance={formatBalance}
              fundToken={funding.fundToken}
              fundAmount={funding.fundAmount}
              tokenOptions={tokenOptions}
              onVaultAddress={vault.setVaultAddress}
              onCreate={vault.createVault}
              onRefreshVault={() => {
                vault.loadVaultFromFactory().catch(() => undefined);
                vaultListBalances.refresh().catch(() => undefined);
                status.fetchStatus().catch(() => undefined);
              }}
              onFundToken={funding.setFundToken}
              onFundAmount={funding.setFundAmount}
              onDeposit={funding.depositUser}
              onWithdraw={funding.withdrawUser}
            />

            <TradingPanel
              vaultAddress={vault.vaultAddress}
              tokenOptions={tokenOptions}
              tradeTokenIn={trading.tradeTokenIn}
              tradeTokenOut={trading.tradeTokenOut}
              tradeAmount={trading.tradeAmount}
              tradeMinOut={trading.tradeMinOut}
              onTokenIn={trading.setTradeTokenIn}
              onTokenOut={trading.setTradeTokenOut}
              onAmount={trading.setTradeAmount}
              onMinOut={trading.setTradeMinOut}
              onStart={trading.startTradingUser}
              onStop={trading.stopTrading}
              isActive={status.status?.active ?? null}
            />
          </div>
        </div>
      </Layout>
    </>
  );
}

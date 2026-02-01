import Head from "next/head";
import { useEffect, useMemo, useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { WrapPanel } from "@/components/wrap/WrapPanel";
import { useWallet } from "@/hooks/useWallet";
import { useWalletBalances } from "@/hooks/useWalletBalances";
import { useVault } from "@/hooks/useVault";
import { useFunding } from "@/hooks/useFunding";
import { useTokenOptions } from "@/hooks/useTokenOptions";

export default function WrapPage() {
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { options: tokenOptions } = useTokenOptions();
  const wallet = useWallet({ onError: setError });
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
  const funding = useFunding({
    provider: wallet.provider,
    vaultAddress: vault.vaultAddress,
    onError: setError,
    onLoading: setLoading,
    onAfterTx: () => {
      walletBalances.fetchWalletBalances().catch(() => undefined);
    }
  });

  useEffect(() => {
    if (!wallet.walletAddress) {
      return;
    }
    walletBalances.fetchWalletBalances().catch(() => undefined);
    vault.loadVaultFromFactory().catch(() => undefined);
  }, [wallet.walletAddress, wallet.chainId, walletBalances.fetchWalletBalances, vault.loadVaultFromFactory]);

  const ethBalance = useMemo(() => {
    const item = walletBalances.walletBalances.find((balance) => balance.token === "native");
    return item?.balance ?? "";
  }, [walletBalances.walletBalances]);

  return (
    <>
      <Head>
        <title>Wrap ETH | AI Trading Dashboard</title>
        <meta name="description" content="Wrap ETH to WETH for vault trading" />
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

        <WrapPanel
          wrapAmount={funding.wrapAmount}
          ethBalance={ethBalance}
          onWrapAmount={funding.setWrapAmount}
          onWrap={funding.wrapEth}
          onUnwrap={funding.unwrapEth}
        />
      </Layout>
    </>
  );
}

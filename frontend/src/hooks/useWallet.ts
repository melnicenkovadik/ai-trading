import { useEffect, useState } from "react";
import { ethers } from "ethers";
import { env } from "@/lib/env";

type EthereumProvider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
};

declare global {
  interface Window {
    ethereum?: EthereumProvider;
  }
}

type UseWalletArgs = {
  onError: (message: string) => void;
  onConnected?: () => void;
};

export const useWallet = ({ onError, onConnected }: UseWalletArgs) => {
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [walletAddress, setWalletAddress] = useState<string>("");
  const [chainId, setChainId] = useState<number | null>(null);

  useEffect(() => {
    if (!window.ethereum) {
      return;
    }
    const nextProvider = new ethers.BrowserProvider(window.ethereum);
    setProvider(nextProvider);

    const syncWallet = async () => {
      const accounts = (await window.ethereum?.request({
        method: "eth_accounts"
      })) as string[];
      if (!accounts || accounts.length === 0) {
        setWalletAddress("");
        setChainId(null);
        return;
      }
      const signer = await nextProvider.getSigner();
      const network = await nextProvider.getNetwork();
      const nextChainId = Number(network.chainId);
      setWalletAddress(await signer.getAddress());
      setChainId(nextChainId);
      if (nextChainId !== env.chainId) {
        onError(`Wrong network. Switch to chain ${env.chainId}.`);
      }
      onConnected?.();
    };

    const handleAccountsChanged = (accounts: unknown) => {
      const nextAccounts = (accounts as string[]) ?? [];
      if (nextAccounts.length === 0) {
        setWalletAddress("");
        return;
      }
      setWalletAddress(ethers.getAddress(nextAccounts[0]));
      onConnected?.();
    };

    const handleChainChanged = (chainIdHex: unknown) => {
      const nextChainId = Number(chainIdHex);
      setChainId(nextChainId);
      if (nextChainId !== env.chainId) {
        onError(`Wrong network. Switch to chain ${env.chainId}.`);
      }
      onConnected?.();
    };

    syncWallet().catch(() => undefined);
    window.ethereum.on?.("accountsChanged", handleAccountsChanged);
    window.ethereum.on?.("chainChanged", handleChainChanged);

    return () => {
      window.ethereum?.removeListener?.("accountsChanged", handleAccountsChanged);
      window.ethereum?.removeListener?.("chainChanged", handleChainChanged);
    };
  }, [onConnected, onError]);

  const connectWallet = async () => {
    if (!window.ethereum) {
      onError("No wallet provider found.");
      return;
    }
    const nextProvider = new ethers.BrowserProvider(window.ethereum);
    await nextProvider.send("eth_requestAccounts", []);
    const signer = await nextProvider.getSigner();
    const network = await nextProvider.getNetwork();
    setProvider(nextProvider);
    setWalletAddress(await signer.getAddress());
    const nextChainId = Number(network.chainId);
    setChainId(nextChainId);
    if (nextChainId !== env.chainId) {
      onError(`Wrong network. Switch to chain ${env.chainId}.`);
    }
    onConnected?.();
  };

  const switchNetwork = async () => {
    if (!window.ethereum) {
      onError("No wallet provider found.");
      return;
    }
    const hexChainId = `0x${env.chainId.toString(16)}`;
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: hexChainId }]
      });
      await connectWallet();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to switch network.");
    }
  };

  return {
    provider,
    walletAddress,
    chainId,
    connectWallet,
    switchNetwork,
    isOnBase: chainId === env.chainId
  };
};

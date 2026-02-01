import { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import { vaultFactoryAbi } from "@/lib/contracts";
import { env } from "@/lib/env";
import { normalizeAddress } from "@/lib/trading";

type UseVaultArgs = {
  provider: ethers.BrowserProvider | null;
  walletAddress: string;
  onError: (message: string) => void;
  onLoading: (message: string | null) => void;
};

const VAULT_STORAGE_KEY = "ai_trader_vault_address";

export const useVault = ({ provider, walletAddress, onError, onLoading }: UseVaultArgs) => {
  const [vaultAddress, setVaultAddressState] = useState<string>("");
  const [vaults, setVaults] = useState<string[]>([]);

  const setVaultAddress = useCallback(
    (address: string) => {
      const trimmed = address.trim();
      if (!trimmed) {
        setVaultAddressState("");
        return;
      }
      const normalized = ethers.isAddress(trimmed) ? normalizeAddress(trimmed) : trimmed;
      setVaultAddressState(normalized);
      if (ethers.isAddress(normalized) && walletAddress) {
        localStorage.setItem(`${VAULT_STORAGE_KEY}_${walletAddress.toLowerCase()}`, normalized);
      }
    },
    [walletAddress]
  );

  const loadVaultFromFactory = useCallback(async () => {
    if (!provider || !walletAddress || !env.vaultFactoryAddress) {
      return;
    }
    try {
      const factory = new ethers.Contract(
        normalizeAddress(env.vaultFactoryAddress),
        vaultFactoryAbi,
        provider
      );
      const list: string[] = await factory.getVaultsByOwner(walletAddress);
      const normalized = list.map(normalizeAddress);
      setVaults(normalized);
      const stored = localStorage.getItem(`${VAULT_STORAGE_KEY}_${walletAddress.toLowerCase()}`);
      if (stored) {
        setVaultAddress(stored);
        return;
      }
      if (normalized.length > 0) {
        const latest = normalized[normalized.length - 1];
        setVaultAddress(latest);
      }
    } catch (error) {
      console.error("Failed to load vault from factory:", error);
    }
  }, [provider, walletAddress, setVaultAddress]);

  useEffect(() => {
    if (!walletAddress) {
      setVaultAddressState("");
      setVaults([]);
      return;
    }

    const stored = localStorage.getItem(`${VAULT_STORAGE_KEY}_${walletAddress.toLowerCase()}`);
    if (stored) {
      setVaultAddress(stored);
    }
    loadVaultFromFactory().catch(() => undefined);
  }, [walletAddress, loadVaultFromFactory, setVaultAddress]);

  const createVault = async () => {
    if (!provider) {
      onError("Connect a wallet first.");
      return;
    }
    if (!env.vaultFactoryAddress) {
      onError("Missing vault factory address.");
      return;
    }
    onLoading("Creating vault...");
    try {
      const signer = await provider.getSigner();
      const factory = new ethers.Contract(
        normalizeAddress(env.vaultFactoryAddress),
        vaultFactoryAbi,
        signer
      );
      const trader = env.traderAddress
        ? normalizeAddress(env.traderAddress)
        : await signer.getAddress();
      const routers = env.allowedRouters.map(normalizeAddress);
      const tokens = env.allowedTokens.map(normalizeAddress);
      const tx = await factory.createVault(trader, routers, tokens);
      await tx.wait();
      const list: string[] = await factory.getVaultsByOwner(await signer.getAddress());
      const normalized = list.map(normalizeAddress);
      setVaults(normalized);
      const latest = normalized[normalized.length - 1];
      setVaultAddress(latest);
      onLoading(null);
    } catch (error) {
      onLoading(null);
      onError(error instanceof Error ? error.message : "Vault creation failed.");
    }
  };

  return { vaultAddress, setVaultAddress, createVault, loadVaultFromFactory, vaults };
};

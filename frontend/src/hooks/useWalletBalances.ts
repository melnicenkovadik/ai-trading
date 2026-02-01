import { useCallback, useState } from "react";
import { ethers } from "ethers";
import { erc20Abi } from "@/lib/contracts";
import { formatBalance, normalizeAddress } from "@/lib/trading";
import { TokenOption, WalletBalance } from "@/types/trading";

type UseWalletBalancesArgs = {
  provider: ethers.BrowserProvider | null;
  walletAddress: string;
  tokenOptions: TokenOption[];
  onError: (message: string) => void;
};

export const useWalletBalances = ({
  provider,
  walletAddress,
  tokenOptions,
  onError
}: UseWalletBalancesArgs) => {
  const [walletBalances, setWalletBalances] = useState<WalletBalance[]>([]);

  const fetchWalletBalances = useCallback(async () => {
    if (!provider || !walletAddress) {
      return;
    }
    try {
      const ethBalance = await provider.getBalance(walletAddress);
      const balances: WalletBalance[] = [
        { label: "ETH", token: "native", balance: ethers.formatEther(ethBalance) }
      ];

      for (const item of tokenOptions) {
        const tokenAddress = normalizeAddress(item.address);
        const token = new ethers.Contract(tokenAddress, erc20Abi, provider);
        const raw = (await token.balanceOf(walletAddress)) as bigint;
        balances.push({
          label: item.label,
          token: tokenAddress,
          balance: formatBalance(tokenAddress, raw.toString())
        });
      }

      setWalletBalances(balances);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to load balances.");
    }
  }, [provider, walletAddress, tokenOptions, onError]);

  return { walletBalances, fetchWalletBalances };
};

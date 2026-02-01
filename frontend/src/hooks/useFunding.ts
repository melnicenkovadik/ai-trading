import { useState } from "react";
import { ethers } from "ethers";
import { erc20Abi, userVaultAbi, wethAbi } from "@/lib/contracts";
import { env } from "@/lib/env";
import { normalizeAddress, parseUnitsSafe } from "@/lib/trading";

type UseFundingArgs = {
  provider: ethers.BrowserProvider | null;
  vaultAddress: string;
  onError: (message: string) => void;
  onLoading: (message: string | null) => void;
  onAfterTx: () => void;
};

export const useFunding = ({
  provider,
  vaultAddress,
  onError,
  onLoading,
  onAfterTx
}: UseFundingArgs) => {
  const [fundToken, setFundToken] = useState<string>(env.defaultTokenIn);
  const [fundAmount, setFundAmount] = useState<string>("1");
  const [wrapAmount, setWrapAmount] = useState<string>("0.01");

  const depositWith = async (tokenAddress: string, amountBase: string) => {
    onLoading("Depositing...");
    try {
      const signer = await provider?.getSigner();
      if (!signer) {
        throw new Error("Missing signer");
      }
      const vaultAddr = normalizeAddress(vaultAddress);
      const erc20 = new ethers.Contract(tokenAddress, erc20Abi, signer);
      const vault = new ethers.Contract(vaultAddr, userVaultAbi, signer);
      const value = BigInt(amountBase);
      const approveTx = await erc20.approve(vaultAddr, value);
      await approveTx.wait();
      const depositTx = await vault.deposit(tokenAddress, value);
      await depositTx.wait();
      onLoading(null);
      onAfterTx();
    } catch (error) {
      onLoading(null);
      onError(error instanceof Error ? error.message : "Deposit failed.");
    }
  };

  const withdrawWith = async (tokenAddress: string, amountBase: string) => {
    onLoading("Withdrawing...");
    try {
      const signer = await provider?.getSigner();
      if (!signer) {
        throw new Error("Missing signer");
      }
      const vaultAddr = normalizeAddress(vaultAddress);
      const vault = new ethers.Contract(vaultAddr, userVaultAbi, signer);
      const value = BigInt(amountBase);
      const tx = await vault.withdraw(tokenAddress, value, await signer.getAddress());
      await tx.wait();
      onLoading(null);
      onAfterTx();
    } catch (error) {
      onLoading(null);
      onError(error instanceof Error ? error.message : "Withdraw failed.");
    }
  };

  const depositUser = async () => {
    if (!provider || !vaultAddress) {
      onError("Connect a wallet and set a vault address.");
      return;
    }
    const tokenAddress = normalizeAddress(fundToken);
    const amountBase = parseUnitsSafe(fundAmount, tokenAddress);
    if (!amountBase) {
      onError("Invalid funding amount.");
      return;
    }
    await depositWith(tokenAddress, amountBase);
  };

  const withdrawUser = async () => {
    if (!provider || !vaultAddress) {
      onError("Connect a wallet and set a vault address.");
      return;
    }
    const tokenAddress = normalizeAddress(fundToken);
    const amountBase = parseUnitsSafe(fundAmount, tokenAddress);
    if (!amountBase) {
      onError("Invalid funding amount.");
      return;
    }
    await withdrawWith(tokenAddress, amountBase);
  };

  const wrapEth = async () => {
    if (!provider) {
      onError("Connect a wallet first.");
      return;
    }
    if (!env.wethAddress) {
      onError("Missing WETH address.");
      return;
    }

    onLoading("Wrapping ETH...");
    try {
      const signer = await provider.getSigner();
      const weth = new ethers.Contract(normalizeAddress(env.wethAddress), wethAbi, signer);
      const value = ethers.parseEther(wrapAmount);
      const tx = await weth.deposit({ value });
      await tx.wait();
      onLoading(null);
      onAfterTx();
    } catch (error) {
      onLoading(null);
      onError(error instanceof Error ? error.message : "Wrap failed.");
    }
  };

  const unwrapEth = async () => {
    if (!provider) {
      onError("Connect a wallet first.");
      return;
    }
    if (!env.wethAddress) {
      onError("Missing WETH address.");
      return;
    }

    onLoading("Unwrapping WETH...");
    try {
      const signer = await provider.getSigner();
      const weth = new ethers.Contract(normalizeAddress(env.wethAddress), wethAbi, signer);
      const value = ethers.parseEther(wrapAmount);
      const tx = await weth.withdraw(value);
      await tx.wait();
      onLoading(null);
      onAfterTx();
    } catch (error) {
      onLoading(null);
      onError(error instanceof Error ? error.message : "Unwrap failed.");
    }
  };

  return {
    fundToken,
    fundAmount,
    wrapAmount,
    setFundToken,
    setFundAmount,
    setWrapAmount,
    depositUser,
    withdrawUser,
    wrapEth,
    unwrapEth
  };
};

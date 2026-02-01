import { useState } from "react";
import { env } from "@/lib/env";
import { normalizeAddress, parseUnitsSafe } from "@/lib/trading";
import { VaultStatus } from "@/types/trading";

type UseTradingArgs = {
  vaultAddress: string;
  dryRun: boolean;
  onError: (message: string) => void;
  onLoading: (message: string | null) => void;
  onStatus: (status: VaultStatus) => void;
};

export const useTrading = ({
  vaultAddress,
  dryRun,
  onError,
  onLoading,
  onStatus
}: UseTradingArgs) => {
  const [tradeTokenIn, setTradeTokenIn] = useState<string>(env.defaultTokenIn);
  const [tradeTokenOut, setTradeTokenOut] = useState<string>(env.defaultTokenOut);
  const [tradeAmount, setTradeAmount] = useState<string>("1");
  const [tradeMinOut, setTradeMinOut] = useState<string>("0");
  const [rawTokenIn, setRawTokenIn] = useState<string>(env.defaultTokenIn);
  const [rawTokenOut, setRawTokenOut] = useState<string>(env.defaultTokenOut);
  const [rawAmountIn, setRawAmountIn] = useState<string>(env.defaultAmountIn);
  const [rawMinOut, setRawMinOut] = useState<string>(env.defaultMinAmountOut);

  const startTradingUser = async () => {
    if (!vaultAddress) {
      onError("Set a vault address.");
      return;
    }
    const tokenInAddr = normalizeAddress(tradeTokenIn);
    const tokenOutAddr = normalizeAddress(tradeTokenOut);
    const amountBase = parseUnitsSafe(tradeAmount, tokenInAddr);
    const minOutBase = parseUnitsSafe(tradeMinOut, tokenOutAddr);
    if (!amountBase || !minOutBase) {
      onError("Invalid trade amounts.");
      return;
    }
    onLoading("Starting trading...");
    try {
      const response = await fetch(
        `${env.backendUrl}/vaults/${normalizeAddress(vaultAddress)}/start`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tokenIn: tokenInAddr,
            tokenOut: tokenOutAddr,
            amountIn: amountBase,
            minAmountOut: minOutBase,
            dryRun
          })
        }
      );
      if (!response.ok) {
        throw new Error("Request failed");
      }
      const nextStatus = (await response.json()) as VaultStatus;
      onStatus(nextStatus);
      onLoading(null);
    } catch (error) {
      onLoading(null);
      onError(error instanceof Error ? error.message : "Start trading failed.");
    }
  };

  const startTradingRaw = async () => {
    if (!vaultAddress) {
      onError("Set a vault address.");
      return;
    }
    onLoading("Starting trading...");
    try {
      const response = await fetch(
        `${env.backendUrl}/vaults/${normalizeAddress(vaultAddress)}/start`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tokenIn: normalizeAddress(rawTokenIn),
            tokenOut: normalizeAddress(rawTokenOut),
            amountIn: rawAmountIn,
            minAmountOut: rawMinOut,
            dryRun
          })
        }
      );
      if (!response.ok) {
        throw new Error("Request failed");
      }
      const nextStatus = (await response.json()) as VaultStatus;
      onStatus(nextStatus);
      onLoading(null);
    } catch (error) {
      onLoading(null);
      onError(error instanceof Error ? error.message : "Start trading failed.");
    }
  };

  const stopTrading = async () => {
    if (!vaultAddress) {
      onError("Set a vault address.");
      return;
    }
    onLoading("Stopping trading...");
    try {
      const response = await fetch(
        `${env.backendUrl}/vaults/${normalizeAddress(vaultAddress)}/stop`,
        {
          method: "POST"
        }
      );
      if (!response.ok) {
        throw new Error("Request failed");
      }
      const nextStatus = (await response.json()) as VaultStatus;
      onStatus(nextStatus);
      onLoading(null);
    } catch (error) {
      onLoading(null);
      onError(error instanceof Error ? error.message : "Stop trading failed.");
    }
  };

  return {
    tradeTokenIn,
    tradeTokenOut,
    tradeAmount,
    tradeMinOut,
    rawTokenIn,
    rawTokenOut,
    rawAmountIn,
    rawMinOut,
    setTradeTokenIn,
    setTradeTokenOut,
    setTradeAmount,
    setTradeMinOut,
    setRawTokenIn,
    setRawTokenOut,
    setRawAmountIn,
    setRawMinOut,
    startTradingUser,
    startTradingRaw,
    stopTrading
  };
};

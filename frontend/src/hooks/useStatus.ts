import { useCallback, useEffect, useMemo, useState } from "react";
import { env } from "@/lib/env";
import { normalizeAddress } from "@/lib/trading";
import { HistoryRow, VaultStatus } from "@/types/trading";

type UseStatusArgs = {
  vaultAddress: string;
};

export const useStatus = ({ vaultAddress }: UseStatusArgs) => {
  const [status, setStatus] = useState<VaultStatus | null>(null);

  const fetchStatus = useCallback(async () => {
    if (!vaultAddress) {
      return;
    }
    const response = await fetch(
      `${env.backendUrl}/vaults/${normalizeAddress(vaultAddress)}/status`
    );
    if (!response.ok) {
      return;
    }
    const nextStatus = (await response.json()) as VaultStatus;
    setStatus(nextStatus);
  }, [vaultAddress]);

  useEffect(() => {
    if (!vaultAddress) {
      return;
    }
    fetchStatus().catch(() => undefined);
    const interval = setInterval(() => {
      fetchStatus().catch(() => undefined);
    }, 10000);
    return () => clearInterval(interval);
  }, [vaultAddress, fetchStatus]);

  const historyRows = useMemo<HistoryRow[]>(() => {
    if (!status?.lastTrade) {
      return [];
    }
    return [
      {
        executedAt: status.lastTrade.executedAt,
        tokenIn: status.tokenIn ?? "",
        tokenOut: status.tokenOut ?? "",
        amountIn: status.lastTrade.amountIn,
        minAmountOut: status.lastTrade.minAmountOut,
        transactionHash: status.lastTrade.transactionHash,
        simulated: status.lastTrade.simulated
      }
    ];
  }, [status]);

  return { status, setStatus, fetchStatus, historyRows };
};

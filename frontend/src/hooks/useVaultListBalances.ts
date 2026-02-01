import { useCallback, useEffect, useMemo, useState } from "react";
import { env } from "@/lib/env";
import { normalizeAddress } from "@/lib/trading";

type VaultBalancesMap = Record<string, { token: string; balance: string }[]>;

type UseVaultListBalancesArgs = {
  vaults: string[];
  onError: (message: string) => void;
};

const normalizeSafe = (value: string) => {
  try {
    return normalizeAddress(value);
  } catch {
    return value;
  }
};

export const useVaultListBalances = ({ vaults, onError }: UseVaultListBalancesArgs) => {
  const [balances, setBalances] = useState<VaultBalancesMap>({});

  const normalizedVaults = useMemo(
    () => vaults.map((vault) => normalizeSafe(vault)),
    [vaults]
  );

  const refresh = useCallback(async () => {
    if (normalizedVaults.length === 0) {
      setBalances((prev) => (Object.keys(prev).length === 0 ? prev : {}));
      return;
    }
    const next: VaultBalancesMap = {};
    await Promise.all(
      normalizedVaults.map(async (vault) => {
        try {
          const response = await fetch(`${env.backendUrl}/vaults/${vault}/status`);
          if (!response.ok) {
            return;
          }
          const payload = (await response.json()) as { balances?: { token: string; balance: string }[] };
          next[vault] = payload.balances ?? [];
        } catch (error) {
          onError(error instanceof Error ? error.message : "Failed to load vault balances.");
        }
      })
    );
    setBalances(next);
  }, [normalizedVaults, onError]);

  useEffect(() => {
    refresh().catch(() => undefined);
  }, [refresh]);

  return { balances, refresh };
};

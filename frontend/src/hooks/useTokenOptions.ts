import { useMemo } from "react";
import { env } from "@/lib/env";
import { buildTokenOptions, tokenLabel } from "@/lib/trading";
import { TokenOption } from "@/types/trading";

export const useTokenOptions = () => {
  const options = useMemo<TokenOption[]>(
    () =>
      buildTokenOptions([
        { label: "USDC", address: env.defaultTokenIn },
        { label: "WETH", address: env.wethAddress },
        { label: "Token Out", address: env.defaultTokenOut }
      ]),
    []
  );

  const labelFor = (address: string) => tokenLabel(options, address);

  return { options, labelFor };
};

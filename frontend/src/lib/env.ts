export const env = {
  chainId: Number(process.env.NEXT_PUBLIC_CHAIN_ID ?? "8453"),
  backendUrl: process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:3000",
  vaultFactoryAddress: process.env.NEXT_PUBLIC_VAULT_FACTORY_ADDRESS ?? "",
  traderAddress: process.env.NEXT_PUBLIC_TRADER_ADDRESS ?? "",
  allowedRouters: (process.env.NEXT_PUBLIC_ALLOWED_ROUTERS ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean),
  allowedTokens: (process.env.NEXT_PUBLIC_ALLOWED_TOKENS ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean),
  defaultTokenIn: process.env.NEXT_PUBLIC_DEFAULT_TOKEN_IN ?? "",
  defaultTokenOut: process.env.NEXT_PUBLIC_DEFAULT_TOKEN_OUT ?? "",
  defaultAmountIn: process.env.NEXT_PUBLIC_DEFAULT_AMOUNT_IN ?? "",
  defaultMinAmountOut: process.env.NEXT_PUBLIC_DEFAULT_MIN_AMOUNT_OUT ?? "",
  wethAddress: process.env.NEXT_PUBLIC_WETH_ADDRESS ?? ""
};

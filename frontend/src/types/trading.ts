export type TradeRecord = {
  executedAt: string;
  amountIn: string;
  minAmountOut: string;
  transactionHash?: string;
  simulated: boolean;
};

export type VaultStatus = {
  active: boolean;
  tokenIn?: string;
  tokenOut?: string;
  balances?: { token: string; balance: string }[];
  lastTrade?: TradeRecord | null;
};

export type WalletBalance = {
  label: string;
  token: string;
  balance: string;
};

export type TokenOption = {
  label: string;
  address: string;
};

export type HistoryRow = {
  executedAt: string;
  tokenIn: string;
  tokenOut: string;
  amountIn: string;
  minAmountOut: string;
  transactionHash?: string;
  simulated: boolean;
};

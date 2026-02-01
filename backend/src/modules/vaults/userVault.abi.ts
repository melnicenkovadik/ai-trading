export const USER_VAULT_ABI = [
  'function executeTrade(address router,address tokenIn,address tokenOut,uint256 amountIn,uint256 minAmountOut,bytes data) returns (uint256)',
  'function tradingActive() view returns (bool)',
];

export const ERC20_ABI = [
  'function balanceOf(address account) view returns (uint256)',
];

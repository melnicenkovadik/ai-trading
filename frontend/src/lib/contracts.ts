export const vaultFactoryAbi = [
  "function createVault(address trader,address[] routers,address[] tokens) returns (address)",
  "function getVaultsByOwner(address owner) view returns (address[])",
  "event VaultCreated(address indexed owner,address indexed vault,address indexed trader)"
];

export const userVaultAbi = [
  "function deposit(address token,uint256 amount)",
  "function withdraw(address token,uint256 amount,address to)"
];

export const erc20Abi = [
  "function approve(address spender,uint256 amount) returns (bool)",
  "function balanceOf(address account) view returns (uint256)"
];

export const wethAbi = ["function deposit() payable", "function withdraw(uint256 amount)"];

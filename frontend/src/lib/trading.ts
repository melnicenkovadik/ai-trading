import { ethers } from "ethers";
import { TokenOption } from "@/types/trading";

const USDC_ADDRESS = "0x036cbd53842c5426634e7929541ec2318f3dcf7e";

export const normalizeAddress = (value: string) =>
  ethers.getAddress(value.trim().toLowerCase());

export const getTokenDecimals = (token: string) => {
  const normalized = token.trim().toLowerCase();
  return normalized === USDC_ADDRESS ? 6 : 18;
};

export const formatBalance = (token: string, raw: string) => {
  const decimals = getTokenDecimals(token);
  try {
    return ethers.formatUnits(BigInt(raw), decimals);
  } catch {
    return raw;
  }
};

export const parseUnitsSafe = (amount: string, token: string) => {
  try {
    return ethers.parseUnits(amount, getTokenDecimals(token)).toString();
  } catch {
    return null;
  }
};

export const buildTokenOptions = (items: Array<{ label: string; address?: string }>) => {
  const options: TokenOption[] = [];
  for (const item of items) {
    if (!item.address) {
      continue;
    }
    const normalized = normalizeAddress(item.address);
    if (!options.find((opt) => opt.address === normalized)) {
      options.push({ label: item.label, address: normalized });
    }
  }
  return options;
};

export const tokenLabel = (options: TokenOption[], address: string) => {
  const normalized = normalizeAddress(address);
  const option = options.find((opt) => opt.address === normalized);
  return option?.label ?? normalized;
};

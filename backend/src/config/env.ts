import dotenv from 'dotenv';
import path from 'node:path';
import { ethers } from 'ethers';

dotenv.config({ path: path.resolve(__dirname, '..', '..', '..', '.env') });

export type AppConfig = {
  chainId: number;
  rpcUrl: string;
  traderPrivateKey: string;
  traderMnemonic?: string;
  dexApiBaseUrl: string;
  dexRouterAddress: string;
  dexApiKey?: string;
  dryRun: boolean;
  allowedTokens: string[];
};

const DEFAULT_CHAIN_ID = 8453;
const DEFAULT_1INCH_BASE_URL = 'https://api.1inch.dev/swap/v5.2/8453';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

function parseNumber(value: string, fallback: number): number {
  const parsed = Number(value);
  return Number.isNaN(parsed) ? fallback : parsed;
}

function parseList(value?: string): string[] {
  if (!value) {
    return [];
  }
  const items = value.split(',') as string[];
  return items
    .map((item: string) => item.trim())
    .filter(Boolean)
    .map((item: string) => {
      if (ethers.isAddress(item)) {
        return ethers.getAddress(item);
      }
      const lowered = String(item).toLowerCase();
      return ethers.isAddress(lowered) ? ethers.getAddress(lowered) : item;
    })
    .filter((item) => ethers.isAddress(item));
}

export function loadConfig(): AppConfig {
  const dryRun = process.env.DRY_RUN === 'true';
  const chainId = parseNumber(process.env.CHAIN_ID ?? '', DEFAULT_CHAIN_ID);
  const dexApiBaseUrl = process.env.DEX_API_BASE_URL ?? DEFAULT_1INCH_BASE_URL;
  const dexApiKey = process.env.DEX_API_KEY;

  const rpcUrl = dryRun ? (process.env.RPC_URL ?? '') : requireEnv('RPC_URL');
  const traderPrivateKey = process.env.TRADER_PRIVATE_KEY ?? '';
  const traderMnemonic = process.env.TRADER_MNEMONIC;
  if (!dryRun && !traderPrivateKey && !traderMnemonic) {
    requireEnv('TRADER_PRIVATE_KEY');
  }
  const dexRouterAddress = dryRun
    ? (process.env.DEX_ROUTER_ADDRESS ?? '')
    : requireEnv('DEX_ROUTER_ADDRESS');
  const allowedTokens = parseList(
    process.env.ALLOWED_TOKENS ?? process.env.NEXT_PUBLIC_ALLOWED_TOKENS ?? '',
  );

  return {
    chainId,
    rpcUrl,
    traderPrivateKey,
    traderMnemonic,
    dexApiBaseUrl,
    dexRouterAddress,
    dexApiKey,
    dryRun,
    allowedTokens,
  };
}

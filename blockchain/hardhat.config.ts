import dotenv from 'dotenv';
import { HardhatUserConfig } from 'hardhat/config';
import '@nomicfoundation/hardhat-toolbox';
import path from 'node:path';

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const rpcUrl = process.env.RPC_URL ?? '';
const privateKey = process.env.TRADER_PRIVATE_KEY ?? '';
const mnemonic = process.env.TRADER_MNEMONIC ?? '';
const accounts = privateKey ? [privateKey] : mnemonic ? { mnemonic } : [];

const config: HardhatUserConfig = {
  solidity: '0.8.24',
  networks: {
    baseSepolia: {
      url: rpcUrl,
      chainId: 84532,
      accounts,
    },
  },
  paths: {
    sources: './contracts',
    tests: './test',
    cache: './cache',
    artifacts: './artifacts',
  },
};

export default config;

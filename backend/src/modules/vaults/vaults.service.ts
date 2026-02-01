import { BadRequestException, Injectable } from '@nestjs/common';
import { ethers } from 'ethers';
import { loadConfig } from '../../config/env';
import { ERC20_ABI, USER_VAULT_ABI } from './userVault.abi';

export type TradeExecution = {
  transactionHash: string;
};

type UserVaultContract = ethers.Contract & {
  executeTrade: (
    router: string,
    tokenIn: string,
    tokenOut: string,
    amountIn: bigint,
    minAmountOut: bigint,
    data: string,
  ) => Promise<ethers.ContractTransactionResponse>;
};

type ERC20Contract = ethers.Contract & {
  balanceOf: (account: string) => Promise<bigint>;
};

@Injectable()
export class VaultsService {
  private readonly config = loadConfig();
  private readonly provider = new ethers.JsonRpcProvider(this.config.rpcUrl);
  private readonly signer = this.config.traderPrivateKey
    ? new ethers.Wallet(this.config.traderPrivateKey, this.provider)
    : this.config.traderMnemonic
      ? ethers.Wallet.fromPhrase(this.config.traderMnemonic, this.provider)
      : undefined;

  async executeTrade(params: {
    vaultAddress: string;
    router: string;
    tokenIn: string;
    tokenOut: string;
    amountIn: bigint;
    minAmountOut: bigint;
    data: string;
  }): Promise<TradeExecution> {
    if (!this.signer) {
      throw new BadRequestException('Trader signer is not configured');
    }
    this.ensureAddress(params.vaultAddress, 'vaultAddress');
    this.ensureAddress(params.router, 'router');
    this.ensureAddress(params.tokenIn, 'tokenIn');
    this.ensureAddress(params.tokenOut, 'tokenOut');

    const contract = new ethers.Contract(
      params.vaultAddress,
      USER_VAULT_ABI,
      this.signer,
    ) as UserVaultContract;
    const tx = await contract.executeTrade(
      params.router,
      params.tokenIn,
      params.tokenOut,
      params.amountIn,
      params.minAmountOut,
      params.data,
    );
    const receipt = await tx.wait();
    return { transactionHash: receipt?.hash ?? tx.hash };
  }

  async getTokenBalance(
    vaultAddress: string,
    tokenAddress: string,
  ): Promise<string> {
    if (!this.config.rpcUrl) {
      return '0';
    }
    this.ensureAddress(vaultAddress, 'vaultAddress');
    this.ensureAddress(tokenAddress, 'tokenAddress');
    const contract = new ethers.Contract(
      tokenAddress,
      ERC20_ABI,
      this.provider,
    ) as ERC20Contract;
    const balance: bigint = await contract.balanceOf(vaultAddress);
    return balance.toString();
  }

  private ensureAddress(value: string, field: string) {
    if (!ethers.isAddress(value)) {
      throw new BadRequestException(`Invalid ${field}`);
    }
  }
}

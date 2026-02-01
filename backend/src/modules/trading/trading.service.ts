import { BadRequestException, Injectable } from '@nestjs/common';
import { ethers } from 'ethers';
import { AppConfig, loadConfig } from '../../config/env';
import { DexService } from '../dex/dex.service';
import { VaultsService } from '../vaults/vaults.service';
import { StartTradingDto } from './dto/start-trading.dto';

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

type VaultState = {
  active: boolean;
  tokenIn: string;
  tokenOut: string;
  amountIn: string;
  minAmountOut: string;
  lastTrade?: TradeRecord;
};

@Injectable()
export class TradingService {
  private readonly config: AppConfig = loadConfig();
  private readonly vaults = new Map<string, VaultState>();

  constructor(
    private readonly dexService: DexService,
    private readonly vaultsService: VaultsService,
  ) {}

  listStrategies() {
    return [
      {
        id: 'mean-reversion',
        name: 'Mean Reversion (MVP)',
        description: 'Single trade trigger using configured thresholds.',
      },
    ];
  }

  async startTrading(
    vaultAddress: string,
    dto: StartTradingDto,
  ): Promise<VaultStatus> {
    this.ensureAddress(vaultAddress, 'vaultAddress');
    this.ensureAddress(dto.tokenIn, 'tokenIn');
    this.ensureAddress(dto.tokenOut, 'tokenOut');
    this.ensureAmount(dto.amountIn, 'amountIn');
    this.ensureAmount(dto.minAmountOut, 'minAmountOut');

    const state: VaultState = {
      active: true,
      tokenIn: dto.tokenIn,
      tokenOut: dto.tokenOut,
      amountIn: dto.amountIn,
      minAmountOut: dto.minAmountOut,
    };
    this.vaults.set(vaultAddress, state);

    const dryRun = dto.dryRun ?? this.config.dryRun;
    if (dryRun) {
      state.lastTrade = {
        executedAt: new Date().toISOString(),
        amountIn: dto.amountIn,
        minAmountOut: dto.minAmountOut,
        simulated: true,
      };
      return this.getStatus(vaultAddress);
    }

    const swap = await this.dexService.getSwapCallData({
      tokenIn: dto.tokenIn,
      tokenOut: dto.tokenOut,
      amountIn: dto.amountIn,
      fromAddress: vaultAddress,
      slippage: 1,
    });

    const execution = await this.vaultsService.executeTrade({
      vaultAddress,
      router: swap.router,
      tokenIn: dto.tokenIn,
      tokenOut: dto.tokenOut,
      amountIn: BigInt(dto.amountIn),
      minAmountOut: BigInt(dto.minAmountOut),
      data: swap.data,
    });

    state.lastTrade = {
      executedAt: new Date().toISOString(),
      amountIn: dto.amountIn,
      minAmountOut: dto.minAmountOut,
      transactionHash: execution.transactionHash,
      simulated: false,
    };

    return this.getStatus(vaultAddress);
  }

  stopTrading(vaultAddress: string): VaultStatus {
    const existing = this.vaults.get(vaultAddress);
    if (!existing) {
      return { active: false, lastTrade: null };
    }
    existing.active = false;
    return { active: false, lastTrade: existing.lastTrade ?? null };
  }

  async getStatus(vaultAddress: string): Promise<VaultStatus> {
    this.ensureAddress(vaultAddress, 'vaultAddress');
    const state = this.vaults.get(vaultAddress);
    const tokens = new Set<string>();

    if (state) {
      tokens.add(state.tokenIn);
      tokens.add(state.tokenOut);
    }

    for (const token of this.config.allowedTokens) {
      tokens.add(token);
    }

    const tokenList = Array.from(tokens);
    const balances = await Promise.all(
      tokenList.map((token) => this.vaultsService.getTokenBalance(vaultAddress, token)),
    );

    return {
      active: state?.active ?? false,
      tokenIn: state?.tokenIn,
      tokenOut: state?.tokenOut,
      balances: tokenList.map((token, index) => ({
        token,
        balance: balances[index],
      })),
      lastTrade: state?.lastTrade ?? null,
    };
  }

  private ensureAddress(value: string, field: string) {
    if (!ethers.isAddress(value)) {
      throw new BadRequestException(`Invalid ${field}`);
    }
  }

  private ensureAmount(value: string, field: string) {
    if (!value || value === '0') {
      throw new BadRequestException(`Invalid ${field}`);
    }
    try {
      if (BigInt(value) <= 0n) {
        throw new BadRequestException(`Invalid ${field}`);
      }
    } catch {
      throw new BadRequestException(`Invalid ${field}`);
    }
  }
}

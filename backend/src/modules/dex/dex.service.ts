import { BadRequestException, Injectable } from '@nestjs/common';
import axios from 'axios';
import { loadConfig } from '../../config/env';

export type SwapRequest = {
  tokenIn: string;
  tokenOut: string;
  amountIn: string;
  fromAddress: string;
  slippage: number;
};

export type SwapCallData = {
  router: string;
  data: string;
  value: string;
};

type OneInchSwapResponse = {
  tx?: {
    to?: string;
    data?: string;
    value?: string | number;
  };
};

@Injectable()
export class DexService {
  private readonly config = loadConfig();

  async getSwapCallData(request: SwapRequest): Promise<SwapCallData> {
    if (!request.tokenIn || !request.tokenOut) {
      throw new BadRequestException('Invalid swap tokens');
    }
    if (!request.amountIn || request.amountIn === '0') {
      throw new BadRequestException('Invalid amount');
    }

    const headers: Record<string, string> = {};
    if (this.config.dexApiKey) {
      headers.Authorization = `Bearer ${this.config.dexApiKey}`;
    }

    const response = await axios.get<OneInchSwapResponse>(
      `${this.config.dexApiBaseUrl}/swap`,
      {
        headers,
        params: {
          src: request.tokenIn,
          dst: request.tokenOut,
          amount: request.amountIn,
          from: request.fromAddress,
          slippage: request.slippage,
        },
      },
    );

    const tx = response.data?.tx;
    if (!tx?.data || !tx?.to) {
      throw new BadRequestException('Invalid DEX response');
    }

    const router = String(tx.to);
    if (this.config.dexRouterAddress) {
      const expected = this.config.dexRouterAddress.toLowerCase();
      if (router.toLowerCase() !== expected) {
        throw new BadRequestException('DEX router is not allowlisted');
      }
    }

    return {
      router,
      data: String(tx.data),
      value: String(tx.value ?? '0'),
    };
  }
}

import { IsBoolean, IsOptional, IsString, MinLength } from 'class-validator';

export class StartTradingDto {
  @IsString()
  @MinLength(1)
  tokenIn!: string;

  @IsString()
  @MinLength(1)
  tokenOut!: string;

  @IsString()
  @MinLength(1)
  amountIn!: string;

  @IsString()
  @MinLength(1)
  minAmountOut!: string;

  @IsOptional()
  @IsBoolean()
  dryRun?: boolean;
}

import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DexModule } from './modules/dex/dex.module';
import { TradingModule } from './modules/trading/trading.module';
import { VaultsModule } from './modules/vaults/vaults.module';

@Module({
  imports: [DexModule, VaultsModule, TradingModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

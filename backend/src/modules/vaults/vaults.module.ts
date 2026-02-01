import { Module } from '@nestjs/common';
import { VaultsService } from './vaults.service';

@Module({
  providers: [VaultsService],
  exports: [VaultsService],
})
export class VaultsModule {}

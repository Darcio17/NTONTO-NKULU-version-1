import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { IaModule } from '../ia/ia.module';
import { IrrigationController } from './irrigation.controller';
import { IrrigationService } from './irrigation.service';

@Module({
  imports: [AuthModule, IaModule],
  controllers: [IrrigationController],
  providers: [IrrigationService],
})
export class IrrigationModule {}

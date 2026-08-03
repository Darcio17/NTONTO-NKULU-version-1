import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ParcellesController } from './parcelles.controller';
import { ParcellesService } from './parcelles.service';

@Module({
  imports: [AuthModule],
  controllers: [ParcellesController],
  providers: [ParcellesService],
  exports: [ParcellesService],
})
export class ParcellesModule {}

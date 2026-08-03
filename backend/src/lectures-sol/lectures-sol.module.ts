import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { IaModule } from '../ia/ia.module';
import { LecturesSolController } from './lectures-sol.controller';
import { LecturesSolService } from './lectures-sol.service';

@Module({
  imports: [AuthModule, IaModule],
  controllers: [LecturesSolController],
  providers: [LecturesSolService],
  exports: [LecturesSolService],
})
export class LecturesSolModule {}

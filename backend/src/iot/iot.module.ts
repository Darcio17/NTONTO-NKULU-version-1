import { Module } from '@nestjs/common';
import { IotController } from './iot.controller';
import { LecturesSolModule } from '../lectures-sol/lectures-sol.module';

@Module({
  imports: [LecturesSolModule],
  controllers: [IotController],
})
export class IotModule {}

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ParcellesModule } from './parcelles/parcelles.module';
import { LecturesSolModule } from './lectures-sol/lectures-sol.module';
import { DiagnosticsModule } from './diagnostics/diagnostics.module';
import { IrrigationModule } from './irrigation/irrigation.module';
import { AlertesModule } from './alertes/alertes.module';
import { IaModule } from './ia/ia.module';
import { IotModule } from './iot/iot.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    ParcellesModule,
    LecturesSolModule,
    DiagnosticsModule,
    IrrigationModule,
    AlertesModule,
    IaModule,
    IotModule,
  ],
})
export class AppModule {}

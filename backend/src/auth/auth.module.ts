import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { SupabaseGuard } from './supabase.guard';

@Module({
  imports: [
    JwtModule.register({}), // secret fourni dynamiquement dans le guard
  ],
  providers: [SupabaseGuard],
  exports: [SupabaseGuard, JwtModule],
})
export class AuthModule {}

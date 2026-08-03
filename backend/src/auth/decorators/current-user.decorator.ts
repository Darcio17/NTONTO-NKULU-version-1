import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { SupabaseUser } from '../supabase.guard';

// Usage dans un controller : @CurrentUser() user: SupabaseUser
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): SupabaseUser => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);

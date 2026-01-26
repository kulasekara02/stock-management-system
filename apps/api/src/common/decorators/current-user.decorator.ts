import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { ITokenPayload } from '@stock-management/shared';

export const CurrentUser = createParamDecorator(
  (data: keyof ITokenPayload | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as ITokenPayload;

    if (data) {
      return user?.[data];
    }

    return user;
  },
);

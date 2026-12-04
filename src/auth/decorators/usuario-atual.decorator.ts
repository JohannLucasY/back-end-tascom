import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { PayloadJwt } from '../payload-jwt.interface';

/** Injeta no parâmetro o payload do JWT do usuário logado. */
export const UsuarioAtual = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): PayloadJwt =>
    ctx.switchToHttp().getRequest<Request & { user: PayloadJwt }>().user,
);

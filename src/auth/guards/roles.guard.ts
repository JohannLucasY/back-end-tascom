import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { Papel } from '../../usuarios/entities/usuario.entity';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { PayloadJwt } from '../payload-jwt.interface';

/** Roda depois do AuthGuard e confere o papel exigido por @Roles(). */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const papeis = this.reflector.getAllAndOverride<Papel[]>(ROLES_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!papeis?.length) return true;

    const { user } = ctx
      .switchToHttp()
      .getRequest<Request & { user?: PayloadJwt }>();
    if (!user || !papeis.includes(user.papel)) {
      throw new ForbiddenException(
        'Você não tem permissão para acessar este recurso',
      );
    }
    return true;
  }
}

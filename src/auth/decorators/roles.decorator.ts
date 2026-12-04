import { SetMetadata } from '@nestjs/common';
import { Papel } from '../../usuarios/entities/usuario.entity';

export const ROLES_KEY = 'roles';

/** Restringe a rota aos papéis informados (ex.: @Roles('admin')). */
export const Roles = (...papeis: Papel[]) => SetMetadata(ROLES_KEY, papeis);

import { Papel } from '../usuarios/entities/usuario.entity';

/** Dados guardados dentro do token JWT. */
export interface PayloadJwt {
  /** Campo padrão do JWT para o id do usuário. */
  sub: number;
  email: string;
  papel: Papel;
}

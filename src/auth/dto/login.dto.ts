import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  /** @example "admin@biblioteca.com" */
  @IsEmail({}, { message: 'email deve ser um e-mail válido' })
  email: string;

  /** @example "admin123" */
  @IsString({ message: 'senha deve ser um texto' })
  @IsNotEmpty({ message: 'senha é obrigatória' })
  senha: string;
}

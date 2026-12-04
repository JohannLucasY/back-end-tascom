import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class CadastroDto {
  /** @example "Maria Silva" */
  @IsString({ message: 'nome deve ser um texto' })
  @IsNotEmpty({ message: 'nome é obrigatório' })
  @MaxLength(100, { message: 'nome deve ter no máximo 100 caracteres' })
  nome: string;

  /** @example "maria@email.com" */
  @IsEmail({}, { message: 'email deve ser um e-mail válido' })
  email: string;

  /** @example "senha123" */
  @IsString({ message: 'senha deve ser um texto' })
  @MinLength(6, { message: 'senha deve ter no mínimo 6 caracteres' })
  senha: string;
}

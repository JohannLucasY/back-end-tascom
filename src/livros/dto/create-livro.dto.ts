import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateLivroDto {
  /** @example "Dom Casmurro" */
  @IsString({ message: 'titulo deve ser um texto' })
  @IsNotEmpty({ message: 'titulo é obrigatório' })
  @MaxLength(200, { message: 'titulo deve ter no máximo 200 caracteres' })
  titulo: string;

  /** @example "Machado de Assis" */
  @IsString({ message: 'autor deve ser um texto' })
  @IsNotEmpty({ message: 'autor é obrigatório' })
  @MaxLength(150, { message: 'autor deve ter no máximo 150 caracteres' })
  autor: string;

  /**
   * ISBN-10 ou ISBN-13, só números (o último dígito do ISBN-10 pode ser X)
   * @example "9788535910682"
   */
  @Matches(/^(\d{9}[\dX]|\d{13})$/, {
    message: 'isbn deve ter 10 ou 13 dígitos, sem traços',
  })
  isbn: string;

  /** @example 1899 */
  @IsInt({ message: 'anoPublicacao deve ser um número inteiro' })
  @Min(1000, { message: 'anoPublicacao deve ser no mínimo 1000' })
  @Max(new Date().getFullYear(), {
    message: 'anoPublicacao não pode ser no futuro',
  })
  anoPublicacao: number;

  /**
   * Quantidade de exemplares (padrão 1)
   * @example 3
   */
  @IsOptional()
  @IsInt({ message: 'quantidadeTotal deve ser um número inteiro' })
  @Min(1, { message: 'quantidadeTotal deve ser no mínimo 1' })
  quantidadeTotal?: number;
}

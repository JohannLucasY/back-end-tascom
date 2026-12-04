import { IsInt, IsPositive } from 'class-validator';

export class CreateEmprestimoDto {
  /**
   * Id do livro a ser emprestado para o usuário logado
   * @example 1
   */
  @IsInt({ message: 'livroId deve ser um número inteiro' })
  @IsPositive({ message: 'livroId deve ser positivo' })
  livroId: number;
}

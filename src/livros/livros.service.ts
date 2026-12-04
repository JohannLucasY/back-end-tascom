import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Emprestimo } from '../emprestimos/entities/emprestimo.entity';
import { CreateLivroDto } from './dto/create-livro.dto';
import { UpdateLivroDto } from './dto/update-livro.dto';
import { Livro } from './entities/livro.entity';

@Injectable()
export class LivrosService {
  constructor(
    @InjectRepository(Livro)
    private readonly livrosRepository: Repository<Livro>,
    @InjectRepository(Emprestimo)
    private readonly emprestimosRepository: Repository<Emprestimo>,
  ) {}

  async criar(dto: CreateLivroDto): Promise<Livro> {
    await this.garantirIsbnLivre(dto.isbn);

    const quantidadeTotal = dto.quantidadeTotal ?? 1;
    const livro = this.livrosRepository.create({
      ...dto,
      quantidadeTotal,
      quantidadeDisponivel: quantidadeTotal,
    });
    return this.livrosRepository.save(livro);
  }

  listar(): Promise<Livro[]> {
    return this.livrosRepository.find({ order: { titulo: 'ASC' } });
  }

  async buscarPorId(id: number): Promise<Livro> {
    const livro = await this.livrosRepository.findOneBy({ id });
    if (!livro) {
      throw new NotFoundException(`Livro ${id} não encontrado`);
    }
    return livro;
  }

  async atualizar(id: number, dto: UpdateLivroDto): Promise<Livro> {
    const livro = await this.buscarPorId(id);

    if (dto.isbn && dto.isbn !== livro.isbn) {
      await this.garantirIsbnLivre(dto.isbn);
    }

    if (dto.quantidadeTotal !== undefined) {
      const emprestados = livro.quantidadeTotal - livro.quantidadeDisponivel;
      if (dto.quantidadeTotal < emprestados) {
        throw new ConflictException(
          `quantidadeTotal não pode ser menor que os ${emprestados} exemplares emprestados`,
        );
      }
      livro.quantidadeDisponivel = dto.quantidadeTotal - emprestados;
    }

    Object.assign(livro, dto);
    return this.livrosRepository.save(livro);
  }

  async remover(id: number): Promise<void> {
    const livro = await this.buscarPorId(id);

    const emAberto = await this.emprestimosRepository.countBy({
      livroId: id,
      dataDevolucao: IsNull(),
    });
    if (emAberto > 0) {
      throw new ConflictException(
        'Não é possível remover um livro com empréstimos em aberto',
      );
    }

    await this.livrosRepository.remove(livro);
  }

  private async garantirIsbnLivre(isbn: string): Promise<void> {
    if (await this.livrosRepository.existsBy({ isbn })) {
      throw new ConflictException('Já existe um livro com este ISBN');
    }
  }
}

import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, IsNull, Repository } from 'typeorm';
import type { PayloadJwt } from '../auth/payload-jwt.interface';
import { Livro } from '../livros/entities/livro.entity';
import { CreateEmprestimoDto } from './dto/create-emprestimo.dto';
import { Emprestimo } from './entities/emprestimo.entity';

/** Prazo padrão de um empréstimo. */
const PRAZO_EM_DIAS = 14;

@Injectable()
export class EmprestimosService {
  constructor(
    @InjectRepository(Emprestimo)
    private readonly emprestimosRepository: Repository<Emprestimo>,
    private readonly dataSource: DataSource,
  ) {}

  /** Empresta um livro para o usuário logado e baixa um exemplar do estoque. */
  async criar(dto: CreateEmprestimoDto, usuario: PayloadJwt): Promise<Emprestimo> {
    const id = await this.dataSource.transaction(async (manager) => {
      const livro = await manager.findOneBy(Livro, { id: dto.livroId });
      if (!livro) {
        throw new NotFoundException(`Livro ${dto.livroId} não encontrado`);
      }
      if (livro.quantidadeDisponivel <= 0) {
        throw new ConflictException(
          'Não há exemplares disponíveis deste livro no momento',
        );
      }

      const jaEmprestado = await manager.existsBy(Emprestimo, {
        livroId: livro.id,
        usuarioId: usuario.sub,
        dataDevolucao: IsNull(),
      });
      if (jaEmprestado) {
        throw new ConflictException(
          'Você já tem um empréstimo em aberto deste livro',
        );
      }

      const dataPrevistaDevolucao = new Date();
      dataPrevistaDevolucao.setDate(dataPrevistaDevolucao.getDate() + PRAZO_EM_DIAS);

      livro.quantidadeDisponivel -= 1;
      await manager.save(livro);

      const emprestimo = await manager.save(
        manager.create(Emprestimo, {
          livroId: livro.id,
          usuarioId: usuario.sub,
          dataPrevistaDevolucao,
          dataDevolucao: null,
        }),
      );
      return emprestimo.id;
    });

    return this.buscarPorId(id, usuario);
  }

  /** Admin vê todos os empréstimos; usuário comum vê só os seus. */
  listar(usuario: PayloadJwt): Promise<Emprestimo[]> {
    return this.emprestimosRepository.find({
      where: usuario.papel === 'admin' ? {} : { usuarioId: usuario.sub },
      relations: { livro: true, usuario: true },
      order: { id: 'DESC' },
    });
  }

  async buscarPorId(id: number, usuario: PayloadJwt): Promise<Emprestimo> {
    const emprestimo = await this.emprestimosRepository.findOne({
      where: { id },
      relations: { livro: true, usuario: true },
    });
    if (!emprestimo) {
      throw new NotFoundException(`Empréstimo ${id} não encontrado`);
    }
    if (usuario.papel !== 'admin' && emprestimo.usuarioId !== usuario.sub) {
      throw new ForbiddenException('Este empréstimo pertence a outro usuário');
    }
    return emprestimo;
  }

  /** Registra a devolução e devolve o exemplar ao estoque. */
  async devolver(id: number, usuario: PayloadJwt): Promise<Emprestimo> {
    const emprestimo = await this.buscarPorId(id, usuario);
    if (emprestimo.dataDevolucao) {
      throw new ConflictException('Este empréstimo já foi devolvido');
    }

    await this.dataSource.transaction(async (manager) => {
      await manager.update(Emprestimo, id, { dataDevolucao: new Date() });
      await manager.increment(
        Livro,
        { id: emprestimo.livroId },
        'quantidadeDisponivel',
        1,
      );
    });

    return this.buscarPorId(id, usuario);
  }
}

import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { UsuarioAtual } from '../auth/decorators/usuario-atual.decorator';
import type { PayloadJwt } from '../auth/payload-jwt.interface';
import { CreateEmprestimoDto } from './dto/create-emprestimo.dto';
import { EmprestimosService } from './emprestimos.service';
import { Emprestimo } from './entities/emprestimo.entity';

@ApiTags('emprestimos')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Token ausente ou inválido' })
@Controller('emprestimos')
export class EmprestimosController {
  constructor(private readonly emprestimosService: EmprestimosService) {}

  /** Pega um livro emprestado para o usuário logado (prazo de 14 dias). */
  @Post()
  @ApiCreatedResponse({ type: Emprestimo })
  @ApiBadRequestResponse({ description: 'Dados inválidos' })
  @ApiNotFoundResponse({ description: 'Livro não encontrado' })
  @ApiConflictResponse({
    description: 'Sem exemplares disponíveis ou empréstimo do mesmo livro em aberto',
  })
  criar(@Body() dto: CreateEmprestimoDto, @UsuarioAtual() usuario: PayloadJwt) {
    return this.emprestimosService.criar(dto, usuario);
  }

  /** Lista empréstimos: todos para admin, só os próprios para usuário comum. */
  @Get()
  @ApiOkResponse({ type: [Emprestimo] })
  listar(@UsuarioAtual() usuario: PayloadJwt) {
    return this.emprestimosService.listar(usuario);
  }

  /** Detalhes de um empréstimo (dono ou admin). */
  @Get(':id')
  @ApiOkResponse({ type: Emprestimo })
  @ApiForbiddenResponse({ description: 'Empréstimo de outro usuário' })
  @ApiNotFoundResponse({ description: 'Empréstimo não encontrado' })
  buscarPorId(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioAtual() usuario: PayloadJwt,
  ) {
    return this.emprestimosService.buscarPorId(id, usuario);
  }

  /** Registra a devolução do livro (dono ou admin). */
  @Patch(':id/devolucao')
  @ApiOkResponse({ type: Emprestimo })
  @ApiForbiddenResponse({ description: 'Empréstimo de outro usuário' })
  @ApiNotFoundResponse({ description: 'Empréstimo não encontrado' })
  @ApiConflictResponse({ description: 'Empréstimo já devolvido' })
  devolver(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioAtual() usuario: PayloadJwt,
  ) {
    return this.emprestimosService.devolver(id, usuario);
  }
}

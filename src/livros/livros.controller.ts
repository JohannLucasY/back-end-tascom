import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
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
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { CreateLivroDto } from './dto/create-livro.dto';
import { UpdateLivroDto } from './dto/update-livro.dto';
import { Livro } from './entities/livro.entity';
import { LivrosService } from './livros.service';

@ApiTags('livros')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Token ausente ou inválido' })
@Controller('livros')
export class LivrosController {
  constructor(private readonly livrosService: LivrosService) {}

  /** Cadastra um livro (somente admin). */
  @Roles('admin')
  @Post()
  @ApiCreatedResponse({ type: Livro })
  @ApiBadRequestResponse({ description: 'Dados inválidos' })
  @ApiForbiddenResponse({ description: 'Somente administradores' })
  @ApiConflictResponse({ description: 'ISBN já cadastrado' })
  criar(@Body() dto: CreateLivroDto) {
    return this.livrosService.criar(dto);
  }

  /** Lista todos os livros do acervo. */
  @Get()
  @ApiOkResponse({ type: [Livro] })
  listar() {
    return this.livrosService.listar();
  }

  /** Detalhes de um livro. */
  @Get(':id')
  @ApiOkResponse({ type: Livro })
  @ApiNotFoundResponse({ description: 'Livro não encontrado' })
  buscarPorId(@Param('id', ParseIntPipe) id: number) {
    return this.livrosService.buscarPorId(id);
  }

  /** Atualiza um livro (somente admin). */
  @Roles('admin')
  @Patch(':id')
  @ApiOkResponse({ type: Livro })
  @ApiBadRequestResponse({ description: 'Dados inválidos' })
  @ApiForbiddenResponse({ description: 'Somente administradores' })
  @ApiNotFoundResponse({ description: 'Livro não encontrado' })
  @ApiConflictResponse({ description: 'ISBN já cadastrado ou quantidade inválida' })
  atualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateLivroDto,
  ) {
    return this.livrosService.atualizar(id, dto);
  }

  /** Remove um livro sem empréstimos em aberto (somente admin). */
  @Roles('admin')
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: 'Livro removido' })
  @ApiForbiddenResponse({ description: 'Somente administradores' })
  @ApiNotFoundResponse({ description: 'Livro não encontrado' })
  @ApiConflictResponse({ description: 'Livro com empréstimos em aberto' })
  remover(@Param('id', ParseIntPipe) id: number) {
    return this.livrosService.remover(id);
  }
}

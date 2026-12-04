import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { Public } from './decorators/public.decorator';
import { UsuarioAtual } from './decorators/usuario-atual.decorator';
import { CadastroDto } from './dto/cadastro.dto';
import { LoginDto } from './dto/login.dto';
import type { PayloadJwt } from './payload-jwt.interface';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /** Cria uma conta de usuário comum. */
  @Public()
  @Post('cadastro')
  @ApiCreatedResponse({ description: 'Usuário cadastrado' })
  @ApiConflictResponse({ description: 'E-mail já cadastrado' })
  cadastrar(@Body() dto: CadastroDto) {
    return this.authService.cadastrar(dto);
  }

  /** Faz login e devolve o token JWT (máximo de 5 tentativas por minuto). */
  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOkResponse({ description: 'Login realizado, retorna { access_token }' })
  @ApiUnauthorizedResponse({ description: 'E-mail ou senha inválidos' })
  @ApiTooManyRequestsResponse({ description: 'Muitas tentativas de login' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  /** Dados do usuário logado. */
  @ApiBearerAuth()
  @Get('perfil')
  @ApiOkResponse({ description: 'Perfil do usuário logado' })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido' })
  perfil(@UsuarioAtual() usuario: PayloadJwt) {
    return this.authService.perfil(usuario.sub);
  }
}

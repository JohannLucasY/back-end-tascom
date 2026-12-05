import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Usuario } from '../usuarios/entities/usuario.entity';
import { UsuariosService } from '../usuarios/usuarios.service';
import { CadastroDto } from './dto/cadastro.dto';
import { LoginDto } from './dto/login.dto';
import { PayloadJwt } from './payload-jwt.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly jwt: JwtService,
  ) {}

  /** Todo cadastro público recebe o papel "usuario". */
  cadastrar(dto: CadastroDto): Promise<Usuario> {
    return this.usuariosService.criar({ ...dto, papel: 'usuario' });
  }

  /** Confere a senha com bcrypt e assina um token com prazo de validade. */
  async login(dto: LoginDto): Promise<{ access_token: string }> {
    const usuario = await this.usuariosService.buscarPorEmailComSenha(dto.email);
    if (!usuario || !(await bcrypt.compare(dto.senha, usuario.senha))) {
      throw new UnauthorizedException('E-mail ou senha inválidos');
    }

    const payload: PayloadJwt = {
      sub: usuario.id,
      email: usuario.email,
      papel: usuario.papel,
    };
    return { access_token: await this.jwt.signAsync(payload) };
  }

  perfil(usuarioId: number): Promise<Usuario> {
    return this.usuariosService.buscarPorId(usuarioId);
  }
}

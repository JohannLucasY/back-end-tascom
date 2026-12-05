import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { Papel, Usuario } from './entities/usuario.entity';

interface DadosNovoUsuario {
  nome: string;
  email: string;
  senha: string;
  papel?: Papel;
}

@Injectable()
export class UsuariosService implements OnApplicationBootstrap {
  private readonly logger = new Logger(UsuariosService.name);

  constructor(
    @InjectRepository(Usuario)
    private readonly usuariosRepository: Repository<Usuario>,
    private readonly config: ConfigService,
  ) {}

  /** Cria o administrador definido no .env, caso ainda não exista. */
  async onApplicationBootstrap(): Promise<void> {
    const email = this.config.get<string>('ADMIN_EMAIL');
    const senha = this.config.get<string>('ADMIN_SENHA');
    if (!email || !senha) return;

    const existe = await this.usuariosRepository.existsBy({ email });
    if (existe) return;

    await this.criar({
      nome: this.config.get<string>('ADMIN_NOME', 'Administrador'),
      email,
      senha,
      papel: 'admin',
    });
    this.logger.log(`Administrador inicial criado: ${email}`);
  }

  async criar(dados: DadosNovoUsuario): Promise<Usuario> {
    const email = dados.email.toLowerCase();
    if (await this.usuariosRepository.existsBy({ email })) {
      throw new ConflictException('Já existe um usuário com este e-mail');
    }

    const senha = await bcrypt.hash(dados.senha, 10);
    const usuario = await this.usuariosRepository.save(
      this.usuariosRepository.create({
        nome: dados.nome,
        email,
        senha,
        papel: dados.papel ?? 'usuario',
      }),
    );

    return this.buscarPorId(usuario.id);
  }

  async buscarPorId(id: number): Promise<Usuario> {
    const usuario = await this.usuariosRepository.findOneBy({ id });
    if (!usuario) {
      throw new NotFoundException(`Usuário ${id} não encontrado`);
    }
    return usuario;
  }

  /** Inclui o hash da senha, que normalmente fica de fora das consultas. */
  buscarPorEmailComSenha(email: string): Promise<Usuario | null> {
    return this.usuariosRepository
      .createQueryBuilder('usuario')
      .addSelect('usuario.senha')
      .where('usuario.email = :email', { email: email.toLowerCase() })
      .getOne();
  }
}

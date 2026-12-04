import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Emprestimo } from '../../emprestimos/entities/emprestimo.entity';

export type Papel = 'admin' | 'usuario';

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nome: string;

  @Column({ unique: true })
  email: string;

  /** Hash bcrypt. Nunca é retornado nas consultas por padrão. */
  @Column({ select: false })
  senha: string;

  @Column({ type: 'varchar', default: 'usuario' })
  papel: Papel;

  @CreateDateColumn()
  criadoEm: Date;

  @OneToMany(() => Emprestimo, (emprestimo) => emprestimo.usuario)
  emprestimos: Emprestimo[];
}

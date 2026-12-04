import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Livro } from '../../livros/entities/livro.entity';
import { Usuario } from '../../usuarios/entities/usuario.entity';

@Entity('emprestimos')
export class Emprestimo {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  livroId: number;

  @ManyToOne(() => Livro, (livro) => livro.emprestimos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'livroId' })
  livro: Livro;

  @Column()
  usuarioId: number;

  @ManyToOne(() => Usuario, (usuario) => usuario.emprestimos, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'usuarioId' })
  usuario: Usuario;

  @CreateDateColumn()
  dataEmprestimo: Date;

  @Column({ type: 'datetime' })
  dataPrevistaDevolucao: Date;

  /** Fica nulo enquanto o livro não é devolvido. */
  @Column({ type: 'datetime', nullable: true })
  dataDevolucao: Date | null;
}

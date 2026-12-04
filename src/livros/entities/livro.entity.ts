import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Emprestimo } from '../../emprestimos/entities/emprestimo.entity';

@Entity('livros')
export class Livro {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  titulo: string;

  @Column()
  autor: string;

  @Column({ unique: true })
  isbn: string;

  @Column({ type: 'integer' })
  anoPublicacao: number;

  /** Total de exemplares que a biblioteca possui. */
  @Column({ type: 'integer', default: 1 })
  quantidadeTotal: number;

  /** Exemplares disponíveis para empréstimo agora. */
  @Column({ type: 'integer', default: 1 })
  quantidadeDisponivel: number;

  @CreateDateColumn()
  criadoEm: Date;

  @OneToMany(() => Emprestimo, (emprestimo) => emprestimo.livro)
  emprestimos: Emprestimo[];
}

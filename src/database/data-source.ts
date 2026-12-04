import { config } from 'dotenv';
import { DataSource } from 'typeorm';

config();

/**
 * Configuração usada pelo CLI do TypeORM (migration:generate/run/revert).
 * O CLI roda fora do Nest, por isso lê o .env por conta própria.
 */
export default new DataSource({
  type: 'better-sqlite3',
  database: process.env.DB_PATH ?? 'dados.sqlite',
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  synchronize: false,
});

import { MigrationInterface, QueryRunner } from "typeorm";

export class Inicial1796400821531 implements MigrationInterface {
    name = 'Inicial1796400821531'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "livros" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "titulo" varchar NOT NULL, "autor" varchar NOT NULL, "isbn" varchar NOT NULL, "anoPublicacao" integer NOT NULL, "quantidadeTotal" integer NOT NULL DEFAULT (1), "quantidadeDisponivel" integer NOT NULL DEFAULT (1), "criadoEm" datetime NOT NULL DEFAULT (datetime('now')), CONSTRAINT "UQ_af619d4f3297f10337117d0738f" UNIQUE ("isbn"))`);
        await queryRunner.query(`CREATE TABLE "usuarios" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "nome" varchar NOT NULL, "email" varchar NOT NULL, "senha" varchar NOT NULL, "papel" varchar NOT NULL DEFAULT ('usuario'), "criadoEm" datetime NOT NULL DEFAULT (datetime('now')), CONSTRAINT "UQ_446adfc18b35418aac32ae0b7b5" UNIQUE ("email"))`);
        await queryRunner.query(`CREATE TABLE "emprestimos" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "livroId" integer NOT NULL, "usuarioId" integer NOT NULL, "dataEmprestimo" datetime NOT NULL DEFAULT (datetime('now')), "dataPrevistaDevolucao" datetime NOT NULL, "dataDevolucao" datetime)`);
        await queryRunner.query(`CREATE TABLE "temporary_emprestimos" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "livroId" integer NOT NULL, "usuarioId" integer NOT NULL, "dataEmprestimo" datetime NOT NULL DEFAULT (datetime('now')), "dataPrevistaDevolucao" datetime NOT NULL, "dataDevolucao" datetime, CONSTRAINT "FK_b2001f591891911adce9bde83e6" FOREIGN KEY ("livroId") REFERENCES "livros" ("id") ON DELETE CASCADE ON UPDATE NO ACTION, CONSTRAINT "FK_bd716b276d8b8629bd608486c12" FOREIGN KEY ("usuarioId") REFERENCES "usuarios" ("id") ON DELETE CASCADE ON UPDATE NO ACTION)`);
        await queryRunner.query(`INSERT INTO "temporary_emprestimos"("id", "livroId", "usuarioId", "dataEmprestimo", "dataPrevistaDevolucao", "dataDevolucao") SELECT "id", "livroId", "usuarioId", "dataEmprestimo", "dataPrevistaDevolucao", "dataDevolucao" FROM "emprestimos"`);
        await queryRunner.query(`DROP TABLE "emprestimos"`);
        await queryRunner.query(`ALTER TABLE "temporary_emprestimos" RENAME TO "emprestimos"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "emprestimos" RENAME TO "temporary_emprestimos"`);
        await queryRunner.query(`CREATE TABLE "emprestimos" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "livroId" integer NOT NULL, "usuarioId" integer NOT NULL, "dataEmprestimo" datetime NOT NULL DEFAULT (datetime('now')), "dataPrevistaDevolucao" datetime NOT NULL, "dataDevolucao" datetime)`);
        await queryRunner.query(`INSERT INTO "emprestimos"("id", "livroId", "usuarioId", "dataEmprestimo", "dataPrevistaDevolucao", "dataDevolucao") SELECT "id", "livroId", "usuarioId", "dataEmprestimo", "dataPrevistaDevolucao", "dataDevolucao" FROM "temporary_emprestimos"`);
        await queryRunner.query(`DROP TABLE "temporary_emprestimos"`);
        await queryRunner.query(`DROP TABLE "emprestimos"`);
        await queryRunner.query(`DROP TABLE "usuarios"`);
        await queryRunner.query(`DROP TABLE "livros"`);
    }

}

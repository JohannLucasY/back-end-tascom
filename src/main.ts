import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({ origin: '*' });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Biblioteca API')
    .setDescription(
      'API de gerenciamento de biblioteca: livros, empréstimos e autenticação JWT. ' +
        'Faça login em /auth/login, copie o access_token e clique em Authorize.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const documento = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, documento, {
    swaggerOptions: { persistAuthorization: true },
  });

  const porta = process.env.PORT ?? 3000;
  await app.listen(porta);
  console.log(`API rodando em http://localhost:${porta} | Swagger em /docs`);
}
void bootstrap();

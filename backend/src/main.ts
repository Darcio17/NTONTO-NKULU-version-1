import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Préfixe global
  app.setGlobalPrefix('api');

  // Validation automatique des DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,       // supprime les champs non déclarés dans le DTO
      transform: true,       // convertit les types automatiquement
      forbidNonWhitelisted: false,
    }),
  );

  // CORS — autorise le frontend React Native (et Expo Go)
  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    allowedHeaders: 'Content-Type, Authorization',
  });

  // Swagger UI — accessible sur /api/docs
  const config = new DocumentBuilder()
    .setTitle('NTOTO NKULU API')
    .setDescription('API AgroSmart — Congo-Brazzaville')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT ?? 3001;
  await app.listen(port);
  console.log(`\n🌱 NTOTO NKULU API démarrée sur http://localhost:${port}/api`);
  console.log(`📖 Swagger docs : http://localhost:${port}/api/docs\n`);
}
bootstrap();

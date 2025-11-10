import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Habilitar CORS para desarrollo y producción
  app.enableCors({
    origin: [
      'http://localhost:4200',                   // desarrollo local
      'http://guateplast-challenge-mrkzzcndvj.dynamic-m.com:5009',
      'http://guateplast-challenge-mrkzzcndvj.dynamic-m.com:5007'

    ],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization'],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
  });

  // Puerto dinámico asignado por Railway o 3000 por defecto
  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`Server running on port ${port}`);
}
bootstrap();

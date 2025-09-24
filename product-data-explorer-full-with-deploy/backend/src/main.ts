import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.enableCors({ origin: process.env.FRONTEND_ORIGIN || '*' });

  const config = new DocumentBuilder()
    .setTitle('Product Data Explorer API')
    .setDescription('API for Product Data Explorer')
    .setVersion('1.0')
    .build();
  const doc = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, doc);

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log('Backend listening on', port);
  console.log('Swagger docs available at /api/docs');
}
bootstrap();

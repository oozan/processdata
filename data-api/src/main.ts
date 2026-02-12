import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { VersioningType } from '@nestjs/common';

// bootstrap boostraps the application and runs the necessary tasks for the API service.
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('processhistorydata');

  app.enableVersioning({
    type: VersioningType.URI,
  });

  const config = new DocumentBuilder()
    .setTitle('Industrial Telemetry Data API')
    .setDescription(
      'HTTP API for querying historical and aggregated telemetry values from multiple production sites.',
    )
    .setVersion('API version 1.7 and version 2.0')
    //.addTag('Process History Data')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const corsOrigins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',')
        .map((origin) => origin.trim())
        .filter((origin) => origin.length > 0)
    : ['http://localhost:3000'];

  const options = {
    origin: corsOrigins,
    methods: 'GET,HEAD',
    preflightContinue: false,
    optionsSuccessStatus: 204,
  };

  app.enableCors(options);
  await app.listen(process.env.PORT || 3001);
}

bootstrap();

import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from '@common/filters';
import { TransformInterceptor } from '@common/interceptors';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { SwaggerService } from 'src/swagger.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
 app.enableCors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: '*', // cho phép tất cả header
  });
  
  // Global pipes for validation
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    // forbidNonWhitelisted: true,
    transform: true,
    transformOptions: {
      enableImplicitConversion: true,
    },
  }));
   // Global filters and interceptors
   app.useGlobalFilters(new HttpExceptionFilter());
   app.useGlobalInterceptors(new TransformInterceptor());
   // ✅ Auto serialize response từ DTO
  app.useGlobalInterceptors(
    new ClassSerializerInterceptor(app.get(Reflector)),
  );
   // Global prefix
  app.setGlobalPrefix('api/v1');
   // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('Electronics Store API')
    .setDescription('API for electronics store management')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  app.use('/api/v1/swagger-doc', (req, res) => res.json(document));
  SwaggerModule.setup('api/docs', app, document);
  const swaggerService = app.get(SwaggerService);
  swaggerService.setDocument(document);
  const port = process.env.PORT || 3001;
  await app.listen(port, 'localhost');
  process.env.BASE_URL = await app.getUrl();
  console.log(`🚀 Application is running on: ${await app.getUrl()}`);
  console.log(`📚 Swagger documentation: ${await app.getUrl()}/api/docs`);
}
bootstrap();

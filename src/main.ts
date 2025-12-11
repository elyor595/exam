import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from './validation/validation.pipe';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe());

  const config = new DocumentBuilder()
    .setTitle('Cyber API')
    .setDescription('Cyber API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const doc = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, doc);

  const PORT = process.env.PORT || 3000

  await app.listen(PORT, () => {
    console.log("Cyber server running at: http://localhost:4001");
    console.log("Swagger documanatation: http://localhost:4001/api");
  });
}
bootstrap();

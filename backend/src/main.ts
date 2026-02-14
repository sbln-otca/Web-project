import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const uploadsPath = join(process.cwd(), 'uploads');
  app.useStaticAssets(uploadsPath, { prefix: '/uploads/', setHeaders: (res) => res.set('Cache-Control', 'public, max-age=86400') });

  if (process.env.NODE_ENV === 'production') {
    const frontendPath = join(process.cwd(), 'dist', 'frontend');
    app.useStaticAssets(frontendPath, { index: false, setHeaders: (res) => res.set('Cache-Control', 'public, max-age=31536000') });
    // SPA fallback до маршрутов Nest: GET не /api и не /uploads → index.html
    app.use((req: any, res: any, next: any) => {
      if (req.method === 'GET' && !req.path.startsWith('/api') && !req.path.startsWith('/uploads')) {
        return res.sendFile(join(frontendPath, 'index.html'));
      }
      next();
    });
  }

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());

  app.enableCors({
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:5173'],
    credentials: true,
  });

  app.setGlobalPrefix('api');

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`RecipeVault API running on http://localhost:${port}`);
}
bootstrap().catch(console.error);

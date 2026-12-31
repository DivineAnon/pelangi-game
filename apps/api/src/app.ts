import { Module, ValidationPipe } from '@nestjs/common';
import { APP_GUARD, NestFactory } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import helmet from 'helmet';
import { AuthGuard } from './auth.guard.ts';
import { ChildDataController, ChildrenController, SessionsController } from './children.controller.ts';
import { ContentController } from './content.controller.ts';
import { ContentService } from './content.service.ts';
import { DataInterceptor, ErrorFilter } from './http.ts';
import { ParentController } from './parent.controller.ts';
import { PrismaService } from './prisma.service.ts';
import { ProgressService } from './progress.service.ts';

const APP_ORIGINS = ['capacitor://localhost', 'https://localhost'];

function secret() {
  const s = process.env.JWT_SECRET ?? '';
  if (s.length < 32) throw new Error('JWT_SECRET must have at least 32 characters. See apps/api/.env.example');
  return s;
}

@Module({
  imports: [
    JwtModule.registerAsync({ useFactory: () => ({ secret: secret(), signOptions: { algorithm: 'HS256' }, verifyOptions: { algorithms: ['HS256'] } }) }),
    // shortcut: counts in memory, use a shared store once the API runs on more than one server
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 300 }]),
  ],
  controllers: [ParentController, ChildrenController, SessionsController, ChildDataController, ContentController],
  providers: [PrismaService, ContentService, ProgressService, { provide: APP_GUARD, useClass: ThrottlerGuard }, { provide: APP_GUARD, useClass: AuthGuard }],
})
export class AppModule {}

export async function createApp() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { logger: ['error', 'warn'], abortOnError: false });
  // Request limits need the visitor's own address. Only a proxy on this machine (the tunnel) is believed unless configured otherwise.
  const proxy = process.env.TRUST_PROXY || 'loopback';
  app.set('trust proxy', /^\d+$/.test(proxy) ? Number(proxy) : proxy);
  app.use(helmet());
  app.useBodyParser('json', { limit: '1mb' });
  app.enableCors({ origin: [...APP_ORIGINS, ...(process.env.WEB_ORIGINS ?? '').split(',').filter(Boolean)], methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], allowedHeaders: ['authorization', 'content-type'], maxAge: 86_400 });
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.useGlobalInterceptors(new DataInterceptor());
  app.useGlobalFilters(new ErrorFilter());
  app.enableShutdownHooks();
  return app;
}

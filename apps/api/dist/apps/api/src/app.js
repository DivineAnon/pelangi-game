var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module, ValidationPipe } from '@nestjs/common';
import { APP_GUARD, NestFactory } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import helmet from 'helmet';
import { AuthGuard } from "./auth.guard.js";
import { ChildDataController, ChildrenController, SessionsController } from "./children.controller.js";
import { ContentController } from "./content.controller.js";
import { ContentService } from "./content.service.js";
import { DataInterceptor, ErrorFilter } from "./http.js";
import { ParentController } from "./parent.controller.js";
import { PrismaService } from "./prisma.service.js";
import { ProgressService } from "./progress.service.js";
const APP_ORIGINS = ['capacitor://localhost', 'https://localhost'];
function secret() {
    const s = process.env.JWT_SECRET ?? '';
    if (s.length < 32)
        throw new Error('JWT_SECRET must have at least 32 characters. See apps/api/.env.example');
    return s;
}
let AppModule = class AppModule {
};
AppModule = __decorate([
    Module({
        imports: [
            JwtModule.registerAsync({ useFactory: () => ({ secret: secret(), signOptions: { algorithm: 'HS256' }, verifyOptions: { algorithms: ['HS256'] } }) }),
            // shortcut: counts in memory, use a shared store once the API runs on more than one server
            ThrottlerModule.forRoot([{ ttl: 60_000, limit: 300 }]),
        ],
        controllers: [ParentController, ChildrenController, SessionsController, ChildDataController, ContentController],
        providers: [PrismaService, ContentService, ProgressService, { provide: APP_GUARD, useClass: ThrottlerGuard }, { provide: APP_GUARD, useClass: AuthGuard }],
    })
], AppModule);
export { AppModule };
export async function createApp() {
    const app = await NestFactory.create(AppModule, { logger: ['error', 'warn'], abortOnError: false });
    app.set('trust proxy', Number(process.env.TRUST_PROXY ?? 0));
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
//# sourceMappingURL=app.js.map
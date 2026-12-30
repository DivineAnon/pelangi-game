var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { createParamDecorator, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { ApiError } from "./http.js";
import { PrismaService } from "./prisma.service.js";
export const Public = () => SetMetadata('public', true);
/** Without this, a route needs a parent token. */
export const AllowDevice = () => SetMetadata('device', true);
/** The signed-in parent. The only id that decides which children a request may touch. */
export const ParentId = createParamDecorator((_, ctx) => ctx.switchToHttp().getRequest().parentId);
let AuthGuard = class AuthGuard {
    reflector;
    jwt;
    prisma;
    constructor(reflector, jwt, prisma) {
        this.reflector = reflector;
        this.jwt = jwt;
        this.prisma = prisma;
    }
    async canActivate(ctx) {
        const flag = (name) => this.reflector.getAllAndOverride(name, [ctx.getHandler(), ctx.getClass()]);
        if (flag('public'))
            return true;
        const req = ctx.switchToHttp().getRequest();
        const [kind, token] = (req.headers.authorization ?? '').split(' ');
        const claims = kind === 'Bearer' && token ? await this.jwt.verifyAsync(token).catch(() => null) : null;
        const parent = claims && await this.prisma.db.parent.findUnique({ where: { id: claims.sub }, select: { tokenVersion: true } });
        if (!parent || parent.tokenVersion !== claims.v)
            throw new ApiError(401, 'unauthorized', 'Sign in again');
        if (claims.scope !== 'parent' && !flag('device'))
            throw new ApiError(403, 'forbidden', 'This needs the parent to sign in');
        req.parentId = claims.sub;
        return true;
    }
};
AuthGuard = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [Reflector, JwtService, PrismaService])
], AuthGuard);
export { AuthGuard };
//# sourceMappingURL=auth.guard.js.map
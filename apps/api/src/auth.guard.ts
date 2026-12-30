import { CanActivate, createParamDecorator, ExecutionContext, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { ApiError } from './http.ts';
import { PrismaService } from './prisma.service.ts';

/** `parent` lives half an hour and only in memory; `device` stays on the device and can do nothing but sync. */
export type Scope = 'parent' | 'device';
export interface Claims { sub: string; scope: Scope; v: number }
type Authed = Request & { parentId?: string };

export const Public = () => SetMetadata('public', true);
/** Without this, a route needs a parent token. */
export const AllowDevice = () => SetMetadata('device', true);
/** The signed-in parent. The only id that decides which children a request may touch. */
export const ParentId = createParamDecorator((_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest<Authed>().parentId!);

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, private readonly jwt: JwtService, private readonly prisma: PrismaService) {}

  async canActivate(ctx: ExecutionContext) {
    const flag = (name: string) => this.reflector.getAllAndOverride<boolean>(name, [ctx.getHandler(), ctx.getClass()]);
    if (flag('public')) return true;
    const req = ctx.switchToHttp().getRequest<Authed>();
    const [kind, token] = (req.headers.authorization ?? '').split(' ');
    const claims = kind === 'Bearer' && token ? await this.jwt.verifyAsync<Claims>(token).catch(() => null) : null;
    const parent = claims && await this.prisma.db.parent.findUnique({ where: { id: claims.sub }, select: { tokenVersion: true } });
    if (!parent || parent.tokenVersion !== claims.v) throw new ApiError(401, 'unauthorized', 'Sign in again');
    if (claims.scope !== 'parent' && !flag('device')) throw new ApiError(403, 'forbidden', 'This needs the parent to sign in');
    req.parentId = claims.sub;
    return true;
  }
}

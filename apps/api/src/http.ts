import { ArgumentsHost, CallHandler, Catch, ExceptionFilter, ExecutionContext, HttpException, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import type { Response } from 'express';
import { map, type Observable } from 'rxjs';

/** An error the app can act on: `code` is stable, `message` is for developers. */
export class ApiError extends HttpException {
  constructor(status: number, code: string, message: string) { super({ code, message }, status); }
}
export const tooMany = () => new ApiError(429, 'too_many_requests', 'Too many requests');
/** PostgreSQL text cannot hold the NUL character. */
export const TEXT = /^[^\0]*$/;
export const notFound = () => new ApiError(404, 'not_found', 'Not found');

/** Every success is { data }. */
@Injectable()
export class DataInterceptor implements NestInterceptor {
  intercept(_: ExecutionContext, next: CallHandler): Observable<unknown> { return next.handle().pipe(map((data) => ({ data: data ?? null }))); }
}

const codes: Record<number, string> = { 400: 'invalid_request', 401: 'unauthorized', 403: 'forbidden', 404: 'not_found', 409: 'conflict', 413: 'too_large', 429: 'too_many_requests' };

/** Every failure is { error: { code, message, details? } }. Unknown errors are logged, never sent. */
@Catch()
export class ErrorFilter implements ExceptionFilter {
  private readonly log = new Logger('Error');
  catch(error: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    // body-parser errors are not HttpExceptions but do carry a client status
    const status = error instanceof HttpException ? error.getStatus() : Number((error as { status?: number })?.status) || 500;
    if (status >= 500) {
      this.log.error(error instanceof Error ? error.stack : String(error));
      res.status(status).json({ error: { code: 'server_error', message: 'Something went wrong' } });
      return;
    }
    const body = error instanceof HttpException ? error.getResponse() : {};
    const { code, message } = (typeof body === 'object' ? body : {}) as { code?: string; message?: string | string[] };
    res.status(status).json({ error: { code: code ?? codes[status] ?? 'error', message: Array.isArray(message) ? 'Invalid request' : message ?? 'Request refused', ...(Array.isArray(message) && { details: message }) } });
  }
}

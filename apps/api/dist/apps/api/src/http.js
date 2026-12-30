var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Catch, HttpException, Injectable, Logger } from '@nestjs/common';
import { map } from 'rxjs';
/** An error the app can act on: `code` is stable, `message` is for developers. */
export class ApiError extends HttpException {
    constructor(status, code, message) { super({ code, message }, status); }
}
export const notFound = () => new ApiError(404, 'not_found', 'Not found');
/** Every success is { data }. */
let DataInterceptor = class DataInterceptor {
    intercept(_, next) { return next.handle().pipe(map((data) => ({ data: data ?? null }))); }
};
DataInterceptor = __decorate([
    Injectable()
], DataInterceptor);
export { DataInterceptor };
const codes = { 400: 'invalid_request', 401: 'unauthorized', 403: 'forbidden', 404: 'not_found', 409: 'conflict', 413: 'too_large', 429: 'too_many_requests' };
/** Every failure is { error: { code, message, details? } }. Unknown errors are logged, never sent. */
let ErrorFilter = class ErrorFilter {
    log = new Logger('Error');
    catch(error, host) {
        const res = host.switchToHttp().getResponse();
        // body-parser errors are not HttpExceptions but do carry a client status
        const status = error instanceof HttpException ? error.getStatus() : Number(error?.status) || 500;
        if (status >= 500) {
            this.log.error(error instanceof Error ? error.stack : String(error));
            res.status(status).json({ error: { code: 'server_error', message: 'Something went wrong' } });
            return;
        }
        const body = error instanceof HttpException ? error.getResponse() : {};
        const { code, message } = (typeof body === 'object' ? body : {});
        res.status(status).json({ error: { code: code ?? codes[status] ?? 'error', message: Array.isArray(message) ? 'Invalid request' : message ?? 'Request refused', ...(Array.isArray(message) && { details: message }) } });
    }
};
ErrorFilter = __decorate([
    Catch()
], ErrorFilter);
export { ErrorFilter };
//# sourceMappingURL=http.js.map
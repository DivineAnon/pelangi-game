import type { Lang, Profile } from '@pelangi/game-core';
import { apiErrors } from '@pelangi/content';

const BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '');
/** False in a build without a server: the game then lives on the device alone. */
export const hasServer = !!BASE;

export class ApiFailure extends Error {
  constructor(readonly code: string, readonly status = 0) { super(code); }
}
export const failureText = (error: unknown, lang: Lang) => (apiErrors[error instanceof ApiFailure ? error.code : ''] ?? apiErrors.server_error!)[lang];

export async function api<T = unknown>(method: string, path: string, body?: unknown, token?: string | null): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}/api/v1${path}`, {
      method, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(20_000),
      headers: { ...(body !== undefined && { 'content-type': 'application/json' }), ...(token && { authorization: `Bearer ${token}` }) },
    });
  } catch { throw new ApiFailure('offline'); }
  const json = await res.json().catch(() => null) as { data?: T; error?: { code: string } } | null;
  if (!res.ok || !json) throw new ApiFailure(json?.error?.code ?? 'server_error', res.status);
  return json.data as T;
}

export interface Session { parent: { id: string; email: string }; token: string; deviceToken: string }
export interface ServerChild { id: string; nickname: string | null; profile: Profile }

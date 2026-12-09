import { CallHandler, ExecutionContext, HttpException, HttpStatus, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Observable, of } from 'rxjs';

/**
 * Spam guard for every POST /api/* route.
 * 1. Honeypot: each form carries a hidden "website" field (added by public/imtexpop.js). People never see it,
 *    bots fill it in. A filled one gets a normal-looking success reply, but nothing is saved or emailed.
 * 2. Rate limit per visitor IP and route (plus a total for all forms), so nobody can flood the team inbox or
 *    use the confirmation emails to send mail to strangers.
 */
const MIN = 60_000;
const LIMITS: Record<string, [number, number]> = {
  // route: [max requests, per window in ms]
  '/api/chat': [60, 10 * MIN],
  '/api/chat/end': [30, 10 * MIN],
};
const FORM: [number, number] = [5, 10 * MIN]; // any form route
const ALL_FORMS: [number, number] = [15, 60 * MIN]; // all form routes together

const hits = new Map<string, number[]>();
setInterval(() => {
  const now = Date.now();
  for (const [k, ts] of hits) if (!ts.length || now - ts[ts.length - 1] > 60 * MIN) hits.delete(k);
}, 10 * MIN).unref();

function over(key: string, [max, win]: [number, number]) {
  const now = Date.now();
  const ts = (hits.get(key) || []).filter((t) => now - t < win);
  ts.push(now);
  hits.set(key, ts);
  return ts.length > max;
}

type Req = { method: string; path: string; body?: Record<string, unknown>; headers: Record<string, string | string[] | undefined>; socket: { remoteAddress?: string } };

/** Real visitor IP behind nginx: X-Real-IP is set by nginx; the last X-Forwarded-For entry is the one nginx added. */
export function clientIp(req: Req) {
  const real = req.headers['x-real-ip'];
  if (typeof real === 'string' && real) return real.trim();
  const xff = String(req.headers['x-forwarded-for'] || '').split(',').map((s) => s.trim()).filter(Boolean);
  return xff[xff.length - 1] || req.socket.remoteAddress || '?';
}

@Injectable()
export class SpamInterceptor implements NestInterceptor {
  private log = new Logger('Spam');

  intercept(ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = ctx.switchToHttp().getRequest<Req>();
    if (req.method !== 'POST') return next.handle();
    const path = req.path.replace(/\/$/, '');
    const ip = clientIp(req);

    const hp = req.body && req.body.website;
    if (typeof hp === 'string' && hp.trim()) {
      this.log.warn(`honeypot filled on ${path} from ${ip}, dropped`);
      return of({ ok: true, id: 'ok' });
    }

    const special = LIMITS[path];
    const blocked = special ? over(`${ip} ${path}`, special) : over(`${ip} ${path}`, FORM) || over(`${ip} *forms`, ALL_FORMS);
    if (blocked) {
      this.log.warn(`rate limit on ${path} from ${ip}`);
      throw new HttpException({ statusCode: 429, message: 'Too many tries from your connection. Please wait a few minutes, or call +91 95009 10403.' }, HttpStatus.TOO_MANY_REQUESTS);
    }
    return next.handle();
  }
}

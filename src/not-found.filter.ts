import { ArgumentsHost, Catch, ExceptionFilter, HttpException, NotFoundException } from '@nestjs/common';
import { join } from 'path';

/**
 * Unknown pages used to return a raw JSON error ("Cannot GET /about").
 * Browser requests now get the styled 404 page; /api/* keeps returning JSON.
 */
@Catch(NotFoundException)
export class NotFoundPageFilter implements ExceptionFilter {
  catch(exception: NotFoundException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<{ path: string; method: string }>();
    const res = ctx.getResponse<{
      status: (c: number) => { sendFile: (p: string) => void; json: (b: unknown) => void };
    }>();
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.status(404).sendFile(join(__dirname, '..', 'public', '404.html'));
    }
    const status = exception instanceof HttpException ? exception.getStatus() : 404;
    return res.status(status).json(exception.getResponse());
  }
}

import './env';
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import { join } from 'path';
import { AppModule } from './app.module';
import { NotFoundPageFilter } from './not-found.filter';
import { SpamInterceptor } from './spam.interceptor';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new NotFoundPageFilter());
  app.useGlobalInterceptors(new SpamInterceptor());
  // Browser caching: pages always re-check (no-cache + ETag). CSS/JS/images with ?v=N are versioned, so they
  // are kept for a year; bump ?v= when a file changes. Unversioned images keep 7 days, other CSS/JS re-check.
  app.useStaticAssets(join(__dirname, '..', 'public'), {
    extensions: ['html'], redirect: false,
    setHeaders: (res: { req?: { url?: string }; setHeader: (k: string, v: string) => void }, path: string) => {
      const versioned = /[?&]v=/.test(res.req?.url || '');
      if (/\.html?$/i.test(path)) res.setHeader('Cache-Control', 'no-cache');
      else if (versioned) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      else if (/\.(png|jpe?g|webp|avif|gif|svg|ico|woff2?|mp4|webm)$/i.test(path)) res.setHeader('Cache-Control', 'public, max-age=604800');
      else res.setHeader('Cache-Control', 'no-cache');
    },
  });
  // /event is the Rotoplas event page; / is the Home page
  const http = app.getHttpAdapter().getInstance();
  // /about is its own page now (content v4); the old "About us" URL points to it
  http.get(['/about-us', '/about-us/'], (_req: unknown, res: { redirect: (c: number, u: string) => void }) => res.redirect(301, '/about'));
  // Common URLs of the old WordPress site, kept alive for search engines and bookmarks.
  // TODO: replace with the real list from the old sitemap when it is available.
  const OLD: Record<string, string> = { '/contact-us': '/contact', '/home': '/', '/index.php': '/', '/blog': '/resources', '/careers-2': '/careers', '/privacy': '/privacy-policy' };
  http.get(Object.keys(OLD).flatMap((u) => [u, u + '/']), (req: { path: string }, res: { redirect: (c: number, u: string) => void }) => res.redirect(301, OLD[req.path.replace(/\/$/, '')] || '/'));
  // /resources is the guides index (public/resources.html); the folder next to it holds the articles
  http.get(['/resources', '/resources/'], (req: { path: string }, res: { redirect: (c: number, u: string) => void; sendFile: (p: string) => void }) => {
    if (req.path.endsWith('/')) return res.redirect(301, '/resources');
    res.sendFile(join(__dirname, '..', 'public', 'resources.html'));
  });
  // /products is the products page; the folder next to it holds the module pages (/products/oee-software ...)
  http.get(['/products', '/products/'], (req: { path: string }, res: { redirect: (c: number, u: string) => void; sendFile: (p: string) => void }) => {
    if (req.path.endsWith('/')) return res.redirect(301, '/products');
    res.sendFile(join(__dirname, '..', 'public', 'products.html'));
  });
  // The industry pages now live in the blog (Industries topic); old /industries URLs redirect there.
  const IND: Record<string, string> = { '/teams': '/resources/shop-floor-software-for-every-role', '/teams/operator': '/resources/digital-work-instructions-for-operators', '/teams/maintenance': '/resources/maintenance-alerts-and-breakdown-tracking', '/teams/supervisor': '/resources/shift-production-monitoring-for-supervisors', '/teams/production-manager': '/resources/bottleneck-analysis-for-production-managers', '/teams/quality-engineer': '/resources/quality-control-software-for-manufacturing', '/teams/plant-head': '/resources/plant-performance-dashboard', '/teams/management': '/resources/manufacturing-management-dashboard', '/industries': '/resources/manufacturing-solutions-by-industry', '/industries/aerospace': '/resources/aerospace-manufacturing-traceability', '/industries/auto-components': '/resources/auto-component-manufacturing-software', '/industries/precision-engineering': '/resources/precision-engineering-production-software', '/industries/defense': '/resources/defense-manufacturing-traceability', '/industries/medical-devices': '/resources/medical-device-manufacturing-software', '/industries/pumps-valves': '/resources/pump-valve-manufacturing-traceability', '/industries/energy': '/resources/power-equipment-manufacturing-software', '/industries/rotomolding': '/resources/rotomolding-production-software', '/industries/injection-molding': '/resources/injection-molding-mes' };
  http.get(Object.keys(IND).flatMap((u) => [u, u + '/']), (req: { path: string }, res: { redirect: (c: number, u: string) => void }) => res.redirect(301, IND[req.path.replace(/\/$/, '')] || '/resources'));
  http.get(['/event', '/event/'], (req: { path: string }, res: { redirect: (c: number, u: string) => void; sendFile: (p: string) => void }) => {
    if (req.path.endsWith('/')) return res.redirect(301, '/event');
    res.sendFile(join(__dirname, '..', 'public', 'event.html'));
  });
  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`Event landing page: http://localhost:${port}`);
}
bootstrap();

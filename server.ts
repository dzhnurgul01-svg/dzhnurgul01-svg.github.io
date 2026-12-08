import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';

const PORT = Number(process.env.PORT) || 3000;

const DEFAULT_DEV_ENGINE_URL = 'https://api.178-219-159-144.sslip.io';

function resolveTargetBaseUrl(): string {
  const candidates = [
    process.env.DEV_ENGINE_URL,
    process.env.VITE_DEV_ENGINE_URL,
    DEFAULT_DEV_ENGINE_URL,
  ];

  for (const raw of candidates) {
    if (!raw) continue;
    const cleaned = raw
      .trim()
      .replace(/^["']|["']$/g, '')
      .replace(/\/rest\/v1\/?$/i, '')
      .replace(/\/+$/, '');

    if (/^https?:\/\/.+/i.test(cleaned)) {
      try {
        new URL(cleaned);
        return cleaned;
      } catch {
        // Try next candidate
      }
    } else if (cleaned.length > 0) {
      console.warn(
        `[Elvit Proxy] Ignoring invalid DEV_ENGINE_URL value (expected https://... URL, got "${cleaned.slice(0, 12)}...")`
      );
    }
  }

  return DEFAULT_DEV_ENGINE_URL;
}

const TARGET_BASE_URL = resolveTargetBaseUrl();

const PUBLIC_API_KEY = (
  process.env.DEV_ENGINE_API_KEY ||
  process.env.VITE_DEV_ENGINE_API_KEY ||
  ''
)
  .trim()
  .replace(/^["']|["']$/g, '');

const FORWARDED_REQUEST_HEADERS = [
  'authorization',
  'content-type',
  'prefer',
  'idempotency-key',
  'accept',
  'range',
] as const;

const FORWARDED_RESPONSE_HEADERS = [
  'content-type',
  'x-total-count',
  'content-range',
] as const;

async function startServer(): Promise<void> {
  const app = express();

  app.disable('x-powered-by');

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      configured: PUBLIC_API_KEY.length > 0,
      targetConfigured: TARGET_BASE_URL.length > 0,
    });
  });

  app.use(
    '/api/engine',
    express.raw({ type: '*/*', limit: '2mb' }),
    async (req: Request, res: Response) => {
      if (!PUBLIC_API_KEY) {
        console.error('[Elvit Proxy] Missing DEV_ENGINE_API_KEY / VITE_DEV_ENGINE_API_KEY');
        res.status(503).json({
          error: 'API-ключ сервера Dev Engine не настроен',
        });
        return;
      }

      const subPath = req.url.startsWith('/') ? req.url : `/${req.url}`;
      const upstreamUrl = `${TARGET_BASE_URL}${subPath}`;
      const startedAt = Date.now();

      const headers = new Headers();
      headers.set('apikey', PUBLIC_API_KEY);

      for (const name of FORWARDED_REQUEST_HEADERS) {
        const value = req.headers[name];
        if (typeof value === 'string' && value.length > 0) {
          headers.set(name, value);
        }
      }

      const method = req.method.toUpperCase();
      const hasBody =
        method !== 'GET' &&
        method !== 'HEAD' &&
        Buffer.isBuffer(req.body) &&
        req.body.length > 0;

      if (hasBody && !headers.has('content-type')) {
        headers.set('content-type', 'application/json');
      }

      try {
        const upstreamResponse = await fetch(upstreamUrl, {
          method,
          headers,
          body: hasBody ? new Uint8Array(req.body as Buffer) : undefined,
        });

        const elapsedMs = Date.now() - startedAt;
        console.info(
          `[Elvit Proxy] ${method} ${subPath} -> HTTP ${upstreamResponse.status} (${elapsedMs}ms)`
        );

        res.status(upstreamResponse.status);
        for (const headerName of FORWARDED_RESPONSE_HEADERS) {
          const val = upstreamResponse.headers.get(headerName);
          if (val) {
            res.setHeader(headerName, val);
          }
        }

        if (upstreamResponse.status === 204 || upstreamResponse.status === 304) {
          res.end();
          return;
        }

        const buffer = Buffer.from(await upstreamResponse.arrayBuffer());
        res.send(buffer);
      } catch (err) {
        const elapsedMs = Date.now() - startedAt;
        const message = err instanceof Error ? err.message : String(err);
        console.error(
          `[Elvit Proxy] ${method} ${subPath} FAILED (${elapsedMs}ms): ${message}`
        );
        res.status(502).json({
          error: 'Не удалось выполнить запрос к серверу Dev Engine',
        });
      }
    }
  );

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const indexHtml = path.join(distDir, 'index.html');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
    }
    app.use((_req: Request, res: Response) => {
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Production build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.info(
      `[Elvit Server] Listening on http://0.0.0.0:${PORT} (proxy configured=${Boolean(PUBLIC_API_KEY)})`
    );
  });
}

startServer().catch((err) => {
  console.error('[Elvit Server] Fatal startup error:', err);
  process.exit(1);
});

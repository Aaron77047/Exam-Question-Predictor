import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { createApp } from './server/app.ts';

dotenv.config();

function resolvePort(rawPort: string | undefined): number {
  if (!rawPort) return 3000;
  const parsed = Number(rawPort);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    console.warn(`Invalid PORT value "${rawPort}", falling back to 3000.`);
    return 3000;
  }
  return parsed;
}

async function startServer() {
  const port = resolvePort(process.env.PORT);
  const app = createApp({ port });

  // Vite middleware for development; serve built assets in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        return next();
      }
      return res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();

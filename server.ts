/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { validateBoundedInt } from './src/lib/security.ts';

dotenv.config({ quiet: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const port = validateBoundedInt(process.env.PORT ?? '3000', 'PORT', 1, 65_535);
const host = process.env.HOST && /^[a-zA-Z0-9.:-]+$/.test(process.env.HOST) ? process.env.HOST : '0.0.0.0';

const distDir = fs.existsSync(path.resolve(__dirname, 'dist', 'index.html'))
  ? path.resolve(__dirname, 'dist')
  : __dirname;

const app = express();
app.disable('x-powered-by');

app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self'; connect-src 'self';"
  );
  next();
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

app.use(
  express.static(distDir, {
    index: 'index.html',
    etag: true,
    maxAge: '1h',
  })
);

app.get('*', (_req: Request, res: Response) => {
  const indexPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexPath)) {
    res.status(404).json({ error: 'Build output not found.' });
    return;
  }
  res.sendFile(indexPath);
});

app.use((_err: Error, _req: Request, res: Response, _next: NextFunction) => {
  res.status(500).json({ error: 'Unexpected server error.' });
});

app.listen(port, host, () => {
  console.log(`Server listening on http://${host}:${port}`);
});

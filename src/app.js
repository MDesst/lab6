import { readFileSync } from 'node:fs';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yaml';
import { db } from './db.js';
import { ApiError } from './errors.js';
import { linksRouter } from './routes/links.js';
import { redirectRouter } from './routes/redirect.js';

// Специфікація читається з файлу при старті: копії в коді немає
const spec = YAML.parse(readFileSync(new URL('../openapi.yaml', import.meta.url), 'utf8'));

export const app = express();
app.disable('x-powered-by');
app.use(express.json());

app.get('/health', async (req, res) => {
  try {
    await db.one('SELECT 1 AS ok');
    res.json({ status: 'ok', database: 'up' });
  } catch {
    res.status(503).json({ status: 'error', database: 'down' });
  }
});

app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));
app.use('/api/links', linksRouter);
app.use(redirectRouter); // останнім: /:code не має перекривати /health, /docs, /api

app.use((req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Ресурс не знайдено' } });
});

// Єдине місце, де помилка стає відповіддю; 4 аргументи обов'язкові, інакше Express її не впізнає
app.use((err, req, res, next) => {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ error: { code: err.code, message: err.message } });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Некоректний JSON у тілі запиту' } });
  }
  console.error(err);
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Внутрішня помилка сервера' } });
});
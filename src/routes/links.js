import { Router } from 'express';
import { db } from '../db.js';
import { config } from '../config.js';
import { ApiError } from '../errors.js';
import { generateCode } from '../codes.js';
import { parseUrl, parseAlias, parseIntParam } from '../validation.js';

export const linksRouter = Router();

const toLink = (row) => ({
  code: row.code,
  shortUrl: `${config.baseUrl}/${row.code}`,
  originalUrl: row.original_url,
  createdAt: row.created_at,
  visits: row.visits,
});

// Повертає рядок або null, якщо код зайнятий (UNIQUE + ON CONFLICT, без гонок)
const insertLink = (code, url) =>
  db.oneOrNone(
    'INSERT INTO links (code, original_url) VALUES ($1, $2) ON CONFLICT (code) DO NOTHING RETURNING *',
    [code, url],
  );

linksRouter.post('/', async (req, res) => {
  const body = req.body ?? {}; // без Content-Type: application/json тіло порожнє
  const url = parseUrl(body.url);
  const alias = parseAlias(body.alias);

  let row = null;
  if (alias) {
    row = await insertLink(alias, url);
    if (!row) throw new ApiError(409, 'ALIAS_TAKEN', 'Alias уже зайнятий');
  } else {
    for (let attempt = 0; attempt < 5 && !row; attempt++) {
      row = await insertLink(generateCode(), url); // збіг коду: пробуємо інший
    }
    if (!row) throw new ApiError(500, 'CODE_GENERATION_FAILED', 'Не вдалося згенерувати код');
  }
  res.status(201).location(`/api/links/${row.code}`).json(toLink(row));
});

linksRouter.get('/', async (req, res) => {
  const limit = parseIntParam(req.query.limit, 'limit', { min: 1, max: 100, def: 50 });
  const offset = parseIntParam(req.query.offset, 'offset', { min: 0, def: 0 });
  const rows = await db.any(
    'SELECT * FROM links ORDER BY created_at DESC, id DESC LIMIT $1 OFFSET $2',
    [limit, offset],
  );
  res.json(rows.map(toLink));
});

linksRouter.get('/:code', async (req, res) => {
  const row = await db.oneOrNone('SELECT * FROM links WHERE code = $1', [req.params.code]);
  if (!row) throw new ApiError(404, 'NOT_FOUND', 'Посилання не знайдено');
  res.json(toLink(row));
});

linksRouter.patch('/:code', async (req, res) => {
  const url = parseUrl((req.body ?? {}).url);
  const row = await db.oneOrNone(
    'UPDATE links SET original_url = $2 WHERE code = $1 RETURNING *',
    [req.params.code, url],
  );
  if (!row) throw new ApiError(404, 'NOT_FOUND', 'Посилання не знайдено');
  res.json(toLink(row));
});

linksRouter.delete('/:code', async (req, res) => {
  const deleted = await db.result('DELETE FROM links WHERE code = $1', [req.params.code], (r) => r.rowCount);
  if (deleted === 0) throw new ApiError(404, 'NOT_FOUND', 'Посилання не знайдено');
  res.status(204).end();
});
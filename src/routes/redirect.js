import { Router } from 'express';
import { db } from '../db.js';
import { ApiError } from '../errors.js';

export const redirectRouter = Router();

// Один атомарний запит: збільшуємо лічильник і беремо адресу (без гонки "прочитав-записав")
redirectRouter.get('/:code', async (req, res) => {
  const row = await db.oneOrNone(
    'UPDATE links SET visits = visits + 1 WHERE code = $1 RETURNING original_url',
    [req.params.code],
  );
  if (!row) throw new ApiError(404, 'NOT_FOUND', 'Посилання не знайдено');
  res.set('Cache-Control', 'no-store'); // додатково до 302: не кешувати
  res.redirect(302, row.original_url);
});
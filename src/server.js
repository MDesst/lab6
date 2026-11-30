import 'dotenv/config';
import express from 'express';
import pgPromise from 'pg-promise';

const pgp = pgPromise();
export const db = pgp({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.POSTGRES_DB,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
});

const app = express();

app.get('/health', async (req, res) => {
  try {
    await db.one('SELECT 1 AS ok');
    res.json({ status: 'ok', database: 'up' });
  } catch {
    res.status(503).json({ status: 'error', database: 'down' });
  }
});

const port = Number(process.env.PORT) || 8080;
app.listen(port, () => console.log(`Сервер: http://localhost:${port}`));
import pgPromise from 'pg-promise';
import { config } from './config.js';

const pgp = pgPromise();
export const db = pgp(config.db);
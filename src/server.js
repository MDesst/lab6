import { app } from './app.js';
import { config } from './config.js';

app.listen(config.port, () => console.log(`Сервер: http://localhost:${config.port}`));
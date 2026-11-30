# Сервіс скорочення посилань

Express.js 5 + PostgreSQL у Docker, API описано в `openapi.yaml`.

## Запуск
1. `cp .env.sample .env` і задати власний пароль у `POSTGRES_PASSWORD`.
2. `docker compose up --build`
3. Перевірка: http://localhost:8080/health

## Документація API
Swagger UI: http://localhost:8080/docs
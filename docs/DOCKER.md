# Запуск через Docker

Нужен запущенный Docker Engine с Docker Compose v2. На Windows подойдёт Docker Desktop с Linux-контейнерами.
Команды выполняются из корня репозитория.

```sh
docker compose up --build --wait
```

Приложение — http://localhost:8080/, админка — http://localhost:8080/admin/.
Первый запуск скачает образы и зависимости. Python, Node.js и PostgreSQL устанавливаются внутри контейнеров.

По умолчанию создаются учебные данные. Повторный запуск сохраняет существующие пароли и права.
Для пустой базы задайте `SEED_DEMO=0` в .env перед первым запуском.
Администратора можно создать через `docker compose exec backend python manage.py createsuperuser`.

## Сервисы

- `db` содержит PostgreSQL 17 и постоянный том `postgres_data`.
- `backend` ждёт готовности БД, применяет миграции, собирает статику и запускает Gunicorn.
- `web` собирает React через Node 24, отдаёт результат через Nginx и проксирует API, админку и Django-статику.
- Браузер использует один origin для страниц, сессий и CSRF.
- Порт приложения по умолчанию доступен только на компьютере запуска через 127.0.0.1:8080.

## Управление

```sh
docker compose ps
docker compose logs -f backend web
docker compose down
docker compose up --build --wait
```

`down` сохраняет базу. `down -v` удаляет том с пользователями, часами и балансом.
После изменения исходников повторите `up --build --wait`.

## Настройки

При необходимости скопируйте `.env.example` в `.env` и отредактируйте значения.
Compose читает этот файл автоматически. При обычном запуске Django переменные задаются в окружении терминала.
При изменении порта обновите `APP_PORT`, `FRONTEND_URL` и `DJANGO_CSRF_TRUSTED_ORIGINS`.
Изменение POSTGRES_PASSWORD в .env само по себе не меняет пароль существующего пользователя в сохранённом томе.

Встроенные секреты и учебные аккаунты предназначены для локальной демонстрации.
Для публичного сервера задайте собственные POSTGRES_PASSWORD и DJANGO_SECRET_KEY, отключите демоданные,
настройте домен в DJANGO_ALLOWED_HOSTS, HTTPS-origin в DJANGO_CSRF_TRUSTED_ORIGINS и HTTPS.

Docker создаёт отдельную базу. Перенос существующих данных выполняется через pg_dump/pg_restore
с проверкой версии сервера и миграций.

## Проверки

```sh
docker compose exec backend python manage.py check
docker compose exec backend python manage.py migrate --check
docker compose exec backend python manage.py test config.test_deployment accounts.test_progression catalog.test_merge_types catalog.test_refunds_templates catalog.test_coefficients catalog.tests catalog.test_concurrency --settings=config.test_settings --noinput
```

Тесты используют отдельную PostgreSQL базу. В полном старом наборе остаются проверки удалённого Person
и исторических миграций, требующие актуализации.

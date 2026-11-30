# Цифровой волонтёр ИАТЭ

Приложение для волонтёров и координаторов. Волонтёры выбирают мероприятия, отправляют отчёты
и получают койны после проверки. Координаторы создают события, подтверждают часы и выдают поощрения.

Стек — React, Vite, Tailwind CSS, Django и PostgreSQL.

## Запуск через Docker

Нужен запущенный Docker с Linux-контейнерами и Docker Compose v2.
Из корня репозитория выполните:

```sh
docker compose up --build --wait
```

Приложение — http://localhost:8080/, админка — http://localhost:8080/admin/.
Первый запуск собирает образы, создаёт PostgreSQL, применяет миграции и собирает статику.
По умолчанию добавляются демонстрационные записи. Для пустой базы задайте `SEED_DEMO=0`
в корневом `.env` перед первым запуском.

Создайте собственного администратора, задав данные интерактивно:

```sh
docker compose exec backend python manage.py createsuperuser
```

### Управление

```sh
docker compose ps
docker compose logs -f backend web
docker compose stop
docker compose start
docker compose down
```

После изменения кода повторите `docker compose up --build --wait`.
Обычные `stop` и `down` сохраняют базу в постоянном томе.
**`docker compose down -v` удаляет том вместе со всеми данными.**
Docker создаёт отдельную базу. Данные локальной PostgreSQL переносятся отдельно через резервную копию.

### Настройки

При необходимости скопируйте `.env.example` в `.env`. Compose читает его автоматически.

| Переменные | Назначение |
|---|---|
| `APP_BIND`, `APP_PORT` | Адрес и порт приложения |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Подключение к PostgreSQL |
| `DJANGO_SECRET_KEY` | Секрет Django |
| `DJANGO_ALLOWED_HOSTS` | Разрешённые хосты |
| `DJANGO_CSRF_TRUSTED_ORIGINS` | Разрешённые origin |
| `FRONTEND_URL` | Адрес React для перенаправлений |
| `SEED_DEMO` | Создание демонстрационных записей |

При изменении порта согласованно обновите `APP_PORT`, `FRONTEND_URL` и `DJANGO_CSRF_TRUSTED_ORIGINS`.
Для публичного сервера задайте собственные секреты, домен, HTTPS и отключите демонстрационные аккаунты.

## Локальная разработка

Нужны Python 3.12+, Node.js 22.12+ или 24 и PostgreSQL.
Создайте базу и задайте `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`,
`POSTGRES_HOST` и `POSTGRES_PORT` в окружении терминала. Django сам не загружает `.env`.

Из корня проекта в Windows:

```cmd
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe backend\manage.py migrate
.venv\Scripts\python.exe backend\manage.py createsuperuser
.venv\Scripts\python.exe backend\manage.py runserver
```

Во втором терминале:

```cmd
cd frontend
npm ci
npm run dev
```

Откройте http://127.0.0.1:5173/. Vite проксирует запросы Django на порт 8000.
Также доступны `Start-Backend.cmd` и `Start-Frontend.cmd` из корня проекта.
Первый скрипт устанавливает зависимости, применяет миграции и загружает демонстрационные записи.

## Структура

```text
backend/
  config/       настройки Django, URL, ASGI и WSGI
  accounts/     профили, контакты, часы и уровни
  catalog/      мероприятия, отчёты, API, рейтинг и обменник
  shop/         архивные модели и старые ссылки
  bot/          отдельный Telegram-бот
  templates/    Django-шаблоны
  static/       статика админки
  manage.py
frontend/
  src/          React-интерфейс
  public/       изображения и публичные ресурсы
  tests/        проверки интерфейса
docs/
compose.yaml
```

Настройки — `config.settings`, команды Django — `backend/manage.py`.
Полная таблица переименований — [docs/STRUCTURE.md](docs/STRUCTURE.md).

## Как работает приложение

- Авторизация использует Django-сессии и CSRF.
- Ставка фиксируется при записи на мероприятие.
- Койны начисляются после проверки по формуле «часы × ставка × коэффициент».
- Админка показывает подтверждённые часы по мероприятиям и тематикам.
- Уровни считает backend. Час даёт 10 XP, переходы требуют 20, 30, 40 XP и далее.
- Рейтинг сравнивает подтверждённые часы за период. При равенстве место общее.
- Койны в рейтинге — начисления. Уровни и достижения учитывают всю историю.
- До выдачи запрос на поощрение можно отменить с однократным возвратом стоимости.
- «ЧаВо» доступно на всех страницах React.

## Проверки

Из `frontend/`:

```sh
npm run lint
npm run test:ui
npm run build
```

Основные backend-сценарии на отдельной PostgreSQL:

```sh
docker compose exec backend python manage.py test config.test_deployment accounts.test_progression catalog.test_merge_types catalog.test_refunds_templates catalog.test_coefficients catalog.tests catalog.test_concurrency --settings=config.test_settings --noinput
```

У полного исторического набора есть устаревшие проверки удалённого Person и прежних миграций,
которые требуют актуализации.

Контракт API — [docs/API.md](docs/API.md). Подробности Docker — [docs/DOCKER.md](docs/DOCKER.md).

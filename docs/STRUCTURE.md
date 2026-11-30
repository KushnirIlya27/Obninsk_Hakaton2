# Структура и переименования

Корень Git-репозитория сохраняет имя `Obninsk_Hakaton2`.

| Старый путь от корня | Новый путь | Назначение |
|---|---|---|
| `Obninsk_Hakaton2/` | `backend/` | Django |
| `Obninsk_Hakaton2/Obninsk_Hakaton2/` | `backend/config/` | Настройки, URL, ASGI и WSGI |
| `Obninsk_Hakaton2/manage.py` | `backend/manage.py` | Команды Django |
| `Obninsk_Hakaton2/accounts/` | `backend/accounts/` | Пользователи, часы, уровни |
| `Obninsk_Hakaton2/catalog/` | `backend/catalog/` | Мероприятия, отчёты, обменник, API |
| `Obninsk_Hakaton2/shop/` | `backend/shop/` | Архивные модели и старые ссылки |
| `Obninsk_Hakaton2/bot/` | `backend/bot/` | Telegram-бот |
| `Obninsk_Hakaton2/templates/` | `backend/templates/` | Django-шаблоны |
| `Obninsk_Hakaton2/static/` | `backend/static/` | Статика Django и админки |
| `Obninsk_Hakaton2/requirements.txt` | `backend/requirements.txt` | Зависимости backend |
| `FRONTEND/my-volunteer-app/` | `frontend/` | React, package.json, Vite и тесты |
| `FRONTEND/README.md` | `docs/frontend-overview.md` | Краткое описание frontend |
| `FRONTEND/.gitignore` | `frontend/.gitignore` | Правила объединены с gitignore приложения |
| `Start-Backend.cmd`, `Start-Frontend.cmd` | Те же пути | Запуск с обновлёнными путями |
| `requirements.txt` | Тот же путь | Подключает backend/requirements.txt |

Настройки Django теперь `config.settings`, тестовые настройки — `config.test_settings`.
Имена приложений и таблиц PostgreSQL сохраняются. Перенос не требует миграций данных.
Закройте терминалы внутри старых каталогов и откройте новые из корня.
Пустой старый каталог может удерживаться Windows до закрытия терминала.

## Локальные команды из корня

```powershell
.\.venv\Scripts\python.exe backend/manage.py check
.\.venv\Scripts\python.exe backend/manage.py migrate
.\.venv\Scripts\python.exe backend/manage.py runserver
```

Frontend запускается через `Start-Frontend.cmd` или `npm run dev` из `frontend/`.
Ссылки на настройки обновлены в manage.py, ASGI, WSGI и обоих Django-инициализаторах бота.
Импорт конфигурации токена в bot/main.py уточнён до bot.config, чтобы избежать конфликта с Django-пакетом config.
Инструкция контейнерного запуска находится в [DOCKER.md](DOCKER.md).

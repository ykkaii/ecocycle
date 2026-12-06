# Настройка удаления аккаунта

Удаление аккаунта выполняется только серверной Edge Function `delete-account`. Клиент передаёт действующую сессию пользователя; функция проверяет её через Supabase Auth и удаляет только текущий аккаунт. `SUPABASE_SERVICE_ROLE_KEY` никогда не передаётся во фронтенд.

## Развёртывание

Из корня проекта, где находится папка `supabase/`, выполните:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy delete-account
```

Проверьте, что функция появилась в Supabase Dashboard → Edge Functions → `delete-account`.

В настройках Edge Functions должны быть доступны стандартные переменные Supabase:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Не добавляйте Service Role Key в `.env` фронтенда и не используйте его в браузере.

## Проверка

1. Войдите в платформу обычным пользователем.
2. Откройте профиль → «Удалить аккаунт».
3. В кастомном окне подтвердите удаление.
4. Если браузер сообщает `Failed to send a request to the Edge Function`, проверьте, что функция развёрнута именно в том Supabase-проекте, чей URL указан в `VITE_SUPABASE_URL`, и что не блокируется запрос к `/functions/v1/delete-account`.

Если Supabase CLI просит обновить ссылку на проект, возьмите Project Ref в Settings → General проекта Supabase.


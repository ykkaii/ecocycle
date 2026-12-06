import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';
import { ROLE_LABELS, ROLE_DESCRIPTIONS, REGISTER_ROLES } from '../lib/roles';

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();

  const [form, setForm] = useState({
    email: '',
    password: '',
    name: '',
    role: 'buyer' as UserRole,
    company: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {

    // Роли, допустимые constraint profiles_role_check (см. supabase/migrations)
    const allowedRoles = new Set([
      'supplier',
      'manufacturer',
      'buyer',
      'recycler',
    ]);
    const role = allowedRoles.has(form.role) ? form.role : 'buyer';

    // 1. Создаём пользователя; роль в metadata — для триггеров на auth.users
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: form.email.trim(),
      password: form.password,
      options: {
        emailRedirectTo: window.location.origin + "/login",
        data: {
          name: form.name,
          role,
          company: form.company || null,
        },
      },
    });

    if (signUpError) {
      setError(/no api key|invalid api key/i.test(signUpError.message) ? 'Supabase не принял API-ключ. Проверьте публичный ключ и URL проекта в .env.' : signUpError.message);
      setLoading(false);
      return;
    }

    if (!data.user) {
      setError('Не удалось создать пользователя');
      setLoading(false);
      return;
    }

    if (!data.session) {
      setNotice('Проверьте почту и подтвердите регистрацию, затем войдите в аккаунт.');
      return;
    }

    // 2. Профиль: upsert — если триггер уже создал строку
    const { error: profileError } = await supabase.from('profiles').upsert(
      {
        id: data.user.id,
        name: form.name,
        role,
        company: form.company || null,
        email: form.email.trim(),
      },
      { onConflict: 'id' }
    );

    if (profileError) {
      setError(
        profileError.message.includes('profiles_role_check')
          ? 'Роль не разрешена в базе. Выполните SQL из supabase/migrations/fix_profiles_role_check.sql в Supabase SQL Editor.'
          : profileError.message
      );
      setLoading(false);
      return;
    }

    // 3. ГЛАВНОЕ: перезагружаем профиль в контексте, чтобы имя появилось сразу
    await refreshProfile();

    // 4. Редирект
    navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось подключиться к Supabase.');
    } finally {
      setLoading(false);
    }
  };

  const selectClasses =
    'w-full px-4 py-2.5 rounded-btn border border-white/85 bg-white/74 text-dark text-sm backdrop-blur-xl focus:border-sage focus:ring-2 focus:ring-sage/20 outline-none transition-all cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,.85)]';

  return (
    <div className="relative mx-auto max-w-5xl px-6 py-12 md:py-16">
      <div className="pointer-events-none absolute inset-x-6 bottom-0 top-10 -z-10 overflow-hidden rounded-[36px] bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,rgba(235,241,221,.55)_48%,rgba(210,226,173,.72)_100%)]"></div>
      <div className="mx-auto max-w-md">
      <Card hover={false} className="glass-panel rounded-[32px] border-white/90 p-7 shadow-[0_20px_60px_rgba(37,45,28,.08)]">
        <h1 className="text-3xl font-bold text-dark mb-2 text-center tracking-tight">
          Регистрация
        </h1>
        <p className="text-sm text-muted text-center mb-8">
          Создайте аккаунт, чтобы начать работу на платформе
        </p>

        {error && (
          <div className="bg-red-50 text-red-700 text-sm rounded-btn px-4 py-3 mb-5">
            {error}
          </div>
        )}

        {notice && <div role="status" className="bg-green-50 text-green-800 rounded-btn px-4 py-3 mb-5">{notice} <Link to="/login" className="underline">Войти</Link></div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Имя"
            type="text"
            placeholder="Иван Иванов"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />

          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
            autoComplete="email"
          />

          <Input
            label="Пароль"
            type="password"
            placeholder="Минимум 6 символов"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
            minLength={6}
            autoComplete="new-password"
          />

          <div>
            <label className="block text-sm font-medium text-dark mb-1.5">
              Роль
            </label>
            <select
              className={selectClasses}
              value={form.role}
              onChange={(e) =>
                setForm({ ...form, role: e.target.value as UserRole })
              }
            >
              {REGISTER_ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
            <p className="text-xs text-muted mt-1.5">
              {ROLE_DESCRIPTIONS[form.role]}
            </p>
          </div>

          <Input
            label="Компания (необязательно)"
            type="text"
            placeholder='ООО "Пример"'
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
          />

          <Button type="submit" fullWidth disabled={loading} className="min-h-[54px] !bg-[#4F6035] !text-white !border-[#43522D] text-base font-bold shadow-[0_12px_28px_rgba(54,69,34,.24)]">
            {loading ? 'Создаём аккаунт...' : 'Зарегистрироваться'}
          </Button>
        </form>

        <p className="text-center text-sm text-text mt-6">
          Уже есть аккаунт?{' '}
          <Link to="/login" className="text-sage hover:text-sage-dark font-semibold">
            Войти
          </Link>
        </p>
      </Card>
      </div>
    </div>
  );
};
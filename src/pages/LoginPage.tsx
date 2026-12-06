import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { supabase } from '../lib/supabase';

export const LoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const normalizedEmail = email.trim().toLowerCase();

    // Check whether the account exists through a server-side Edge Function.
    // The service-role key is never exposed to the browser.
    const { data: accountCheck, error: accountCheckError } =
      await supabase.functions.invoke('check-user-exists', {
        body: { email: normalizedEmail },
      });

    if (accountCheckError) {
      setError('Не удалось проверить аккаунт. Попробуйте ещё раз чуть позже.');
      setLoading(false);
      return;
    }

    if (!accountCheck?.exists) {
      setError('Пользователь с таким email не зарегистрирован. Создайте аккаунт, нажав «Зарегистрироваться».');
      setLoading(false);
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

    if (signInError) {
      setError(
        signInError.message === 'Invalid login credentials'
          ? 'Аккаунт найден, но пароль неверный. Проверьте пароль и попробуйте ещё раз.'
          : signInError.message
      );
      setLoading(false);
      return;
    }

    // Успешный вход — переходим на главную
    navigate('/');
  };

  return (
    <div className="auth-screen auth-screen-login">
      <div className="auth-card-wrap mx-auto w-full max-w-md">
      <Card hover={false} className="glass-panel auth-card rounded-[32px] border border-white/90 p-7 sm:p-9 shadow-[0_20px_60px_rgba(37,45,28,.10)]">
        <h1 className="text-3xl font-bold text-dark mb-2 text-center tracking-tight">
          Вход
        </h1>
        <p className="text-sm text-muted text-center mb-8">
          Войдите, чтобы размещать объявления и связываться с партнёрами
        </p>

        {error && (
          <div className="bg-red-50 text-red-700 text-sm rounded-btn px-4 py-3 mb-5">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
          <Input
            label="Пароль"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />

          <Button type="submit" fullWidth disabled={loading} className="action-button-primary min-h-[56px] text-base font-extrabold">
            {loading ? 'Входим...' : 'Войти'}
          </Button>
        </form>

        <p className="text-center text-sm text-text mt-6">
          Нет аккаунта?{' '}
          <Link to="/register" className="text-sage hover:text-sage-dark font-semibold">
            Зарегистрироваться
          </Link>
        </p>
      </Card>
      </div>
    </div>
  );
};
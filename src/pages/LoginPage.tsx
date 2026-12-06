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

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError(
        signInError.message === 'Invalid login credentials'
          ? 'Неверный email или пароль'
          : signInError.message
      );
      setLoading(false);
      return;
    }

    // Успешный вход — переходим на главную
    navigate('/');
  };

  return (
    <div className="relative mx-auto max-w-5xl px-6 py-12 md:py-16">
      <div className="pointer-events-none absolute inset-x-6 bottom-0 top-10 -z-10 overflow-hidden rounded-[36px] bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,rgba(235,241,221,.55)_48%,rgba(210,226,173,.72)_100%)]"></div>
      <div className="mx-auto max-w-md">
      <Card hover={false} className="glass-panel rounded-[32px] border-white/90 p-7 shadow-[0_20px_60px_rgba(37,45,28,.08)]">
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

          <Button type="submit" fullWidth disabled={loading} className="min-h-[54px] !bg-[#4F6035] !text-white !border-[#43522D] text-base font-bold shadow-[0_12px_28px_rgba(54,69,34,.24)]">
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
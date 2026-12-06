import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Sparkles } from 'lucide-react';
import { PREMIUM_PLANS } from '../data/premiumPlans';
import { formatPrice } from '../utils/format';
import { useAuth } from '../context/AuthContext';
import { getSubscription, setSubscription } from '../lib/subscriptions';
import type { UserSubscription } from '../types';

export const PremiumPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [yearly, setYearly] = useState(true);
  const [current, setCurrent] = useState<UserSubscription | null>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const [justActivated, setJustActivated] = useState<string | null>(null);

  useEffect(() => {
    if (user) setCurrent(getSubscription(user.id));
  }, [user]);

  const handleSubscribe = (planId: string) => {
    if (planId === 'enterprise') {
      window.location.href =
        'mailto:sampetova05@mail.ru?subject=White-label%20ЭкоЦикл';
      return;
    }
    if (!user) {
      navigate('/login');
      return;
    }
    setLoading(planId);
    setTimeout(() => {
      const sub = setSubscription(
        user.id,
        planId,
        yearly ? 'yearly' : 'monthly'
      );
      setCurrent(sub);
      setLoading(null);
      setJustActivated(planId);
      setTimeout(() => setJustActivated(null), 4000);
    }, 700);
  };

  return (
    <div className="min-h-screen bg-[#F6F7F1]">
      <div className="border-b border-[#DDE5D8]/50 bg-transparent">
        <div className="mx-auto max-w-[1360px] px-5 py-10 lg:px-10 lg:py-12">
          <div className="glass-panel rounded-[30px] px-6 py-8 lg:px-8 lg:py-9">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#788B4A]">
            ЭкоЦикл Premium
          </p>
          <h1 className="max-w-3xl text-balance text-4xl font-bold leading-[1.05] tracking-[-0.045em] text-[#173F35] md:text-5xl">
            Управляйте цепочкой поставок с меньшим трением
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-[#52645D]">
            Гибкие инструменты для команд, которые закупают, продают, перерабатывают
            и отчитываются в масштабе.
          </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1360px] px-5 py-12 lg:px-10">
        {current?.active && (
          <div className="glass-panel mb-8 rounded-[24px] border border-[#A9C66A]/45 bg-[#F3F7EA]/88 p-5 text-sm text-[#173F35]">
            <p className="font-bold text-[#173F35]">
              Активен тариф «{current.planName}»
              <span className="font-normal text-[#65756F]">
                {' '}
                · до {new Date(current.expiresAt).toLocaleDateString('ru-RU')} ·
                комиссия {(current.commissionRate * 100).toFixed(1)}%
              </span>
            </p>
          </div>
        )}

        {justActivated && (
          <div className="premium-activation-banner mb-6 rounded-[24px] border p-4 text-sm shadow-[0_16px_44px_rgba(23,63,53,.14)]">
            Тариф подключён. Приоритет и лимиты действуют для вашего аккаунта.
          </div>
        )}

        <div className="mb-10 flex justify-center">
          <div className="inline-flex rounded-full border border-white/85 bg-white/72 p-1 backdrop-blur-xl shadow-[0_10px_30px_rgba(23,63,53,.08)]">
            <button
              type="button"
              onClick={() => setYearly(false)}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                !yearly
                  ? 'bg-[#173F35] text-white'
                  : 'text-[#65756F] hover:text-[#173F35]'
              }`}
            >
              Месяц
            </button>
            <button
              type="button"
              onClick={() => setYearly(true)}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                yearly
                  ? 'bg-[#173F35] text-white'
                  : 'text-[#65756F] hover:text-[#173F35]'
              }`}
            >
              Год · выгоднее
            </button>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {PREMIUM_PLANS.map((plan) => {
            const isCurrent = current?.active && current.planId === plan.id;
            const price =
              plan.id === 'enterprise'
                ? null
                : yearly
                  ? plan.priceYearly
                  : plan.priceMonthly;
            const highlighted = !!plan.highlighted;

            return (
              <div
                key={plan.id}
                className={`premium-plan-card ${highlighted ? 'premium-featured' : ''} relative flex flex-col rounded-[28px] border p-6 shadow-[0_15px_45px_rgba(23,63,53,.06)] transition-all duration-300 ${
                  highlighted
                    ? 'border-[#cbd8ad] bg-[#eef4df] text-[#303a26] shadow-[0_20px_50px_rgba(27,36,20,.10)]'
                    : 'border-white/90 bg-white/78 text-[#303a26] backdrop-blur-xl'
                }`}
              >
                {highlighted && (
                  <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-[#A9C66A] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#173F35]">
                    <Sparkles size={12} /> Популярный
                  </span>
                )}
                <p
                  className={`text-xs font-medium ${highlighted ? 'text-[#586448]' : 'text-[#65756F]'}`}
                >
                  {plan.audience}
                </p>
                <h2 className="mt-1 text-xl font-bold tracking-[-0.03em]">
                  {plan.name}
                </h2>
                <p
                  className={`mt-2 min-h-[44px] text-sm leading-6 ${highlighted ? 'text-[#4d5a3d]' : 'text-[#4E6059]'}`}
                >
                  {plan.description}
                </p>

                <div className="mt-5 mb-6">
                  {plan.id === 'enterprise' ? (
                    <p className="text-2xl font-bold">По договору</p>
                  ) : price === 0 ? (
                    <p className="text-3xl font-bold tracking-tight">0 ₽</p>
                  ) : (
                    <>
                      <p className="text-3xl font-bold tracking-tight">
                        {formatPrice(price!)}
                      </p>
                      <p
                        className={`text-xs ${highlighted ? 'text-[#586448]' : 'text-[#65756F]'}`}
                      >
                        {yearly ? 'в год' : 'в месяц'}
                      </p>
                    </>
                  )}
                </div>

                <ul className="mb-8 flex-1 space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex gap-2 text-sm leading-snug">
                      <Check
                        size={16}
                        className={`mt-0.5 shrink-0 ${highlighted ? 'text-[#A9C66A]' : 'text-[#788B4A]'}`}
                      />
                      <span className={highlighted ? 'text-[#44513a]' : 'text-[#445650]'}>
                        {f}
                      </span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  disabled={!!loading || isCurrent}
                  onClick={() => handleSubscribe(plan.id)}
                  className={`inline-flex h-12 w-full items-center justify-center rounded-full text-sm font-semibold transition-colors disabled:opacity-60 ${
                    'bg-[#4f6035] text-white hover:bg-[#3f5029]'
                  }`}
                >
                  {loading === plan.id
                    ? 'Подключение…'
                    : isCurrent
                      ? 'Текущий план'
                      : plan.id === 'enterprise'
                        ? 'Связаться'
                        : plan.priceMonthly === 0
                          ? 'Выбрать'
                          : 'Подключить'}
                </button>
              </div>
            );
          })}
        </div>

        {!user && (
          <p className="mt-10 text-center text-sm text-[#65756F]">
            <Link to="/login" className="font-semibold text-[#788B4A] hover:underline">
              Войдите
            </Link>
            , чтобы подключить тариф к аккаунту.
          </p>
        )}
      </div>
    </div>
  );
};

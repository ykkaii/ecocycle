import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { ListingForm } from '../components/features/ListingForm';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { getListingLimit, getSubscription } from '../lib/subscriptions';
import { canSellRaw, canSellProducts, ROLE_LABELS } from '../lib/roles';

export const AddListingPage = () => {
  const { user, profile } = useAuth();
  const [count, setCount] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [raw, prod] = await Promise.all([
        supabase
          .from('raw_materials')
          .select('id', { count: 'exact', head: true })
          .eq('seller_id', user.id),
        supabase
          .from('products')
          .select('id', { count: 'exact', head: true })
          .eq('manufacturer_id', user.id),
      ]);
      setCount((raw.count ?? 0) + (prod.count ?? 0));
      setReady(true);
    })();
  }, [user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-5 py-16 text-center">
        <h1 className="mb-4 text-2xl font-bold tracking-tight text-[#173F35] sm:text-3xl">
          Нужен аккаунт
        </h1>
        <p className="mb-8 text-[#65756F]">
          Чтобы разместить объявление, войдите или зарегистрируйтесь.
        </p>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/login">
            <Button>Войти</Button>
          </Link>
          <Link to="/register">
            <Button variant="outline">Регистрация</Button>
          </Link>
        </div>
      </div>
    );
  }

  const role = profile?.role;
  const allowRaw = canSellRaw(role);
  const allowProd = canSellProducts(role);

  if (!allowRaw && !allowProd) {
    return (
      <div className="mx-auto max-w-md px-5 py-16 text-center">
        <h1 className="mb-3 text-xl font-bold text-[#173F35]">Размещение недоступно</h1>
        <p className="mb-5 text-sm text-[#65756F]">
          Роль «{role ? ROLE_LABELS[role] : '—'}» не предполагает продажу.
          Поставщик размещает сырьё, производитель — продукцию. Покупатель и
          оператор переработки размещать объявления не могут.
        </p>
        <Link to="/profile">
          <Button variant="outline">В кабинет</Button>
        </Link>
      </div>
    );
  }

  const limit = getListingLimit(user.id);
  const sub = getSubscription(user.id);
  const blocked = ready && count >= limit;
  const initialKind = allowRaw ? 'raw' : 'product';

  return (
    <div className="min-h-screen bg-transparent">
      <section className="border-b border-[#DDE5D8]/50 bg-transparent">
        <div className="mx-auto max-w-[1360px] px-5 py-6 sm:py-8 lg:px-10">
          <div className="glass-panel rounded-[28px] px-5 py-6 sm:px-7 md:px-9 md:py-8">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#788B4A]">
              Новая запись
            </p>
            <h1 className="text-3xl font-bold tracking-[-0.04em] text-[#303A26] sm:text-4xl md:text-[2.6rem]">
              Добавить объявление
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#65756F] sm:text-[15px]">
              {ROLE_LABELS[role || 'buyer']}: {count} из {limit >= 9999 ? '∞' : limit}{' '}
              объявлений
              {allowRaw && allowProd
                ? ' · можно сырьё и продукцию'
                : allowRaw
                  ? ' · только сырьё'
                  : ' · только продукцию'}
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1440px] min-w-0 px-4 py-6 sm:px-6 sm:py-9 lg:px-10 2xl:px-12">
        {blocked ? (
          <div className="glass-panel rounded-[28px] p-5 text-center sm:p-7">
            <p className="mb-2 font-semibold text-[#173F35]">
              Лимит объявлений исчерпан
            </p>
            <p className="mb-5 text-sm text-[#65756F]">
              На тарифе «{sub?.planName || 'Старт'}» доступно {limit} объявлений.
            </p>
            <Link to="/premium">
              <Button>Смотреть тарифы</Button>
            </Link>
          </div>
        ) : (
          <ListingForm
            mode="create"
            initialKind={initialKind as 'raw' | 'product'}
            allowedKinds={{
              raw: allowRaw,
              product: allowProd,
            }}
          />
        )}
      </div>
    </div>
  );
};

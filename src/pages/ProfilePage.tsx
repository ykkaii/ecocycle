import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Pencil, Recycle, Wallet } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { RecyclingCycle } from '../components/features/RecyclingCycle';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { fetchMyRecyclingRequests } from '../lib/api';
import { formatPrice, formatPricePer, formatDate } from '../utils/format';
import {
  RAW_MATERIAL_TYPES,
  PRODUCT_CATEGORIES,
  RECYCLING_STATUSES,
  RECYCLING_STATUS_COLORS
} from '../utils/constants';
import type { RecyclingRequest } from '../types';
import { getOrders } from '../lib/orders';
import { ROLE_LABELS } from '../lib/roles';
import {
  getSubscription,
  hasAnalytics,
  hasVerifiedBadge,
  getListingLimit,
  getCommissionRate,
  hasApiAccess,
} from '../lib/subscriptions';

interface MyRaw {
  id: string;
  title: string;
  type: 'rice_straw' | 'beet_pulp' | 'manure';
  price_per_ton: number;
}

interface MyProduct {
  id: string;
  title: string;
  category: 'tableware' | 'pots' | 'cassettes' | 'trays';
  price: number;
  unit: string;
}

const profileExtraKey = (uid: string) => `ecocycle-profile-extra-${uid}`;

type ProfileExtra = {
  about: string;
  region: string;
  specialties: string;
  capacity: string;
};

function loadExtra(uid: string): ProfileExtra {
  try {
    const raw = localStorage.getItem(profileExtraKey(uid));
    if (!raw) return { about: '', region: '', specialties: '', capacity: '' };
    return { about: '', region: '', specialties: '', capacity: '', ...JSON.parse(raw) };
  } catch {
    return { about: '', region: '', specialties: '', capacity: '' };
  }
}

function saveExtra(uid: string, data: ProfileExtra) {
  localStorage.setItem(profileExtraKey(uid), JSON.stringify(data));
}

const ROLE_FIELD_HINTS: Record<string, { about: string; region: string; specialties: string; capacity: string }> = {
  supplier: {
    about: 'Расскажите о хозяйстве: культуры, опыт, условия хранения сырья',
    region: 'Регион и адрес отгрузки',
    specialties: 'Виды сырья (рисовая солома, жом, навоз…)',
    capacity: 'Доступные объёмы в месяц, т',
  },
  manufacturer: {
    about: 'О производстве: линейка, мощности, сертификация',
    region: 'Регион производства и складов',
    specialties: 'Типы продукции из восстановленного сырья',
    capacity: 'Производственная мощность / объём выпуска',
  },
  buyer: {
    about: 'О компании и целях закупок',
    region: 'Регион поставок',
    specialties: 'Интересующее сырьё и продукция',
    capacity: 'Ориентировочный объём закупок',
  },
  recycler: {
    about: 'О пункте/сети переработки и технологиях',
    region: 'Регионы приёма',
    specialties: 'Что принимаете (категории отходов)',
    capacity: 'Пропускная способность, т/мес',
  },
  admin: {
    about: 'Краткое описание',
    region: 'Регион',
    specialties: 'Направления',
    capacity: '—',
  },
};

export const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, profile, loading, signOut, refreshProfile } = useAuth();

  // Объявления
  const [myRaw, setMyRaw] = useState<MyRaw[]>([]);
  const [myProducts, setMyProducts] = useState<MyProduct[]>([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [accountDeleteError, setAccountDeleteError] = useState('');
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);

  // Заявки на переработку
  const [requests, setRequests] = useState<RecyclingRequest[]>([]);
  const [requestsLoading, setRequestsLoading] = useState(true);
  const [openRequestId, setOpenRequestId] = useState<string | null>(null);

  // Редактирование профиля
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [form, setForm] = useState({
    name: '',
    company: '',
    about: '',
    region: '',
    specialties: '',
    capacity: '',
  });

  const loadListings = async () => {
    if (!user) return;
    setListingsLoading(true);
    const [rawRes, prodRes] = await Promise.all([
      supabase
        .from('raw_materials')
        .select('id, title, type, price_per_ton')
        .eq('seller_id', user.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('products')
        .select('id, title, category, price, unit')
        .eq('manufacturer_id', user.id)
        .order('created_at', { ascending: false }),
    ]);
    setMyRaw(rawRes.data ?? []);
    setMyProducts(prodRes.data ?? []);
    setListingsLoading(false);
  };

  const loadRequests = async () => {
    if (!user) return;
    setRequestsLoading(true);
    try {
      const data = await fetchMyRecyclingRequests(user.id);
      setRequests(data);
    } catch (err) {
      console.error('loadRequests error:', err);
    } finally {
      setRequestsLoading(false);
    }
  };

  useEffect(() => {
    loadListings();
    loadRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center text-muted">
        Загрузка...
      </div>
    );
  }

  if (!user) {
    navigate('/login');
    return null;
  }

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const handleDeleteAccount = async () => {
    setDeletingAccount(true);
    setAccountDeleteError('');
    try {
      const { data: sessionResult, error: sessionError } = await supabase.auth.getSession();
      const session = sessionResult.session;
      if (sessionError || !session?.access_token) {
        throw new Error('Сессия истекла. Войдите в аккаунт повторно и попробуйте ещё раз.');
      }

      const { error } = await supabase.functions.invoke('delete-account', {
        body: {},
        headers: { Authorization: `Bearer ${session.access_token}` },
      });

      if (error) {
        const context = (error as any).context;
        let serverMessage = '';
        if (context instanceof Response) {
          try {
            const payload = await context.clone().json();
            serverMessage = payload?.error || payload?.message || '';
          } catch {
            serverMessage = '';
          }
        } else if (context?.message) {
          serverMessage = context.message;
        }

        const combined = `${error.message || ''} ${serverMessage}`.trim();
        if (combined.toLowerCase().includes('failed to send a request') ||
            combined.toLowerCase().includes('fetch')) {
          throw new Error('Не удалось связаться с функцией удаления Supabase. Проверьте VITE_SUPABASE_URL, наличие функции delete-account в проекте и выполните: supabase functions deploy delete-account.');
        }
        throw new Error(serverMessage || error.message || 'Сервер не смог удалить аккаунт.');
      }

      await signOut();
      navigate('/', { replace: true });
    } catch (err: any) {
      setAccountDeleteError(err?.message || 'Не удалось удалить аккаунт. Попробуйте позже.');
      setDeletingAccount(false);
    }
  };

  /* ---------- Редактирование профиля ---------- */

  const startEditing = () => {
    const extra = loadExtra(user.id);
    setForm({
      name: profile?.name ?? '',
      company: profile?.company ?? '',
      about: extra.about,
      region: extra.region,
      specialties: extra.specialties,
      capacity: extra.capacity,
    });
    setSaveError('');
    setEditing(true);
  };

  const cancelEditing = () => {
    setEditing(false);
    setSaveError('');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError('');
    setSaving(true);

    const { error } = await supabase
      .from('profiles')
      .update({
        name: form.name.trim(),
        company: form.company.trim() || null,
      })
      .eq('id', user.id);

    if (error) {
      setSaveError(error.message);
      setSaving(false);
      return;
    }

    saveExtra(user.id, {
      about: form.about.trim(),
      region: form.region.trim(),
      specialties: form.specialties.trim(),
      capacity: form.capacity.trim(),
    });

    await refreshProfile();
    setEditing(false);
    setSaving(false);
  };

  /* ---------- Удаление объявлений ---------- */

  const handleDeleteRaw = async (id: string, title: string) => {
    if (!window.confirm(`Удалить объявление «${title}»? Действие нельзя отменить.`)) return;
    setDeleting(id);
    const { error } = await supabase.from('raw_materials').delete().eq('id', id);
    if (error) {
      alert(error.message);
    } else {
      setMyRaw((prev) => prev.filter((item) => item.id !== id));
    }
    setDeleting(null);
  };

  const handleDeleteProduct = async (id: string, title: string) => {
    if (!window.confirm(`Удалить объявление «${title}»? Действие нельзя отменить.`)) return;
    setDeleting(id);
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) {
      alert(error.message);
    } else {
      setMyProducts((prev) => prev.filter((item) => item.id !== id));
    }
    setDeleting(null);
  };

  const totalListings = myRaw.length + myProducts.length;
  const totalRequests = requests.length;

  // Демо-заработок продавца: заказы, где sellerName совпадает с именем/компанией профиля
  // + все заказы в статусе paid и далее (для демо удобно считать «мои продажи» по имени)
  const allOrders = getOrders();
  const myName = (profile?.name || '').trim().toLowerCase();
  const myCompany = (profile?.company || '').trim().toLowerCase();
  const salesOrders = allOrders.filter((o) => {
    const s = (o.sellerName || '').trim().toLowerCase();
    if (!s) return false;
    if (myName && (s === myName || s.includes(myName) || myName.includes(s))) return true;
    if (myCompany && (s === myCompany || s.includes(myCompany))) return true;
    return false;
  });
  // Если по имени не нашли — для демо показываем 0, не все заказы
  const earned = salesOrders
    .filter((o) => o.status !== 'created')
    .reduce((sum, o) => sum + o.sellerPayout, 0);
  const salesCount = salesOrders.filter((o) => o.status !== 'created').length;
  const subscription = user ? getSubscription(user.id) : null;
  const analyticsOn = user ? hasAnalytics(user.id) : false;
  const verified = user ? hasVerifiedBadge(user.id) : false;
  const listingLimit = user ? getListingLimit(user.id) : 10;
  const myCommission = user ? getCommissionRate(user.id) : 0.05;
  const apiOn = user ? hasApiAccess(user.id) : false;
  const displayExtra = user ? loadExtra(user.id) : { about: '', region: '', specialties: '', capacity: '' };
  const fieldHints = ROLE_FIELD_HINTS[profile?.role || 'buyer'] || ROLE_FIELD_HINTS.buyer;

  const viewsDemo = 120 + (myRaw.length + myProducts.length) * 37;
  const contactsDemo = 8 + salesCount * 2;

  return (
    <div className="min-h-screen bg-[#F6F7F1]">
      <div className="border-b border-[#DDE5D8]/50 bg-transparent">
        <div className="mx-auto max-w-[1360px] px-5 py-8 lg:px-10">
          <div className="glass-panel flex flex-wrap items-end justify-between gap-4 rounded-[28px] px-6 py-6">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#788B4A]">
              Рабочее пространство
            </p>
            <h1 className="text-4xl font-bold tracking-[-0.04em] text-[#173F35]">
              Личный кабинет
            </h1>
          </div>
          <Button variant="outline" size="sm" onClick={handleSignOut}>
            Выйти
          </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1360px] px-5 py-10 lg:px-10">
      <div className="mb-6 flex flex-wrap gap-2">
        <Link to="/orders">
          <Button variant="outline" size="sm">Мои заказы</Button>
        </Link>
        <Link to="/tracking">
          <Button variant="outline" size="sm">Доставка</Button>
        </Link>
        <Link to="/premium">
          <Button variant="outline" size="sm">Подписка</Button>
        </Link>
      </div>

      {/* ---------- Заработок (демо) ---------- */}
      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <Card hover={false} className="!p-5 bg-sage-light/40 border-sage/20">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-sage/20 flex items-center justify-center">
              <Wallet className="w-5 h-5 text-sage-dark" />
            </div>
            <p className="text-sm text-muted font-medium">Заработано с продаж</p>
          </div>
          <p className="text-3xl font-bold text-dark tracking-tight">
            {formatPrice(earned)}
          </p>
          <p className="text-xs text-muted mt-1">
            {salesCount > 0
              ? `${salesCount} оплаченных заказов · комиссия ${(myCommission * 100).toFixed(1)}%`
              : 'Появится после оплаты ваших объявлений'}
          </p>
        </Card>
        <Card hover={false} className="!p-5">
          <p className="text-sm text-muted font-medium mb-2">Объявления / заявки</p>
          <p className="text-3xl font-bold text-dark tracking-tight">
            {totalListings}{' '}
            <span className="text-lg font-semibold text-muted">/ {totalRequests}</span>
          </p>
          <p className="text-xs text-muted mt-1">объявлений · заявок на переработку</p>
        </Card>
      </div>

      {/* ---------- Подписка ---------- */}
      <Card hover={false} className="mb-6 !p-5 anim-fade-up">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            <p className="text-sm text-muted font-medium mb-1">Подписка</p>
            {subscription?.active ? (
              <>
                <p className="text-xl font-bold text-[#173F35]">{subscription.planName}</p>
                <p className="text-sm text-muted mt-1">
                  До {new Date(subscription.expiresAt).toLocaleDateString('ru-RU')} · комиссия{' '}
                  {(subscription.commissionRate * 100).toFixed(1)}% ·{' '}
                  {subscription.period === 'yearly' ? 'год' : 'месяц'}
                </p>
              </>
            ) : (
              <>
                <p className="text-xl font-bold text-[#173F35]">Старт</p>
                <p className="text-sm text-muted mt-1">Комиссия 5% · до 10 объявлений</p>
              </>
            )}
          </div>
          <Link to="/premium">
            <Button variant="outline" size="sm">
              {subscription?.active ? 'Сменить тариф' : 'Выбрать подписку'}
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm border-t border-[#DDE5D8] pt-4">
          <div>
            <p className="text-xs text-muted">Комиссия</p>
            <p className="font-semibold text-[#173F35]">{(myCommission * 100).toFixed(1)}%</p>
          </div>
          <div>
            <p className="text-xs text-muted">Объявления</p>
            <p className="font-semibold text-[#173F35]">{totalListings} / {listingLimit >= 9999 ? '∞' : listingLimit}</p>
          </div>
          <div>
            <p className="text-xs text-muted">Бейдж</p>
            <p className="font-semibold text-[#173F35]">{verified ? 'Проверенный' : '—'}</p>
          </div>
          <div>
            <p className="text-xs text-muted">API</p>
            <p className="font-semibold text-[#173F35]">{apiOn ? 'Доступен' : '—'}</p>
          </div>
        </div>
        {analyticsOn && (
          <div className="mt-4 pt-4 border-t border-[#DDE5D8]">
            <p className="text-sm font-semibold text-[#173F35] mb-3">Аналитика объявлений</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-lime/50 rounded-btn p-3">
                <p className="text-xs text-muted">Просмотры (30 дн.)</p>
                <p className="text-xl font-bold text-[#173F35]">{viewsDemo}</p>
              </div>
              <div className="bg-lime/50 rounded-btn p-3">
                <p className="text-xs text-muted">Обращения</p>
                <p className="text-xl font-bold text-[#173F35]">{contactsDemo}</p>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* ---------- Карточка профиля ---------- */}
      <Card hover={false} className="mb-6">
        {!editing ? (
          <>
            <div className="flex justify-between items-start mb-4 gap-3">
              <h2 className="text-xl font-bold text-dark tracking-tight">Профиль</h2>
              <Button variant="ghost" size="sm" onClick={startEditing}>
                Редактировать
              </Button>
            </div>
            <div className="space-y-2 text-sm sm:text-base text-text">
              <p>
                <span className="text-muted">Имя: </span>
                <span className="font-medium text-dark">{profile?.name || '—'}</span>
              </p>
              <p className="break-all">
                <span className="text-muted">Email: </span>
                <span className="font-medium text-dark">{user.email}</span>
              </p>
              <p>
                <span className="text-muted">Роль: </span>
                <span className="font-medium text-dark">
                  {profile?.role
                    ? ROLE_LABELS[profile.role] || profile.role
                    : '—'}
                </span>
              </p>
              <p>
                <span className="text-muted">Компания: </span>
                <span className="font-medium text-dark">{profile?.company || '—'}</span>
              </p>
              {displayExtra.about && (
                <p>
                  <span className="text-muted">О себе: </span>
                  <span className="font-medium text-dark whitespace-pre-wrap">{displayExtra.about}</span>
                </p>
              )}
              {displayExtra.region && (
                <p>
                  <span className="text-muted">Регион: </span>
                  <span className="font-medium text-dark">{displayExtra.region}</span>
                </p>
              )}
              {displayExtra.specialties && (
                <p>
                  <span className="text-muted">Специализация: </span>
                  <span className="font-medium text-dark">{displayExtra.specialties}</span>
                </p>
              )}
              {displayExtra.capacity && (
                <p>
                  <span className="text-muted">Мощности / объёмы: </span>
                  <span className="font-medium text-dark">{displayExtra.capacity}</span>
                </p>
              )}
            </div>
            {profile?.role !== 'admin' && (
              <p className="text-xs text-muted mt-4">
                Email и роль изменить нельзя. Если нужно — создайте новый аккаунт.
              </p>
            )}
          </>
        ) : (
          <>
            <h2 className="text-xl font-bold text-dark tracking-tight mb-5">
              Редактирование профиля
            </h2>

            {saveError && (
              <div className="bg-red-50 text-red-700 text-sm rounded-btn px-4 py-3 mb-5">
                {saveError}
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <Input
                label="Имя"
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <Input
                label="Компания"
                type="text"
                placeholder='ООО "Пример"'
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
              />

              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#173F35]">
                  О себе / о компании
                </label>
                <p className="mb-2 text-xs text-[#65756F]">{fieldHints.about}</p>
                <textarea
                  value={form.about}
                  onChange={(e) => setForm({ ...form, about: e.target.value })}
                  rows={4}
                  className="w-full rounded-xl border border-white/85 bg-white/74 px-4 py-3 text-sm text-[#173F35] outline-none backdrop-blur-xl transition focus:border-[#788B4A] focus:ring-2 focus:ring-[#788B4A]/20"
                  placeholder={fieldHints.about}
                />
              </div>

              <Input
                label="Регион и локация"
                type="text"
                placeholder={fieldHints.region}
                value={form.region}
                onChange={(e) => setForm({ ...form, region: e.target.value })}
              />
              <p className="-mt-2 text-xs text-[#65756F]">{fieldHints.region}</p>

              <Input
                label="Специализация"
                type="text"
                placeholder={fieldHints.specialties}
                value={form.specialties}
                onChange={(e) => setForm({ ...form, specialties: e.target.value })}
              />
              <p className="-mt-2 text-xs text-[#65756F]">{fieldHints.specialties}</p>

              <Input
                label="Мощности и объёмы"
                type="text"
                placeholder={fieldHints.capacity}
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
              />
              <p className="-mt-2 text-xs text-[#65756F]">{fieldHints.capacity}</p>

              <div className="flex flex-col sm:flex-row gap-2">
                <Button type="submit" disabled={saving} className="w-full sm:w-auto">
                  {saving ? 'Сохраняем...' : 'Сохранить'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={cancelEditing}
                  disabled={saving}
                  className="w-full sm:w-auto"
                >
                  Отмена
                </Button>
              </div>
            </form>
          </>
        )}
      </Card>

      {/* ---------- Мои объявления ---------- */}
      <Card hover={false} className="mb-6">
        <div className="flex justify-between items-center mb-4 gap-3">
          <h2 className="text-lg sm:text-xl font-bold text-dark tracking-tight">
            Мои объявления{' '}
            {totalListings > 0 && (
              <span className="text-muted font-medium">({totalListings})</span>
            )}
          </h2>
          <Link to="/add">
            <Button size="sm">Добавить</Button>
          </Link>
        </div>

        {listingsLoading ? (
          <p className="text-muted text-sm">Загрузка объявлений...</p>
        ) : totalListings === 0 ? (
          <p className="text-text">
            Пока объявлений нет. Добавьте первое — и оно появится в каталоге.
          </p>
        ) : (
          <div className="space-y-3">
            {myRaw.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-btn border border-[#DDE5D8] hover:border-sage transition-all"
              >
                <Link to={`/product/${item.id}`} className="flex-1 min-w-0">
                  <Badge variant="sage">{RAW_MATERIAL_TYPES[item.type]}</Badge>
                  <p className="font-semibold text-dark mt-2 truncate">{item.title}</p>
                </Link>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="font-bold text-dark whitespace-nowrap">
                    {formatPricePer(item.price_per_ton, 'т')}
                  </span>
                  <div className="flex items-center gap-1">
                    <Link
                      to={`/edit/raw/${item.id}`}
                      className="p-2 rounded-btn text-muted hover:text-sage hover:bg-sage-light transition-colors"
                      title="Редактировать"
                    >
                      <Pencil className="w-4 h-4" strokeWidth={2} />
                    </Link>
                    <button
                      onClick={() => handleDeleteRaw(item.id, item.title)}
                      disabled={deleting === item.id}
                      className="p-2 rounded-btn text-muted hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                      title="Удалить"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={2} />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {myProducts.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-btn border border-[#DDE5D8] hover:border-sage transition-all"
              >
                <Link to={`/product/${item.id}`} className="flex-1 min-w-0">
                  <Badge variant="olive">{PRODUCT_CATEGORIES[item.category]}</Badge>
                  <p className="font-semibold text-dark mt-2 truncate">{item.title}</p>
                </Link>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="font-bold text-dark whitespace-nowrap">
                    {formatPrice(item.price)} / {item.unit}
                  </span>
                  <div className="flex items-center gap-1">
                    <Link
                      to={`/edit/product/${item.id}`}
                      className="p-2 rounded-btn text-muted hover:text-sage hover:bg-sage-light transition-colors"
                      title="Редактировать"
                    >
                      <Pencil className="w-4 h-4" strokeWidth={2} />
                    </Link>
                    <button
                      onClick={() => handleDeleteProduct(item.id, item.title)}
                      disabled={deleting === item.id}
                      className="p-2 rounded-btn text-muted hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                      title="Удалить"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={2} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* ---------- Мои заявки на переработку ---------- */}
      <Card hover={false}>
        <div className="flex justify-between items-center mb-4 gap-3">
          <div className="flex items-center gap-2">
            <Recycle className="w-5 h-5 text-sage" strokeWidth={2.2} />
            <h2 className="text-lg sm:text-xl font-bold text-dark tracking-tight">
              Мои заявки на переработку{' '}
              {totalRequests > 0 && (
                <span className="text-muted font-medium">({totalRequests})</span>
              )}
            </h2>
          </div>
          <Link to="/recycling">
            <Button size="sm" variant="outline">
              Новая
            </Button>
          </Link>
        </div>

        {requestsLoading ? (
          <p className="text-muted text-sm">Загрузка заявок...</p>
        ) : totalRequests === 0 ? (
          <div>
            <p className="text-text mb-4">
              Пока заявок нет. Сдайте использованную продукцию или остатки сырья —
              они вернутся в производство или превратятся в компост.
            </p>
            <Link to="/recycling">
              <Button variant="outline" size="sm">
                Оставить заявку
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => {
              const isOpen = openRequestId === req.id;
              const itemLabel =
                req.sourceKind === 'raw'
                  ? req.rawType
                    ? RAW_MATERIAL_TYPES[req.rawType]
                    : 'Сырьё'
                  : req.category
                  ? PRODUCT_CATEGORIES[req.category]
                  : 'Продукция';

              return (
                <div
                  key={req.id}
                  className="rounded-btn border border-[#DDE5D8] hover:border-sage transition-all p-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-2">
                        <Badge variant="sage">
                          {req.sourceKind === 'raw' ? 'Сырьё' : 'Продукция'}
                        </Badge>
                        <Badge variant="olive">{itemLabel}</Badge>
                        <Badge variant={RECYCLING_STATUS_COLORS[req.status]}>
                          {RECYCLING_STATUSES[req.status]}
                        </Badge>
                      </div>
                      <p className="font-semibold text-dark truncate">
                        {req.pointName}
                      </p>
                      <p className="text-xs text-muted mt-1">
                        {req.volume} кг · {formatDate(req.createdAt)}
                      </p>
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setOpenRequestId(isOpen ? null : req.id)}
                    >
                      {isOpen ? 'Скрыть цикл' : 'Показать цикл'}
                    </Button>
                  </div>

                  {isOpen && (
                    <div className="mt-4">
                      <RecyclingCycle
                        status={req.status}
                        adminComment={req.adminComment}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <section className="mt-8 rounded-[26px] border border-[#E6C7BD] bg-[#FFF9F7] p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-[#713D32]">Удаление аккаунта</h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-[#765B54]">
              Удаление необратимо. Профиль, объявления и связанные обращения будут удалены.
            </p>
          </div>
          <button type="button" disabled={deletingAccount} onClick={() => { setAccountDeleteError(''); setShowDeleteAccountModal(true); }}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#A64F3F] bg-[#A64F3F] px-5 py-2.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(166,79,63,.18)] transition hover:bg-[#873D31] disabled:opacity-60">
            <Trash2 size={16} /> {deletingAccount ? 'Удаляем аккаунт…' : 'Удалить аккаунт'}
          </button>
        </div>
      </section>
      {showDeleteAccountModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#172417]/45 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deletingAccount) setShowDeleteAccountModal(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
            className="w-full max-w-lg rounded-[30px] border border-white/90 bg-white/95 p-6 shadow-[0_28px_90px_rgba(27,42,24,.28)] backdrop-blur-2xl sm:p-8"
          >
            <div className="mb-5 grid size-12 place-items-center rounded-2xl bg-[#FCEBE6] text-[#A64F3F]">
              <Trash2 size={22} />
            </div>
            <p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#A64F3F]">Безвозвратное действие</p>
            <h2 id="delete-account-title" className="mt-2 text-2xl font-extrabold tracking-tight text-[#293522]">Удалить аккаунт?</h2>
            <p className="mt-3 text-sm leading-6 text-[#59675B]">
              Профиль и связанные с ним объявления и данные аккаунта будут удалены. Восстановить их будет нельзя.
            </p>
            {accountDeleteError && (
              <p role="alert" className="mt-5 rounded-2xl border border-[#E8BDB3] bg-[#FFF2EE] p-4 text-sm font-semibold leading-6 text-[#873D31]">
                {accountDeleteError}
              </p>
            )}
            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => setShowDeleteAccountModal(false)}
                className="min-h-12 rounded-full border border-[#D8E1D2] bg-white px-6 text-sm font-bold text-[#42523A] hover:bg-[#F3F6ED] disabled:opacity-60"
              >
                Отмена
              </button>
              <button
                type="button"
                disabled={deletingAccount}
                onClick={handleDeleteAccount}
                className="min-h-12 rounded-full border border-[#873D31] bg-[#A64F3F] px-6 text-sm font-extrabold text-white shadow-[0_10px_24px_rgba(166,79,63,.2)] hover:bg-[#873D31] disabled:opacity-60"
              >
                {deletingAccount ? 'Удаляем аккаунт…' : 'Да, удалить аккаунт'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
      </div>
  );
}
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, Recycle, CheckCircle2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { RecyclingCycle } from '../components/features/RecyclingCycle';
import { useAuth } from '../context/AuthContext';
import {
  fetchRecyclingPoints,
  createRecyclingRequestExtended,
  fetchMyRecyclingRequests,
} from '../lib/api';
import {
  PRODUCT_CATEGORIES,
  RAW_MATERIAL_TYPES,
  RECYCLING_STATUSES,
  RECYCLING_STATUS_COLORS,
} from '../utils/constants';
import { formatDate } from '../utils/format';
import type {
  RecyclingPoint,
  RecyclingRequest,
  RecyclingCategory,
  RecyclingSourceKind,
} from '../types';

export const RecyclingPage = () => {
  const { user, profile } = useAuth();

  const [points, setPoints] = useState<RecyclingPoint[]>([]);
  const [myRequests, setMyRequests] = useState<RecyclingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [regionFilter, setRegionFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'' | RecyclingCategory>('');

  // Форма
  const [form, setForm] = useState({
    pointId: '',
    sourceKind: 'product' as RecyclingSourceKind,
    category: 'tableware' as RecyclingCategory,
    rawType: 'rice_straw' as 'rice_straw' | 'beet_pulp' | 'manure',
    volume: '',
    comment: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState(false);
  const [openRequestId, setOpenRequestId] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [pts, reqs] = await Promise.all([
          fetchRecyclingPoints(),
          user ? fetchMyRecyclingRequests(user.id) : Promise.resolve([]),
        ]);
        setPoints(pts);
        setMyRequests(reqs);
        if (pts.length > 0) setForm((f) => ({ ...f, pointId: pts[0].id }));
      } catch (err: any) {
        setError(err.message ?? 'Не удалось загрузить данные');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  const filteredPoints = useMemo(() => {
    return points.filter((p) => {
      if (regionFilter && !p.region.toLowerCase().includes(regionFilter.toLowerCase()))
        return false;
      if (categoryFilter && !p.accepts.includes(categoryFilter)) return false;
      return true;
    });
  }, [points, regionFilter, categoryFilter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setSubmitError('Войдите, чтобы оставить заявку');
      return;
    }
    if (profile?.role === 'admin') { setSubmitError('Администратор не оформляет заявки'); return; }
    if (!form.pointId) {
      setSubmitError('Выберите пункт приёма');
      return;
    }

    setSubmitError('');
    setSubmitting(true);

    try {
      await createRecyclingRequestExtended({
        userId: user.id,
        pointId: form.pointId,
        sourceKind: form.sourceKind,
        category: form.sourceKind === 'product' ? form.category : undefined,
        rawType: form.sourceKind === 'raw' ? form.rawType : undefined,
        volume: Number(form.volume),
        comment: form.comment,
      });

      const reqs = await fetchMyRecyclingRequests(user.id);
      setMyRequests(reqs);
      setSuccess(true);
      setForm((f) => ({ ...f, volume: '', comment: '' }));
      setTimeout(() => setSuccess(false), 4000);
    } catch (err: any) {
      setSubmitError(err.message ?? 'Не удалось отправить заявку');
    } finally {
      setSubmitting(false);
    }
  };

  const selectClasses =
    'w-full px-4 py-2.5 rounded-btn border border-[#DDE5D8] bg-white text-[#173F35] text-sm focus:border-sage focus:ring-2 focus:ring-sage/20 outline-none transition-all cursor-pointer';

  return (
    <div className="bg-[#F6F7F1]">
      <div className="border-b border-[#DDE5D8]/50 bg-transparent">
        <div className="mx-auto max-w-[1360px] px-5 py-7 lg:px-10 lg:py-8">
          <div className="glass-panel rounded-[28px] px-5 py-5 lg:px-7 lg:py-6">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#788B4A]">
              Сеть переработки
            </p>
            <h1 className="max-w-3xl text-balance text-3xl font-bold leading-[1.08] tracking-[-0.045em] text-[#173F35] md:text-[2.6rem]">
              Перемещайте материал через проверенные объекты
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#52645D] md:text-[15px]">
              Найдите ближайший пункт или оставьте заявку на вывоз и переработку —
              они вернутся в производство или превратятся в компост.
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1360px] px-5 lg:px-10 py-10 md:py-12">
      {/* Шаги */}
      <section className="mb-10 md:mb-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {[
            { icon: Recycle, title: 'Выбираете пункт', text: 'Найдите ближайший на карте или в списке.' },
            { icon: CheckCircle2, title: 'Оставляете заявку', text: 'Укажите, что сдаёте, и объём.' },
            { icon: Clock, title: 'Пункт подтверждает', text: 'В течение 1–2 дней свяжется с вами.' },
            { icon: CheckCircle2, title: 'Сдаёте материал', text: 'Привозите продукцию в удобное время.' },
          ].map((step, i) => (
            <Card key={i} className="!p-5 md:!p-6">
              <div className="w-10 h-10 bg-sage-light rounded-xl flex items-center justify-center mb-4">
                <step.icon className="w-5 h-5 text-sage-dark" strokeWidth={2.2} />
              </div>
              <div className="text-xs text-[#65756F] font-semibold mb-1">ШАГ {i + 1}</div>
              <h3 className="font-bold text-base text-[#173F35] mb-2">{step.title}</h3>
              <p className="text-sm text-text leading-relaxed">{step.text}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Пункты приёма */}
      <section className="mb-10 md:mb-12">
        <div className="mb-5 md:mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#173F35] tracking-tight">
            Пункты приёма
          </h2>
        </div>

        <div className="bg-surface border border-[#DDE5D8] rounded-[28px] p-3 sm:p-4 mb-6 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Input
              placeholder="Регион (например, Краснодарский край)"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
            />
            <select
              className={selectClasses}
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as '' | RecyclingCategory)
              }
            >
              <option value="">Все категории</option>
              {Object.entries(PRODUCT_CATEGORIES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading && (
          <p className="text-[#65756F] text-sm">Загрузка пунктов...</p>
        )}

        {!loading && error && (
          <div className="bg-red-50 text-red-700 text-sm rounded-btn px-4 py-3">
            {error}
          </div>
        )}

        {!loading && !error && filteredPoints.length === 0 && (
          <p className="text-center text-[#65756F] py-10">
            По вашему фильтру пунктов не найдено
          </p>
        )}

        {!loading && !error && filteredPoints.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {filteredPoints.map((point) => (
              <Card key={point.id} className="!p-5 md:!p-6 flex flex-col">
                <h3 className="font-bold text-base text-[#173F35] mb-3 line-clamp-1">
                  {point.name}
                </h3>

                <div className="space-y-2 mb-4">
                  <div className="flex items-start gap-2 text-xs text-[#65756F]">
                    <MapPin className="w-3.5 h-3.5 text-[#788B4A] mt-0.5 flex-shrink-0" strokeWidth={2} />
                    <span>{point.address}</span>
                  </div>
                  {point.workingHours && (
                    <div className="flex items-center gap-2 text-xs text-[#65756F]">
                      <Clock className="w-3.5 h-3.5 text-[#788B4A]" strokeWidth={2} />
                      <span>{point.workingHours}</span>
                    </div>
                  )}
                  {point.phone && (
                    <div className="flex items-center gap-2 text-xs text-[#65756F]">
                      <Phone className="w-3.5 h-3.5 text-[#788B4A]" strokeWidth={2} />
                      <span>{point.phone}</span>
                    </div>
                  )}
                  {point.email && (
                    <div className="flex items-center gap-2 text-xs text-[#65756F]">
                      <Mail className="w-3.5 h-3.5 text-[#788B4A]" strokeWidth={2} />
                      <span className="truncate">{point.email}</span>
                    </div>
                  )}
                </div>

                {point.description && (
                  <p className="text-sm text-text leading-relaxed mb-4 line-clamp-2">
                    {point.description}
                  </p>
                )}

                <div className="mt-auto pt-4 border-t border-[#DDE5D8]">
                  <div className="text-xs text-[#65756F] mb-2">Принимает:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {point.accepts.map((cat) => (
                      <Badge key={cat} variant="sage">
                        {PRODUCT_CATEGORIES[cat]}
                      </Badge>
                    ))}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Форма */}
      <section className="mb-10 md:mb-12">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#173F35] tracking-tight mb-5 md:mb-6">
          Оставить заявку
        </h2>

        {!user ? (
          <Card hover={false} className="text-center py-8">
            <p className="text-text mb-6">
              Чтобы оставить заявку, войдите или зарегистрируйтесь.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/login" className="w-full sm:w-auto">
                <Button fullWidth className="sm:w-auto min-h-[50px] !bg-[#4F6035] !text-white !border-[#43522D] shadow-[0_10px_26px_rgba(54,69,34,.22)]">Войти</Button>
              </Link>
              <Link to="/register" className="w-full sm:w-auto">
                <Button variant="outline" fullWidth className="sm:w-auto min-h-[50px] !bg-white !text-[#354329] !border-2 !border-[#788B4A]">
                  Регистрация
                </Button>
              </Link>
            </div>
          </Card>
        ) : profile?.role === 'admin' ? <Card hover={false}>Администратор просматривает сеть без оформления заявок.</Card> : (
          <Card hover={false}>
            {success && (
              <div className="bg-sage-light text-sage-dark text-sm rounded-btn px-4 py-3 mb-5 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" strokeWidth={2} />
                Заявка отправлена! Пункт приёма свяжется с вами.
              </div>
            )}

            {submitError && (
              <div className="bg-red-50 text-red-700 text-sm rounded-btn px-4 py-3 mb-5">
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Тип: сырьё / продукция */}
              <div>
                <label className="block text-sm font-medium text-[#173F35] mb-1.5">
                  Что сдаёте
                </label>
                <div className="flex gap-2 p-1 bg-cream rounded-btn">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, sourceKind: 'product' })}
                    className={`flex-1 py-2 rounded-btn text-sm font-semibold transition-all ${
                      form.sourceKind === 'product'
                        ? 'bg-white text-[#173F35] shadow-soft'
                        : 'text-[#65756F]'
                    }`}
                  >
                    Продукция
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, sourceKind: 'raw' })}
                    className={`flex-1 py-2 rounded-btn text-sm font-semibold transition-all ${
                      form.sourceKind === 'raw'
                        ? 'bg-white text-[#173F35] shadow-soft'
                        : 'text-[#65756F]'
                    }`}
                  >
                    Сырьё
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#173F35] mb-1.5">
                  Пункт приёма
                </label>
                <select
                  className={selectClasses}
                  value={form.pointId}
                  onChange={(e) => setForm({ ...form, pointId: e.target.value })}
                  required
                >
                  <option value="">Выберите пункт</option>
                  {points.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {p.address}
                    </option>
                  ))}
                </select>
              </div>

              {form.sourceKind === 'product' ? (
                <div>
                  <label className="block text-sm font-medium text-[#173F35] mb-1.5">
                    Категория продукции
                  </label>
                  <select
                    className={selectClasses}
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as RecyclingCategory })
                    }
                  >
                    {Object.entries(PRODUCT_CATEGORIES).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-[#173F35] mb-1.5">
                    Тип сырья
                  </label>
                  <select
                    className={selectClasses}
                    value={form.rawType}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        rawType: e.target.value as 'rice_straw' | 'beet_pulp' | 'manure',
                      })
                    }
                  >
                    {Object.entries(RAW_MATERIAL_TYPES).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <Input
                label="Объём (кг)"
                type="number"
                placeholder="10"
                value={form.volume}
                onChange={(e) => setForm({ ...form, volume: e.target.value })}
                required
                min={0}
              />

              <div>
                <label className="block text-sm font-medium text-[#173F35] mb-1.5">
                  Комментарий (необязательно)
                </label>
                <textarea
                  className="w-full px-4 py-2.5 rounded-btn border border-[#DDE5D8] bg-white text-[#173F35] text-sm focus:border-sage focus:ring-2 focus:ring-sage/20 outline-none transition-all"
                  rows={3}
                  placeholder="Например: посуда после мероприятия, требуется самовывоз"
                  value={form.comment}
                  onChange={(e) => setForm({ ...form, comment: e.target.value })}
                />
              </div>

              <Button type="submit" fullWidth size="lg" disabled={submitting} className="min-h-[56px] !bg-[#4F6035] !text-white !border-[#43522D] text-base font-bold shadow-[0_12px_28px_rgba(54,69,34,.24)]">
                {submitting ? 'Отправляем...' : 'Отправить заявку'}
              </Button>
            </form>
          </Card>
        )}
      </section>

      {/* Мои заявки с циклом */}
      {user && myRequests.length > 0 && (
        <section>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#173F35] tracking-tight mb-5 md:mb-6">
            Мои заявки
          </h2>
          <div className="space-y-4">
            {myRequests.map((req) => {
              const isOpen = openRequestId === req.id;
              return (
                <Card key={req.id} className="!p-4 md:!p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-2">
                        <Badge variant="sage">
                          {req.sourceKind === 'raw'
                            ? 'Сырьё'
                            : 'Продукция'}
                        </Badge>
                        {req.sourceKind === 'product' && req.category && (
                          <Badge variant="olive">
                            {PRODUCT_CATEGORIES[req.category]}
                          </Badge>
                        )}
                        {req.sourceKind === 'raw' && req.rawType && (
                          <Badge variant="olive">
                            {RAW_MATERIAL_TYPES[req.rawType]}
                          </Badge>
                        )}
                        <Badge variant={RECYCLING_STATUS_COLORS[req.status]}>
                          {RECYCLING_STATUSES[req.status]}
                        </Badge>
                      </div>
                      <p className="font-semibold text-[#173F35] truncate">
                        {req.pointName}
                      </p>
                      <p className="text-xs text-[#65756F] mt-1">
                        {req.volume} кг · {formatDate(req.createdAt)}
                      </p>
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setOpenRequestId(isOpen ? null : req.id)
                      }
                    >
                      {isOpen ? 'Скрыть цикл' : 'Показать цикл'}
                    </Button>
                  </div>

                  {isOpen && (
                    <div className="mt-5">
                      <RecyclingCycle
                        status={req.status}
                        adminComment={req.adminComment}
                      />
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </section>
      )}
      </div>
    </div>
  );
};

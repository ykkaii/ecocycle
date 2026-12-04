import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Package,
  ArrowRight,
  Bell,
  Box,
  Truck,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import {
  getOrders,
  getMyOrders,
  getOrdersAwaitingSeller,
  getSellerNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  sellerStartPacking,
  sellerHandToDelivery,
  ORDER_STATUS_LABELS,
  getStatusIndex,
  STATUS_FLOW,
  type SellerNotification,
} from '../lib/orders';
import { formatPrice } from '../utils/format';
import type { Order } from '../types';
import { useAuth } from '../context/AuthContext';
import { canFulfillOrders, canSeeOrders } from '../lib/roles';

type Tab = 'all' | 'seller' | 'notifications';

export const OrdersPage = () => {
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('all');
  const [orders, setOrders] = useState<Order[]>([]);
  const [awaiting, setAwaiting] = useState<Order[]>([]);
  const [notifs, setNotifs] = useState<SellerNotification[]>([]);

  const reload = () => {
    if (!user) return;
    // Покупатель видит свои; продавец — ещё и ожидания сборки
    const mine = getMyOrders(user.id);
    const all = getOrders();
    // Свои покупки + заказы, где мы «продавец» по ожиданию (демо-кабинет)
    const awaitingList = getOrdersAwaitingSeller();
    const combined = [...mine];
    for (const o of all) {
      if (!combined.find((x) => x.id === o.id) && awaitingList.find((a) => a.id === o.id)) {
        combined.push(o);
      }
    }
    // Для вкладки «все» в кабинете — мои покупки
    setOrders(mine.length ? mine : combined);
    setAwaiting(awaitingList);
    setNotifs(getSellerNotifications());
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/login', { state: { from: '/orders' } });
      return;
    }
    reload();
    const onNotify = () => reload();
    window.addEventListener('ecocycle-seller-notify', onNotify);
    window.addEventListener('ecocycle-order-update', onNotify);
    window.addEventListener('storage', onNotify);
    return () => {
      window.removeEventListener('ecocycle-seller-notify', onNotify);
      window.removeEventListener('ecocycle-order-update', onNotify);
      window.removeEventListener('storage', onNotify);
    };
  }, [user, authLoading, navigate]);

  const unread = notifs.filter((n) => !n.read).length;

  const handlePack = (id: string) => {
    sellerStartPacking(id);
    reload();
  };

  const handleShip = (id: string) => {
    sellerHandToDelivery(id);
    reload();
  };

  return (
    <div className="min-h-screen bg-[#F6F7F1]">
      <div className="border-b border-[#DDE5D8] bg-[#EAF3D7]/70">
        <div className="mx-auto max-w-[1360px] px-5 py-12 lg:px-10">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#788B4A]">
            Закупки
          </p>
          <h1 className="text-4xl font-bold tracking-[-0.04em] text-[#173F35]">
            Заказы
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#52645D]">
            Покупки, кабинет продавца и уведомления о новых заказах.
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-[1360px] px-5 py-10 lg:px-10">

      <div className="flex flex-wrap gap-2 mb-8 border-b border-[#DDE5D8] pb-1">
        {(
          [
            { id: 'all' as Tab, label: 'Мои покупки' },
            ...(canFulfillOrders(profile?.role)
              ? [
                  {
                    id: 'seller' as Tab,
                    label: `Продажи${awaiting.length ? ` (${awaiting.length})` : ''}`,
                  },
                  {
                    id: 'notifications' as Tab,
                    label: `Уведомления${unread ? ` (${unread})` : ''}`,
                  },
                ]
              : []),
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-sm font-semibold rounded-t-btn transition-colors ${
              tab === t.id
                ? 'bg-white text-dark border border-[#DDE5D8] border-b-white -mb-px'
                : 'text-muted hover:text-dark'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* —— Все заказы —— */}
      {tab === 'all' && (
        <>
          {orders.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="space-y-4">
              {orders.map((o) => (
                <OrderCard key={o.id} order={o} />
              ))}
            </div>
          )}
        </>
      )}

      {/* —— Продавец —— */}
      {tab === 'seller' && (
        <>
          <div className="mb-6 p-4 bg-sage-light/50 border border-sage/20 rounded-[28px] text-sm text-text">
            Здесь заказы, которые ждут вашего действия: собрать товар и передать в
            доставку. После «Передать в доставку» через несколько секунд статус сам
            станет «В пути», затем «Доставлено покупателю» — ничего нажимать не нужно.
          </div>
          {awaiting.length === 0 ? (
            <p className="text-muted text-sm">
              Нет заказов, ожидающих сборки. Когда покупатель оплатит ваш товар,
              сюда придёт уведомление.
            </p>
          ) : (
            <div className="space-y-4">
              {awaiting.map((o) => (
                <div
                  key={o.id}
                  className="bg-white border-2 border-sage/30 rounded-[28px] p-5 md:p-6 shadow-soft"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
                    <div>
                      <p className="text-xs font-bold text-sage-dark uppercase mb-1">
                        Нужно действие продавца
                      </p>
                      <h2 className="font-bold text-dark text-lg">{o.itemTitle}</h2>
                      <p className="text-sm text-muted">
                        {o.quantity} {o.unitLabel} · покупатель: {o.buyerName}
                      </p>
                      <p className="text-sm text-sage-dark font-semibold mt-1">
                        Вам зачислено {formatPrice(o.sellerPayout)}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-dark bg-[#F6F7F1] px-3 py-1 rounded-pill">
                      {ORDER_STATUS_LABELS[o.status]}
                    </span>
                  </div>

                  {o.status === 'seller_notified' && (
                    <Button onClick={() => handlePack(o.id)}>
                      <Box className="w-4 h-4" />
                      Собрать заказ
                    </Button>
                  )}
                  {o.status === 'packing' && (
                    <Button onClick={() => handleShip(o.id)}>
                      <Truck className="w-4 h-4" />
                      Передать в доставку
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* —— Уведомления —— */}
      {tab === 'notifications' && (
        <>
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm text-muted">
              Уведомления приходят продавцу сразу после оплаты заказа.
            </p>
            {notifs.some((n) => !n.read) && (
              <button
                type="button"
                className="text-sm font-semibold text-sage hover:text-sage-dark"
                onClick={() => {
                  markAllNotificationsRead();
                  reload();
                }}
              >
                Прочитать все
              </button>
            )}
          </div>
          {notifs.length === 0 ? (
            <p className="text-muted text-sm">Пока нет уведомлений.</p>
          ) : (
            <div className="space-y-3">
              {notifs.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    markNotificationRead(n.id);
                    reload();
                    setTab('seller');
                  }}
                  className={`w-full text-left flex gap-3 p-4 rounded-[28px] border transition-colors ${
                    n.read
                      ? 'bg-white border-[#DDE5D8]'
                      : 'bg-sage-light/40 border-sage/30'
                  }`}
                >
                  <Bell
                    className={`w-5 h-5 shrink-0 mt-0.5 ${
                      n.read ? 'text-muted' : 'text-sage-dark'
                    }`}
                  />
                  <div>
                    <p className="font-semibold text-dark text-sm mb-0.5">
                      {n.title}
                      {!n.read && (
                        <span className="ml-2 text-xs text-sage font-bold">новое</span>
                      )}
                    </p>
                    <p className="text-sm text-text leading-relaxed">{n.message}</p>
                    <p className="text-xs text-muted mt-1">
                      {new Date(n.createdAt).toLocaleString('ru-RU')}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      )}
      </div>
    </div>
  );
};

function OrderCard({ order: o }: { order: Order }) {
  const idx = getStatusIndex(o.status);
  return (
    <div className="bg-white border border-[#DDE5D8] rounded-[28px] p-5 md:p-6 shadow-soft">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
        <div>
          <p className="text-xs text-muted mb-1">
            {new Date(o.createdAt).toLocaleString('ru-RU')} · {o.id.slice(0, 18)}…
          </p>
          <h2 className="font-bold text-dark text-lg">{o.itemTitle}</h2>
          <p className="text-sm text-muted">
            {o.quantity} {o.unitLabel} · продавец: {o.sellerName}
          </p>
        </div>
        <div className="text-right shrink-0">
          <p className="font-bold text-dark text-lg">{formatPrice(o.subtotal)}</p>
          <p className="text-xs text-sage-dark">
            продавцу {formatPrice(o.sellerPayout)}
          </p>
        </div>
      </div>
      <div className="flex gap-1 mb-2">
        {STATUS_FLOW.map((st, i) => (
          <div
            key={st}
            className={`h-1.5 flex-1 rounded-full ${i <= idx ? 'bg-sage' : 'bg-line'}`}
            title={ORDER_STATUS_LABELS[st]}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-sage-dark flex items-center gap-1.5">
          {o.status === 'delivered' && <CheckCircle2 className="w-4 h-4" />}
          {ORDER_STATUS_LABELS[o.status]}
        </p>
        <Link
          to={`/tracking/${o.id}`}
          className="text-sm font-semibold text-sage hover:text-sage-dark"
        >
          Отследить доставку →
        </Link>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-12">
      <Package className="w-12 h-12 text-muted mx-auto mb-4" />
      <h2 className="text-xl font-bold text-dark mb-2">Заказов пока нет</h2>
      <p className="text-text mb-6 max-w-md mx-auto">
        Оформите покупку в каталоге — заказ появится здесь, а доставку можно
        отследить в разделе «Доставка».
      </p>
      <Link to="/catalog/products">
        <Button>
          В каталог продукции
          <ArrowRight className="w-4 h-4" />
        </Button>
      </Link>
    </div>
  );
}

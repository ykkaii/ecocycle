import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Truck } from 'lucide-react';
import { Button } from '../components/ui/Button';
import {
  getOrderById,
  getMyOrders,
  getTrackingEvents,
  ORDER_STATUS_LABELS,
  getStatusIndex,
} from '../lib/orders';
import { formatPrice } from '../utils/format';
import { useAuth } from '../context/AuthContext';
import type { Order } from '../types';

export const TrackingPage = () => {
  const { orderId } = useParams();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [myOrders, setMyOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate('/login', { state: { from: '/tracking' } });
      return;
    }
    const mine = getMyOrders(user.id);
    setMyOrders(mine);

    if (orderId) {
      const o = getOrderById(orderId);
      if (o && o.buyerId === user.id) setOrder(o);
      else setOrder(null);
    } else if (mine.length === 1) {
      setOrder(mine[0]);
    } else {
      setOrder(null);
    }
  }, [user, loading, orderId, navigate]);

  useEffect(() => {
    if (!order || !user) return;
    const onUpd = () => {
      const fresh = getOrderById(order.id);
      if (fresh && fresh.buyerId === user.id) setOrder({ ...fresh });
      setMyOrders(getMyOrders(user.id));
    };
    window.addEventListener('ecocycle-order-update', onUpd);
    const t = window.setInterval(onUpd, 1500);
    return () => {
      window.removeEventListener('ecocycle-order-update', onUpd);
      clearInterval(t);
    };
  }, [order?.id, user]);

  if (loading || !user) {
    return (
      <div className="bg-[#F6F7F1] px-5 py-16 text-center text-sm text-[#65756F]">
        Загрузка…
      </div>
    );
  }

  const events = order ? getTrackingEvents(order) : [];
  const idx = order ? getStatusIndex(order.status) : -1;

  if (!orderId && !order && myOrders.length !== 1) {
    return (
      <div className="ecocycle-delivery min-h-screen bg-[#F6F7F1]">
        <div className="mx-auto max-w-[1100px] px-5 pt-7 lg:px-10 lg:pt-8">
          <div className="glass-panel rounded-[30px] border border-white/90 px-5 py-6 shadow-[0_18px_48px_rgba(42,57,34,.06)] sm:px-7 sm:py-7">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#788B4A]">Логистика</p>
            <h1 className="max-w-3xl text-balance text-4xl font-bold leading-[1.05] tracking-[-0.045em] text-[#173F35] md:text-[2.6rem]">Мои доставки</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#52645D] md:text-[15px]">Выберите заказ, чтобы увидеть статус и историю перемещений.</p>
          </div>
        </div>
        <div className="mx-auto max-w-[1100px] px-5 py-10 lg:px-10">
          {myOrders.length === 0 ? (
            <div className="rounded-[28px] border border-[#DDE5D8] bg-white p-8 text-center shadow-[0_15px_45px_rgba(23,63,53,.06)]">
              <Truck className="mx-auto mb-3 h-10 w-10 text-[#65756F]" />
              <p className="mb-1 font-semibold text-[#173F35]">Пока нет заказов</p>
              <p className="mb-5 text-sm text-[#65756F]">
                После покупки здесь появится отслеживание вашей доставки.
              </p>
              <Link to="/catalog/products">
                <Button>Перейти в каталог</Button>
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {myOrders.map((o) => (
                <li key={o.id}>
                  <Link
                    to={`/tracking/${o.id}`}
                    className="block rounded-[28px] border border-[#DDE5D8] bg-white p-5 shadow-[0_10px_30px_rgba(23,63,53,.04)] transition-colors hover:border-[#788B4A]/40"
                  >
                    <div className="flex justify-between gap-3">
                      <div>
                        <p className="font-semibold text-[#173F35]">{o.itemTitle}</p>
                        <p className="mt-0.5 text-sm text-[#65756F]">
                          {o.quantity} {o.unitLabel} · {ORDER_STATUS_LABELS[o.status]}
                        </p>
                        {o.trackingNumber && (
                          <p className="mt-1 text-xs text-[#65756F]">
                            Трек {o.trackingNumber}
                          </p>
                        )}
                      </div>
                      <p className="shrink-0 font-bold text-[#173F35]">
                        {formatPrice(o.subtotal)}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }

  if (orderId && !order) {
    return (
      <div className="bg-[#F6F7F1] px-5 py-16 text-center">
        <p className="mb-4 text-[#65756F]">
          Заказ не найден или принадлежит другому пользователю.
        </p>
        <Link to="/tracking">
          <Button variant="outline">К моим доставкам</Button>
        </Link>
      </div>
    );
  }

  if (!order) return null;

  return (
    <div className="ecocycle-delivery min-h-screen bg-[#F6F7F1]">
      <div className="mx-auto max-w-[1100px] px-5 pt-7 lg:px-10 lg:pt-8">
        <div className="glass-panel mb-7 rounded-[30px] border border-white/90 px-5 py-6 shadow-[0_18px_48px_rgba(42,57,34,.06)] sm:px-7 sm:py-7">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#788B4A]">Логистика · заказ {order.id.slice(0, 8)}</p>
          <h1 className="text-balance text-3xl font-bold leading-[1.05] tracking-[-0.045em] text-[#173F35] sm:text-4xl">Отслеживание доставки</h1>
          <p className="mt-3 text-sm text-[#52645D]">{order.itemTitle} · {order.quantity} {order.unitLabel} · {formatPrice(order.subtotal)}</p>
        </div>
        <Link
          to="/tracking"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#52645D] hover:text-[#788B4A]"
        >
          <ArrowLeft size={17} /> К моим доставкам
        </Link>

        <div className="overflow-hidden rounded-[32px] border border-[#DDE5D8] bg-white shadow-[0_20px_60px_rgba(23,63,53,.07)]">
          <div className="flex flex-col justify-between gap-5 bg-[linear-gradient(135deg,#EEF3E4_0%,#DCE8C7_100%)] p-7 text-[#2F3B24] md:flex-row md:items-center md:p-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A9C66A]">
                Заказ {order.id.slice(0, 8)}
              </p>
              <h1 className="mt-3 text-3xl font-bold tracking-[-0.04em]">
                {order.itemTitle}
              </h1>
              <p className="mt-2 text-sm text-[#526149]">
                {order.quantity} {order.unitLabel} · {formatPrice(order.subtotal)}
              </p>
            </div>
            <div className="rounded-2xl border border-white/90 bg-white/75 px-5 py-4 shadow-sm">
              <p className="text-xs text-[#65756F]">Статус</p>
              <p className="mt-1 text-lg font-bold">
                {ORDER_STATUS_LABELS[order.status]}
              </p>
            </div>
          </div>

          <div className="grid gap-10 p-7 md:grid-cols-[1fr_.8fr] md:p-10">
            <div>
              <p className="mb-7 text-sm font-bold text-[#173F35]">
                Прогресс отгрузки
              </p>
              <ol className="space-y-0">
                {events.map((ev, i) => {
                  const done = i <= idx;
                  return (
                    <li key={i} className="relative flex min-h-20 gap-4">
                      <div className="flex flex-col items-center">
                        <span
                          className={`z-10 grid size-8 place-items-center rounded-full ${
                            done
                              ? 'bg-[#788B4A] text-white'
                              : 'border border-[#C9D3C5] bg-white text-[#9AA59F]'
                          }`}
                        >
                          {done ? '✓' : ''}
                        </span>
                        {i < events.length - 1 && (
                          <span
                            className={`h-full w-px ${done ? 'bg-[#A9C66A]' : 'bg-[#DDE5D8]'}`}
                          />
                        )}
                      </div>
                      <div>
                        <p
                          className={`font-bold ${done ? 'text-[#173F35]' : 'text-[#8A958B]'}`}
                        >
                          {ev.title}
                        </p>
                        <p className="mt-1 text-xs text-[#89958F]">{ev.description}</p>
                        <p className="mt-1 flex flex-wrap items-center gap-1 text-xs text-[#89958F]">
                          {ev.place && (
                            <>
                              <MapPin className="h-3 w-3" />
                              {ev.place}
                              <span className="mx-1">·</span>
                            </>
                          )}
                          {ev.at ? new Date(ev.at).toLocaleString('ru-RU') : 'Ожидается'}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="rounded-[24px] bg-[#F1F4EB] p-6">
              <div className="grid h-40 place-items-center rounded-2xl bg-[#DCE8D5]">
                <Truck size={42} className="text-[#173F35]" />
              </div>
              {order.trackingNumber && (
                <div className="mt-5">
                  <p className="text-xs text-[#78847F]">Трек-номер</p>
                  <p className="mt-1 text-sm font-bold text-[#173F35]">
                    {order.trackingNumber}
                  </p>
                </div>
              )}
              <div className="mt-5 border-t border-[#D7DFD2] pt-5">
                <Link to="/orders">
                  <Button variant="outline" className="w-full">
                    К списку заказов
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

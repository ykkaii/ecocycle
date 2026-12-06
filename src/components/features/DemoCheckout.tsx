import { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  CreditCard,
  Package,
  Wallet,
  Bell,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../ui/Button';
import { formatPrice } from '../../utils/format';
import {
  createOrder,
  advanceOrder,
  getStatusIndex,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_HINTS,
  STATUS_FLOW,
  notifySeller,
} from '../../lib/orders';
import { getCommissionRate } from '../../lib/subscriptions';
import type { Order, OrderStatus } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface Props {
  itemId: string;
  title: string;
  itemKind: 'raw' | 'product';
  sellerName: string;
  sellerId?: string;
  unitPrice: number;
  unitLabel: string;
  stockBefore?: number;
  onClose: () => void;
}

export const DemoCheckout = ({
  itemId,
  title,
  itemKind,
  sellerName,
  sellerId,
  unitPrice,
  unitLabel,
  stockBefore,
  onClose,
}: Props) => {
  const { user, profile } = useAuth();
  const maxQty =
    stockBefore != null && stockBefore > 0 ? Math.max(1, Math.floor(stockBefore)) : 9999;
  const [qty, setQty] = useState(1);
  const [step, setStep] = useState<'form' | 'flow'>('form');
  const [order, setOrder] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);
  const [notifFlash, setNotifFlash] = useState(false);

  const rate = getCommissionRate(sellerId);
  const ratePct = (rate * 100).toFixed(1);
  const subtotal = unitPrice * qty;
  const commission = Math.round(subtotal * rate);
  const sellerPayout = subtotal - commission;

  const handlePay = () => {
    if (stockBefore != null && qty > stockBefore) {
      alert(`Доступно только ${stockBefore} ${unitLabel}`);
      return;
    }
    const created = createOrder({
      itemId,
      itemTitle: title,
      itemKind,
      sellerName,
      sellerId,
      quantity: qty,
      unitLabel,
      unitPrice,
      stockBefore: stockBefore ?? undefined,
      commissionRate: rate,
      buyerId: user?.id,
      buyerName: profile?.name || user?.email || 'Покупатель',
    });
    setOrder(created);
    setStep('flow');
  };

  /**
   * Авто для покупателя: created → paid → seller_notified.
   * Дальше ждём продавца (кнопки только в /orders → Продавец).
   * После shipped (когда продавец передал): in_transit → delivered.
   */
  useEffect(() => {
    if (step !== 'flow' || !order) return;

    const autoFromBuyerSide: OrderStatus[] = ['created', 'paid'];
    const autoAfterShip: OrderStatus[] = ['shipped', 'in_transit'];

    if (order.status === 'delivered') return;

    if (autoFromBuyerSide.includes(order.status)) {
      setBusy(true);
      const timer = setTimeout(() => {
        const next = advanceOrder(order.id);
        if (next) {
          setOrder({ ...next });
          if (next.status === 'seller_notified') {
            notifySeller(next);
            setNotifFlash(true);
            setTimeout(() => setNotifFlash(false), 5000);
          }
        }
        setBusy(false);
      }, 1400);
      return () => clearTimeout(timer);
    }

    if (autoAfterShip.includes(order.status)) {
      setBusy(true);
      const timer = setTimeout(() => {
        const next = advanceOrder(order.id);
        if (next) setOrder({ ...next });
        setBusy(false);
      }, 1400);
      return () => clearTimeout(timer);
    }
  }, [step, order?.status, order?.id]);

  // Подписка на изменения заказа (когда продавец нажимает кнопки в другой вкладке / на странице заказов)
  useEffect(() => {
    if (step !== 'flow' || !order) return;
    const tick = () => {
      try {
        const raw = localStorage.getItem('ecocycle_demo_orders');
        if (!raw) return;
        const list = JSON.parse(raw) as Order[];
        const fresh = list.find((o) => o.id === order.id);
        if (fresh && fresh.status !== order.status) setOrder({ ...fresh });
      } catch {
        /* ignore */
      }
    };
    const id = window.setInterval(tick, 800);
    window.addEventListener('storage', tick);
    return () => {
      clearInterval(id);
      window.removeEventListener('storage', tick);
    };
  }, [step, order?.id, order?.status]);

  const currentIdx = order ? getStatusIndex(order.status) : -1;
  const waitingSeller =
    order &&
    (order.status === 'seller_notified' || order.status === 'packing');

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-dark/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full sm:max-w-lg bg-white rounded-t-card sm:rounded-card shadow-elevated max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-line sticky top-0 bg-white z-10">
          <h2 className="text-lg font-bold text-dark tracking-tight">
            {step === 'form' ? 'Оформление заказа' : 'Этапы сделки'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-btn text-muted hover:bg-cream hover:text-dark"
            aria-label="Закрыть"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          {step === 'form' && (
            <>
              <p className="text-sm text-muted mb-1">Товар</p>
              <p className="font-semibold text-dark mb-1 line-clamp-2">{title}</p>
              <p className="text-sm text-muted mb-1">Продавец: {sellerName}</p>
              {stockBefore != null && (
                <p className="text-sm text-sage-dark font-medium mb-5">
                  В наличии: {stockBefore} {unitLabel}
                </p>
              )}
              {stockBefore == null && <div className="mb-5" />}

              <label className="block text-sm font-medium text-dark mb-2">
                Количество ({unitLabel})
              </label>
              <div className="flex items-center gap-3 mb-6">
                <button
                  type="button"
                  className="w-10 h-10 rounded-btn border border-line font-bold text-dark hover:bg-cream"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  −
                </button>
                <input
                  type="number"
                  min={1}
                  max={maxQty}
                  value={qty}
                  onChange={(e) =>
                    setQty(Math.min(maxQty, Math.max(1, Number(e.target.value) || 1)))
                  }
                  className="w-20 text-center border border-line rounded-btn py-2 font-semibold text-dark"
                />
                <button
                  type="button"
                  className="w-10 h-10 rounded-btn border border-line font-bold text-dark hover:bg-cream"
                  onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                >
                  +
                </button>
              </div>

              <div className="space-y-2 text-sm border-t border-line pt-4 mb-6">
                <div className="flex justify-between text-text">
                  <span>Сумма заказа</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted text-xs">
                  <span>Комиссия платформы {ratePct}%</span>
                  <span>− {formatPrice(commission)}</span>
                </div>
                <div className="flex justify-between text-sage-dark font-semibold text-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <Wallet className="w-3.5 h-3.5" />
                    Продавцу на счёт
                  </span>
                  <span>{formatPrice(sellerPayout)}</span>
                </div>
                <div className="flex justify-between text-dark font-bold text-base pt-2 border-t border-line">
                  <span>К оплате</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
              </div>

              <Button fullWidth size="lg" onClick={handlePay} disabled={stockBefore === 0}>
                <CreditCard className="w-4 h-4" />
                {stockBefore === 0 ? 'Нет в наличии' : 'Оплатить'}
              </Button>
            </>
          )}

          {step === 'flow' && order && (
            <>
              {notifFlash && (
                <div className="checkout-success-banner mb-4 flex items-start gap-3 rounded-2xl p-4">
                  <Bell className="w-5 h-5 shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="mb-1 text-base font-extrabold">Продавцу отправлено уведомление</p>
                    <p className="leading-relaxed">
                      «{sellerName}» получил заказ и {formatPrice(order.sellerPayout)} на
                      счёт. Сборка — только в кабинете продавца.
                    </p>
                  </div>
                </div>
              )}

              <div className="mb-6 p-4 bg-cream rounded-btn border border-line">
                <p className="text-sm text-muted mb-1">Заказ {order.id.slice(0, 16)}…</p>
                <p className="font-semibold text-dark line-clamp-2 mb-2">{order.itemTitle}</p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-muted">Оплачено</span>
                    <p className="font-bold text-dark">{formatPrice(order.subtotal)}</p>
                  </div>
                  <div>
                    <span className="text-muted">Продавцу</span>
                    <p className="font-bold text-sage-dark">
                      {formatPrice(order.sellerPayout)}
                    </p>
                  </div>
                </div>
                {stockBefore != null && (
                  <p className="text-xs text-muted mt-2">
                    Остаток на складе после покупки:{' '}
                    <strong className="text-dark">
                      {Math.max(0, stockBefore - order.quantity)} {unitLabel}
                    </strong>
                  </p>
                )}
              </div>

              <ol className="space-y-0 mb-5">
                {STATUS_FLOW.map((st, i) => {
                  const done = i <= currentIdx;
                  const active = i === currentIdx;
                  return (
                    <li key={st} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 ${
                            done
                              ? 'bg-sage border-sage text-white'
                              : 'bg-white border-line text-muted'
                          } ${active && busy ? 'animate-pulse' : ''}`}
                        >
                          {done ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <span className="text-xs font-bold">{i + 1}</span>
                          )}
                        </div>
                        {i < STATUS_FLOW.length - 1 && (
                          <div
                            className={`w-0.5 flex-1 min-h-[24px] ${
                              i < currentIdx ? 'bg-sage' : 'bg-line'
                            }`}
                          />
                        )}
                      </div>
                      <div className="pb-4">
                        <p
                          className={`font-semibold text-sm ${
                            done ? 'text-dark' : 'text-muted'
                          }`}
                        >
                          {ORDER_STATUS_LABELS[st as OrderStatus]}
                        </p>
                        <p className="text-xs text-muted mt-0.5 leading-relaxed">
                          {ORDER_STATUS_HINTS[st as OrderStatus]}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>

              {waitingSeller && (
                <div className="mb-5 p-4 border border-line bg-cream rounded-card text-sm text-text leading-relaxed">
                  <p className="font-semibold text-dark mb-1">Ожидание продавца</p>
                  <p>
                    Собрать заказ и передать в доставку может только продавец
                    («{sellerName}»). Откройте раздел{' '}
                    <Link to="/orders" className="text-sage font-semibold underline" onClick={onClose}>
                      Заказы → Продавец
                    </Link>{' '}
                    под аккаунтом продавца.
                  </p>
                </div>
              )}

              {order.status === 'delivered' ? (
                <div className="text-center space-y-3">
                  <div className="inline-flex items-center gap-2 text-sage-dark text-sm font-semibold">
                    <Package className="w-4 h-4" />
                    Сделка завершена
                  </div>
                  <p className="text-sm text-text">
                    Покупатель получил товар. Продавцу зачислено{' '}
                    <strong>{formatPrice(order.sellerPayout)}</strong>.
                  </p>
                  <Button fullWidth onClick={onClose}>
                    Закрыть
                  </Button>
                </div>
              ) : (
                !waitingSeller && (
                  <p className="text-center text-sm text-muted">
                    {busy ? 'Следующий этап…' : 'Ожидание…'}
                  </p>
                )
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

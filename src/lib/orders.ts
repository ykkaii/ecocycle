import type { Order, OrderStatus, TrackingEvent } from '../types';
import { decreaseStock } from './inventory';

const STORAGE_KEY = 'ecocycle_demo_orders';
const NOTIF_KEY = 'ecocycle_seller_notifications';

/** Полный путь сделки */
export const STATUS_FLOW: OrderStatus[] = [
  'created',
  'paid',
  'seller_notified',
  'packing',
  'shipped',
  'in_transit',
  'delivered',
];

/** После этих статусов нужно действие продавца, а не авто-переход */
export const SELLER_ACTION_STATUSES: OrderStatus[] = ['seller_notified', 'packing'];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  created: 'Заказ создан',
  paid: 'Оплачено покупателем',
  seller_notified: 'Уведомление продавцу',
  packing: 'Продавец собирает заказ',
  shipped: 'Передано в доставку',
  in_transit: 'В пути',
  delivered: 'Доставлено покупателю',
};

export const ORDER_STATUS_HINTS: Record<OrderStatus, string> = {
  created: 'Заказ оформлен, ожидается оплата.',
  paid: 'Деньги списаны (демо). Комиссия платформы удержана.',
  seller_notified:
    'Продавцу пришло уведомление о заказе. На счёт зачислена сумма за вычетом комиссии 5%.',
  packing: 'Продавец собирает и упаковывает товар для отправки.',
  shipped: 'Продавец передал заказ курьеру / в службу доставки.',
  in_transit: 'Груз едет к покупателю.',
  delivered: 'Покупатель получил товар. Сделка завершена.',
};

export interface SellerNotification {
  id: string;
  orderId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

function readOrders(): Order[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Order[];
  } catch {
    return [];
  }
}

function writeOrders(orders: Order[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

function readNotifications(): SellerNotification[] {
  try {
    const raw = localStorage.getItem(NOTIF_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as SellerNotification[];
  } catch {
    return [];
  }
}

function writeNotifications(list: SellerNotification[]) {
  localStorage.setItem(NOTIF_KEY, JSON.stringify(list));
}

export function getOrders(): Order[] {
  return readOrders().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Заказы текущего покупателя */
export function getMyOrders(userId: string): Order[] {
  return getOrders().filter((o) => o.buyerId === userId);
}

export function getOrderById(id: string): Order | null {
  return readOrders().find((o) => o.id === id) ?? null;
}

/** Заказы, где текущий пользователь «как продавец» должен что-то сделать */
export function getOrdersAwaitingSeller(): Order[] {
  return getOrders().filter((o) => SELLER_ACTION_STATUSES.includes(o.status));
}

export function createOrder(input: {
  itemId: string;
  itemTitle: string;
  itemKind: 'raw' | 'product';
  sellerName: string;
  sellerId?: string;
  quantity: number;
  unitLabel: string;
  unitPrice: number;
  buyerName?: string;
  buyerId?: string;
  stockBefore?: number;
  commissionRate?: number;
}): Order {
  const rate = input.commissionRate ?? 0.05;
  const subtotal = input.unitPrice * input.quantity;
  const commission = Math.round(subtotal * rate);
  const sellerPayout = subtotal - commission;
  const now = new Date().toISOString();

  const order: Order = {
    id: `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    itemId: input.itemId,
    itemTitle: input.itemTitle,
    itemKind: input.itemKind,
    sellerName: input.sellerName,
    sellerId: input.sellerId,
    quantity: input.quantity,
    unitLabel: input.unitLabel,
    unitPrice: input.unitPrice,
    subtotal,
    commission,
    sellerPayout,
    status: 'created',
    createdAt: now,
    updatedAt: now,
    buyerName: input.buyerName ?? 'Покупатель',
    buyerId: input.buyerId,
    trackingNumber: undefined,
  };

  const all = readOrders();
  all.unshift(order);
  writeOrders(all);

  // Уменьшаем остаток на складе сразу при оформлении (после оплаты применим ещё раз при paid — только один раз здесь)
  if (input.stockBefore != null && input.stockBefore >= 0) {
    decreaseStock(input.itemId, input.stockBefore, input.quantity);
  }

  return order;
}

export function updateOrderStatus(id: string, status: OrderStatus): Order | null {
  const all = readOrders();
  const idx = all.findIndex((o) => o.id === id);
  if (idx < 0) return null;
  all[idx] = { ...all[idx], status, updatedAt: new Date().toISOString() };
  writeOrders(all);
  window.dispatchEvent(new CustomEvent('ecocycle-order-update', { detail: { orderId: id, status } }));
  return all[idx];
}

export function advanceOrder(id: string): Order | null {
  const order = getOrderById(id);
  if (!order) return null;
  const i = STATUS_FLOW.indexOf(order.status);
  if (i < 0 || i >= STATUS_FLOW.length - 1) return order;
  return updateOrderStatus(id, STATUS_FLOW[i + 1]);
}

export function getStatusIndex(status: OrderStatus): number {
  return STATUS_FLOW.indexOf(status);
}

/** Создать уведомление продавцу после оплаты */
export function notifySeller(order: Order): SellerNotification {
  const notif: SellerNotification = {
    id: `n_${Date.now()}`,
    orderId: order.id,
    title: 'Новый заказ',
    message: `${order.buyerName} оплатил «${order.itemTitle}» (${order.quantity} ${order.unitLabel}). Вам зачислено ${order.sellerPayout.toLocaleString('ru-RU')} ₽. Соберите товар и передайте в доставку.`,
    read: false,
    createdAt: new Date().toISOString(),
  };
  const list = readNotifications();
  list.unshift(notif);
  writeNotifications(list);
  // событие для UI в этой же вкладке
  window.dispatchEvent(new CustomEvent('ecocycle-seller-notify', { detail: notif }));
  return notif;
}

export function getSellerNotifications(): SellerNotification[] {
  return readNotifications();
}

export function markNotificationRead(id: string) {
  const list = readNotifications().map((n) =>
    n.id === id ? { ...n, read: true } : n
  );
  writeNotifications(list);
}

export function markAllNotificationsRead() {
  writeNotifications(readNotifications().map((n) => ({ ...n, read: true })));
}

export function getUnreadNotificationCount(): number {
  return readNotifications().filter((n) => !n.read).length;
}

/** Продавец: начал сборку */
export function sellerStartPacking(orderId: string): Order | null {
  const o = getOrderById(orderId);
  if (!o || (o.status !== 'seller_notified' && o.status !== 'paid')) return o;
  return updateOrderStatus(orderId, 'packing');
}

/** Продавец: передал в доставку */
export function sellerHandToDelivery(orderId: string): Order | null {
  const o = getOrderById(orderId);
  if (!o || (o.status !== 'packing' && o.status !== 'seller_notified')) return o;
  let shipped = updateOrderStatus(orderId, 'shipped');
  if (shipped && !shipped.trackingNumber) {
    const tn = 'EC' + Date.now().toString().slice(-10);
    const all = readOrders();
    const idx = all.findIndex((o) => o.id === orderId);
    if (idx >= 0) {
      all[idx] = { ...all[idx], trackingNumber: tn };
      writeOrders(all);
      shipped = all[idx];
    }
  }
  scheduleDeliveryProgress(orderId);
  return shipped;
}

/** После передачи в доставку автоматически: в пути → доставлено */
export function scheduleDeliveryProgress(orderId: string) {
  window.setTimeout(() => {
    const cur = getOrderById(orderId);
    if (cur?.status === 'shipped') {
      updateOrderStatus(orderId, 'in_transit');
      window.dispatchEvent(new CustomEvent('ecocycle-order-update', { detail: { orderId } }));
    }
  }, 2000);
  window.setTimeout(() => {
    const cur = getOrderById(orderId);
    if (cur?.status === 'in_transit' || cur?.status === 'shipped') {
      updateOrderStatus(orderId, 'delivered');
      window.dispatchEvent(new CustomEvent('ecocycle-order-update', { detail: { orderId } }));
    }
  }, 4500);
}


export function getTrackingEvents(order: Order): TrackingEvent[] {
  const events: TrackingEvent[] = [
    {
      at: order.createdAt,
      title: 'Заказ оформлен',
      description: 'Покупатель создал заказ на платформе ЭкоЦикл.',
      place: 'Онлайн',
    },
  ];

  const idx = STATUS_FLOW.indexOf(order.status);

  if (idx >= 1) {
    events.push({
      at: order.updatedAt,
      title: 'Оплата получена',
      description: 'Средства зарезервированы, комиссия удержана.',
      place: 'Платёжный шлюз (демо)',
    });
  }
  if (idx >= 2) {
    events.push({
      at: order.updatedAt,
      title: 'Продавец уведомлён',
      description: `«${order.sellerName}» получил уведомление и зачисление.`,
      place: 'Кабинет продавца',
    });
  }
  if (idx >= 3) {
    events.push({
      at: order.updatedAt,
      title: 'Сборка заказа',
      description: 'Продавец собирает и упаковывает товар.',
      place: 'Склад продавца',
    });
  }
  if (idx >= 4) {
    events.push({
      at: order.updatedAt,
      title: 'Передано в доставку',
      description: order.trackingNumber
        ? `Трек-номер: ${order.trackingNumber}`
        : 'Заказ передан службе доставки.',
      place: 'Сортировочный центр',
    });
  }
  if (idx >= 5) {
    events.push({
      at: order.updatedAt,
      title: 'В пути',
      description: 'Груз следует в ваш регион.',
      place: 'Магистральная перевозка',
    });
  }
  if (idx >= 6) {
    events.push({
      at: order.updatedAt,
      title: 'Доставлено',
      description: 'Получатель принял заказ. Сделка завершена.',
      place: 'Адрес покупателя',
    });
  }

  return events;
}

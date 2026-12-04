import type { UserRole } from '../types';

/**
 * Одна роль на аккаунт — так проще права и интерфейс.
 *
 * supplier      — продаёт сырьё
 * manufacturer  — покупает сырьё, продаёт продукцию
 * buyer         — покупает сырьё и продукцию
 * recycler      — ведёт пункты и заявки на переработку
 * admin         — полный доступ
 *
 * Логистика не отдельная роль: доставку ведёт продавец в рамках сделки.
 */

export const ROLE_LABELS: Record<UserRole, string> = {
  supplier: 'Поставщик сырья',
  manufacturer: 'Производитель',
  buyer: 'Покупатель',
  recycler: 'Оператор переработки',
  admin: 'Администратор',
  // legacy — если в БД осталось
  logistics: 'Логистика (устарело)',
};

export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  supplier:
    'Размещает объявления о сырье (солома, жом, коровяк), получает заказы и передаёт в доставку.',
  manufacturer:
    'Покупает сырьё, размещает биоразлагаемую продукцию, обрабатывает заказы покупателей.',
  buyer: 'Покупает сырьё и готовую продукцию, отслеживает свои доставки.',
  recycler:
    'Работает с пунктами приёма и заявками на переработку. Покупки и продажа — не основная роль.',
  admin: 'Модерация, все разделы платформы.',
  logistics: 'Используйте роль производителя или поставщика для отгрузки заказов.',
};

/** Роли, доступные при регистрации */
export const REGISTER_ROLES: UserRole[] = [
  'supplier',
  'manufacturer',
  'buyer',
  'recycler',
];

export function canSellRaw(role?: UserRole | null): boolean {
  return role === 'supplier' || role === 'manufacturer' || role === 'admin';
}

export function canSellProducts(role?: UserRole | null): boolean {
  return role === 'manufacturer' || role === 'admin';
}

/** Покупать товары/сырьё */
export function canBuy(role?: UserRole | null): boolean {
  return (
    role === 'buyer' ||
    role === 'manufacturer' ||
    role === 'supplier' ||
    role === 'admin'
  );
}

/** Оператор переработки */
export function canManageRecycling(role?: UserRole | null): boolean {
  return role === 'recycler' || role === 'admin';
}

/** Оставлять заявку на переработку */
export function canRequestRecycling(role?: UserRole | null): boolean {
  return !!role; // любой авторизованный
}

/** Кабинет продавца: сборка и отгрузка */
export function canFulfillOrders(role?: UserRole | null): boolean {
  return role === 'supplier' || role === 'manufacturer' || role === 'admin';
}

/** Видеть заказы/доставку в кабинете */
export function canSeeOrders(role?: UserRole | null): boolean {
  return (
    role === 'buyer' ||
    role === 'manufacturer' ||
    role === 'supplier' ||
    role === 'admin'
  );
}

export function normalizeRole(role?: string | null): UserRole {
  if (role === 'logistics') return 'supplier'; // миграция устаревшей роли
  if (
    role === 'supplier' ||
    role === 'manufacturer' ||
    role === 'buyer' ||
    role === 'recycler' ||
    role === 'admin'
  ) {
    return role;
  }
  return 'buyer';
}

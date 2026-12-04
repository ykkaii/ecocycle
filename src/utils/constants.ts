import type {
  RawMaterial,
  Product,
  RecyclingStatus,
} from '../types';

export const RAW_MATERIAL_TYPES: Record<RawMaterial['type'], string> = {
  rice_straw: 'Рисовая солома',
  beet_pulp: 'Свекловичный жом',
  manure: 'Коровяк',
};

export const PRODUCT_CATEGORIES: Record<Product['category'], string> = {
  tableware: 'Посуда',
  pots: 'Горшки',
  cassettes: 'Кассеты',
  trays: 'Лотки',
};

export const RECYCLING_STATUSES: Record<RecyclingStatus, string> = {
  pending: 'На рассмотрении',
  accepted: 'Принята',
  in_progress: 'В переработке',
  completed: 'Завершена',
  rejected: 'Отклонена',
};

export const RECYCLING_STATUS_COLORS: Record<
  RecyclingStatus,
  'sage' | 'lime' | 'olive' | 'dark' | 'pine' | 'muted'
> = {
  pending: 'lime',
  accepted: 'sage',
  in_progress: 'sage',
  completed: 'sage',
  rejected: 'olive',
};

// Цикл переработки — этапы, которые видит пользователь
export const RECYCLING_CYCLE: { key: RecyclingStatus; label: string; description: string }[] = [
  {
    key: 'pending',
    label: 'Заявка отправлена',
    description: 'Пункт приёма получил вашу заявку и рассматривает её.',
  },
  {
    key: 'accepted',
    label: 'Заявка принята',
    description: 'Пункт подтвердил заявку и готов принять продукцию.',
  },
  {
    key: 'in_progress',
    label: 'В переработке',
    description: 'Материал перерабатывается в компост или новое сырьё.',
  },
  {
    key: 'completed',
    label: 'Переработка завершена',
    description: 'Материал вернулся в цикл. Спасибо за вклад в экологию!',
  },
];

// Индекс этапа в цикле (для rejected возвращаем -1)
export const cycleIndex = (status: RecyclingStatus): number => {
  const idx = RECYCLING_CYCLE.findIndex((s) => s.key === status);
  return idx;
};

export const USER_ROLES = {
  supplier: 'Поставщик сырья',
  manufacturer: 'Производитель',
  buyer: 'Покупатель',
  recycler: 'Оператор переработки',
  logistics: 'Логистика',
  admin: 'Администратор',
} as const;

export const USER_ROLE_HINTS: Record<keyof typeof USER_ROLES, string> = {
  supplier: 'Продаёт сырьё и отгружает заказы',
  manufacturer: 'Покупает сырьё, продаёт продукцию, отгружает заказы',
  buyer: 'Покупает сырьё и продукцию, отслеживает доставку',
  recycler: 'Пункты приёма и заявки на переработку',
  logistics: 'Устаревшая роль',
  admin: 'Полный доступ к платформе',
};

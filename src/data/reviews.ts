import type { Review } from '../types';

/** Демо-отзывы по id товаров (сырьё и продукция) */
export const DEMO_REVIEWS: Review[] = [
  // products
  {
    id: 'r1',
    itemId: 'p1',
    authorName: 'Анна К.',
    rating: 5,
    comment: 'Кассеты держат форму, рассада прижилась отлично. Разложились в почве как обещали.',
    createdAt: '2026-09-12',
  },
  {
    id: 'r2',
    itemId: 'p1',
    authorName: 'Игорь М.',
    rating: 4,
    comment: 'Хорошее качество, чуть дороже пластика, но для эко-линии нормально.',
    createdAt: '2026-08-28',
  },
  {
    id: 'r3',
    itemId: 'p1',
    authorName: 'Питомник «Зелёный край»',
    rating: 5,
    comment: 'Берём партией второй сезон. Покупатели отмечают, что можно сажать вместе с растением.',
    createdAt: '2026-10-02',
  },
  {
    id: 'r4',
    itemId: 'p2',
    authorName: 'Мария С.',
    rating: 5,
    comment: 'Стаканы лёгкие, не текут. Удобно для сезонной рассады.',
    createdAt: '2026-09-01',
  },
  {
    id: 'r5',
    itemId: 'p2',
    authorName: 'Семён В.',
    rating: 4,
    comment: 'Всё ок, доставка была чуть дольше обещанного.',
    createdAt: '2026-07-15',
  },
  {
    id: 'r6',
    itemId: 'p3',
    authorName: 'Кафе «Лето»',
    rating: 5,
    comment: 'Контейнеры для выноса — гости довольны. Маркировка биоразлагаемости на виду.',
    createdAt: '2026-10-10',
  },
  {
    id: 'r7',
    itemId: 'p3',
    authorName: 'Ольга Р.',
    rating: 4,
    comment: 'Плотные, без запаха. Для горячего супа лучше не брать — мягче становятся.',
    createdAt: '2026-08-05',
  },
  {
    id: 'r8',
    itemId: 'p4',
    authorName: 'Дача «Юг»',
    rating: 5,
    comment: 'Горшки из жома — неожиданно прочные. Рекомендую питомникам.',
    createdAt: '2026-09-20',
  },
  {
    id: 'r9',
    itemId: 'p5',
    authorName: 'Ферма «Ягода»',
    rating: 4,
    comment: 'Лотки аккуратные, ягода не мнётся. Заказали повторно.',
    createdAt: '2026-10-01',
  },
  {
    id: 'r10',
    itemId: 'p6',
    authorName: 'Кейтеринг «Событие»',
    rating: 5,
    comment: 'Тарелки для фуршета — гости спрашивают, из чего сделаны. Плюс к имиджу.',
    createdAt: '2026-09-18',
  },
  // raw materials
  {
    id: 'r11',
    itemId: '1',
    authorName: 'ООО «БиоПласт»',
    rating: 5,
    comment: 'Солома сухая, без плесени. Стабильные поставки второй год.',
    createdAt: '2026-08-22',
  },
  {
    id: 'r12',
    itemId: '1',
    authorName: 'Цех переработки №3',
    rating: 4,
    comment: 'Влажность в норме. Логистика с их стороны была чёткой.',
    createdAt: '2026-07-30',
  },
  {
    id: 'r13',
    itemId: '2',
    authorName: 'Кормовой завод',
    rating: 5,
    comment: 'Жом свежий, как в описании. Удобно для комбикорма.',
    createdAt: '2026-09-05',
  },
  {
    id: 'r14',
    itemId: '3',
    authorName: 'КФХ Петров',
    rating: 4,
    comment: 'Перепревший, запах умеренный. Взяли на удобрение полей.',
    createdAt: '2026-08-11',
  },
];

export function getReviewsForItem(itemId: string): Review[] {
  return DEMO_REVIEWS.filter((r) => r.itemId === itemId).sort(
    (a, b) => b.createdAt.localeCompare(a.createdAt)
  );
}

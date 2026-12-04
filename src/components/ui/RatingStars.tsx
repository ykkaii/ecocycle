import { Star } from 'lucide-react';

interface Props {
  rating: number;
  reviewCount?: number;
  size?: 'sm' | 'md';
  showCount?: boolean;
}

/** Детерминированный рейтинг по id (для демо, пока нет таблицы отзывов) */
export function demoRatingFromId(id: string): { rating: number; reviewCount: number } {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  const rating = Math.round((3.6 + (hash % 15) / 10) * 10) / 10; // 3.6–5.0
  const reviewCount = 3 + (hash % 48);
  return { rating: Math.min(5, rating), reviewCount };
}

export const RatingStars = ({
  rating,
  reviewCount,
  size = 'sm',
  showCount = true,
}: Props) => {
  const starSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4.5 h-4.5';
  const full = Math.floor(rating);
  const hasHalf = rating - full >= 0.3;

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5" aria-label={`Оценка ${rating} из 5`}>
        {[1, 2, 3, 4, 5].map((n) => {
          const filled = n <= full || (n === full + 1 && hasHalf);
          return (
            <Star
              key={n}
              className={`${starSize} ${filled ? 'text-amber-400 fill-amber-400' : 'text-line'}`}
              strokeWidth={1.5}
            />
          );
        })}
      </div>
      <span className={`font-semibold text-dark ${size === 'sm' ? 'text-xs' : 'text-sm'}`}>
        {rating.toFixed(1)}
      </span>
      {showCount && reviewCount != null && (
        <span className={`text-muted ${size === 'sm' ? 'text-xs' : 'text-sm'}`}>
          ({reviewCount})
        </span>
      )}
    </div>
  );
};

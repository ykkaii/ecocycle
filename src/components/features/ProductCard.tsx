import { Link } from 'react-router-dom';
import { Recycle } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { RatingStars, demoRatingFromId } from '../ui/RatingStars';
import { getReviewsForItem } from '../../data/reviews';
import { formatPrice, formatMonths } from '../../utils/format';
import { PRODUCT_CATEGORIES } from '../../utils/constants';
import type { Product } from '../../types';
import { hasVerifiedBadge } from '../../lib/subscriptions';
import { BadgeCheck } from 'lucide-react';

interface Props {
  item: Product;
}

export const ProductCard = ({ item }: Props) => {
  const verified = hasVerifiedBadge(item.manufacturerId);
  const reviews = getReviewsForItem(item.id);
  const fromReviews =
    reviews.length > 0
      ? {
          rating: Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10,
          reviewCount: reviews.length,
        }
      : null;
  const { rating, reviewCount } =
    item.rating != null
      ? { rating: item.rating, reviewCount: item.reviewCount ?? 0 }
      : fromReviews ?? demoRatingFromId(item.id);

  return (
    <Link to={`/product/${item.id}`} className="block group ">
      <Card className="h-full flex flex-col !p-0 overflow-hidden !rounded-[28px] border border-[#DDE5D8] shadow-[0_15px_45px_rgba(23,63,53,.06)]">
        <div className="relative aspect-[4/3] overflow-hidden bg-cream">
          {item.imageUrl ? (
            <img
              src={item.imageUrl}
              alt={item.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted text-sm">
              Нет фото
            </div>
          )}
          <div className="absolute top-3 left-3">
            <Badge variant="sage">{PRODUCT_CATEGORIES[item.category]}</Badge>
          </div>
        </div>

        <div className="flex flex-col flex-1 p-5">
          <div className="mb-2">
            <RatingStars rating={rating} reviewCount={reviewCount} />
          </div>

          <h3 className="font-bold text-base text-dark tracking-tight mb-1.5 line-clamp-1">
            {item.title}
          </h3>

          <p className="text-sm text-text leading-relaxed line-clamp-2 mb-4">
            {item.description}
          </p>

          <div className="flex items-center gap-1.5 text-xs text-muted mb-5 mt-auto">
            <Recycle className="w-3.5 h-3.5 text-sage" strokeWidth={2} />
            <span>Разлагается за {formatMonths(item.biodegradableMonths)}</span>
          </div>

          <div className="pt-4 border-t border-line flex items-baseline justify-between gap-2">
            <div>
              <span className="text-lg font-bold text-dark tracking-tight">
                {item.unit
                  ? `${formatPrice(item.price)} / ${item.unit}`
                  : formatPrice(item.price)}
              </span>
            </div>
            <span className="text-xs text-muted truncate max-w-[45%] text-right inline-flex items-center gap-1 justify-end">
              {verified && <BadgeCheck className="w-3.5 h-3.5 text-olive shrink-0" />}
              {item.manufacturerName}
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
};

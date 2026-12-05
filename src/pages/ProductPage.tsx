import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Package, Calendar, ShoppingCart, Mail, Star } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { RatingStars, demoRatingFromId } from '../components/ui/RatingStars';
import { DemoCheckout } from '../components/features/DemoCheckout';
import { fetchRawMaterialById, fetchProductById } from '../lib/api';
import { getReviewsForItem } from '../data/reviews';
import { formatPricePer, formatVolume, formatMonths, formatPrice } from '../utils/format';
import type { RawMaterial, Product, Review } from '../types';
import { useAuth } from '../context/AuthContext';

import { supabase } from '../lib/supabase';
import { getMyOrders } from '../lib/orders';

const contactSeller = (email: string | null | undefined, subject: string) => {
  if (!email) {
    alert(
      'У продавца не указан email. Свяжитесь через другие каналы или попробуйте позже.'
    );
    return;
  }
  const mailSubject = encodeURIComponent(`Запрос по объявлению: ${subject}`);
  const mailBody = encodeURIComponent(
    `Здравствуйте!\n\nМеня заинтересовало ваше объявление "${subject}" на платформе ЭкоЦикл.\n\nС уважением`
  );
  window.location.href = `mailto:${email}?subject=${mailSubject}&body=${mailBody}`;
};

const FeedbackForm = ({itemId}:{itemId:string})=>{const {user,profile}=useAuth();const [body,setBody]=useState('');const [rating,setRating]=useState('5');const [kind,setKind]=useState('complaint');const [message,setMessage]=useState('');const [reviews,setReviews]=useState<any[]>([]);const load=async()=>{const {data}=await supabase.from('platform_feedback').select('id,rating,body,created_at').eq('item_id',itemId).eq('kind','review');setReviews(data??[]);};useEffect(()=>{void load();},[itemId]);const canReview=!!user&&profile?.role==='buyer'&&getMyOrders(user.id).some(o=>o.itemId===itemId&&o.status==='delivered');return <section className="mt-5 space-y-3">{reviews.map(r=><p key={r.id} className="border rounded-lg p-3">{r.rating}/5 · {r.body}</p>)}{user&&profile?.role!=='admin'&&<form className="space-y-2" onSubmit={async e=>{e.preventDefault();const {error}=await supabase.from('platform_feedback').insert({item_id:itemId,kind,rating:kind==='review'?Number(rating):null,body});setMessage(error?error.message:'Отправлено');if(!error){setBody('');void load();}}}><select className="border rounded p-2" value={kind} onChange={e=>setKind(e.target.value)}><option value="complaint">Жалоба</option>{canReview&&<option value="review">Отзыв</option>}</select>{kind==='review'&&<select value={rating} onChange={e=>setRating(e.target.value)}>{[1,2,3,4,5].map(n=><option key={n}>{n}</option>)}</select>}<textarea required className="block border rounded p-2 w-full" value={body} onChange={e=>setBody(e.target.value)} placeholder="Ваш текст"/><Button type="submit">Отправить</Button><p>{message}</p></form>}</section>;};

const ReviewsBlock = ({ itemId }: { itemId: string }) => {
  const reviews: Review[] = getReviewsForItem(itemId);
  const fallback = demoRatingFromId(itemId);

  if (reviews.length === 0) {
    return (
      <section className="mt-12 pt-10 border-t border-[#DDE5D8]">
        <h2 className="text-xl font-bold text-dark mb-2">Отзывы</h2>
        <p className="text-sm text-muted mb-3">
          Пока нет текстовых отзывов. Средняя оценка (демо): {fallback.rating} ·{' '}
          {fallback.reviewCount} оценок
        </p>
        <RatingStars rating={fallback.rating} reviewCount={fallback.reviewCount} size="md" />
      </section>
    );
  }

  const avg =
    Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10;

  return (
    <section className="mt-12 pt-10 border-t border-[#DDE5D8]">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="text-xl font-bold text-dark">Отзывы</h2>
        <RatingStars rating={avg} reviewCount={reviews.length} size="md" />
      </div>
      <div className="space-y-4">
        {reviews.map((r) => (
          <div
            key={r.id}
            className="bg-[#F6F7F1]/60 border border-[#DDE5D8] rounded-[28px] p-4 md:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="font-semibold text-dark text-sm">{r.authorName}</span>
              <span className="text-xs text-muted">
                {new Date(r.createdAt).toLocaleDateString('ru-RU')}
              </span>
            </div>
            <div className="flex items-center gap-0.5 mb-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={`w-3.5 h-3.5 ${
                    n <= r.rating ? 'text-amber-400 fill-amber-400' : 'text-line'
                  }`}
                  strokeWidth={1.5}
                />
              ))}
            </div>
            <p className="text-sm text-text leading-relaxed">{r.comment}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export const ProductPage = () => {
  const { profile } = useAuth();
  const { id } = useParams();
  const [rawItem, setRawItem] = useState<RawMaterial | null>(null);
  const [productItem, setProductItem] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      setLoading(true);
      setNotFound(false);
      try {
        const [raw, product] = await Promise.all([
          fetchRawMaterialById(id),
          fetchProductById(id),
        ]);
        setRawItem(raw);
        setProductItem(product);
        if (!raw && !product) setNotFound(true);
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1360px] px-5 lg:px-10 py-16 text-center text-muted">
        Загрузка...
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-[1360px] px-5 lg:px-10 py-24 text-center">
        <h1 className="text-2xl sm:text-3xl font-bold text-dark mb-4 tracking-tight">
          Товар не найден
        </h1>
        <Link to="/">
          <Button variant="outline">На главную</Button>
        </Link>
      </div>
    );
  }

  if (rawItem) {
    const { rating, reviewCount } =
      rawItem.rating != null
        ? { rating: rawItem.rating, reviewCount: rawItem.reviewCount ?? 0 }
        : demoRatingFromId(rawItem.id);

    return (
      <div className="mx-auto max-w-[1360px] px-5 lg:px-10 py-6 md:py-8">
        <Link
          to="/catalog/raw"
          className="inline-flex items-center text-sm text-muted hover:text-sage transition-colors mb-6 md:mb-8"
        >
          <ArrowLeft className="w-4 h-4 mr-2" strokeWidth={2} />
          Назад в каталог сырья
        </Link>

        <div className="grid md:grid-cols-2 gap-8 md:gap-12 lg:gap-16 items-start">
          <div className="bg-[#F6F7F1] rounded-[28px] overflow-hidden border border-[#DDE5D8]">
            <img
              src={rawItem.imageUrl || 'https://placehold.co/800x600/E8F0E3/7CA982?text=ЭкоЦикл'}
              alt={rawItem.title}
              className="w-full aspect-[4/3] object-cover"
            />
          </div>

          <div>
            <Badge variant="sage">Сырьё</Badge>
            <div className="mt-3 mb-3">
              <RatingStars rating={rating} reviewCount={reviewCount} size="md" />
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-dark tracking-tightest leading-tight mb-4">
              {rawItem.title}
            </h1>
            <p className="text-base sm:text-lg text-text leading-relaxed mb-6">
              {rawItem.description}
            </p>
            <div className="space-y-3 mb-6 pb-6 border-b border-[#DDE5D8]">
              <div className="flex items-center gap-2.5 text-sm text-text">
                <MapPin className="w-4 h-4 text-[#788B4A]" strokeWidth={2} />
                {rawItem.location}
              </div>
              <div className="flex items-center gap-2.5 text-sm text-text">
                <Package className="w-4 h-4 text-[#788B4A]" strokeWidth={2} />
                Объём: {formatVolume(rawItem.volume)}
              </div>
            </div>

            <Card hover={false} className="bg-[#F6F7F1] border-0">
              <div className="text-3xl sm:text-4xl font-bold text-dark tracking-tightest mb-2">
                {formatPricePer(rawItem.pricePerTon, 'т')}
              </div>
              <p className="text-sm text-muted mb-6">
                Продавец:{' '}
                <span className="text-text font-medium">{rawItem.sellerName}</span>
              </p>
              <div className="space-y-2">
                {(profile?.role === 'manufacturer') ? (
                  <Button fullWidth size="lg" onClick={() => setCheckoutOpen(true)}>
                    <ShoppingCart className="w-4 h-4" />
                    Купить
                  </Button>
                ) : (
                  <p className="text-sm text-muted text-center">
                    Покупка доступна ролям покупатель, производитель и поставщик
                  </p>
                )}
                <Button
                  fullWidth
                  variant="outline"
                  size="lg"
                  onClick={() => contactSeller(rawItem.sellerEmail, rawItem.title)}
                >
                  <Mail className="w-4 h-4" />
                  Написать продавцу
                </Button>
              </div>
              <p className="text-xs text-muted mt-3 text-center">
                После оплаты увидите зачисление продавцу и этапы доставки
              </p>
            </Card>
          </div>
        </div>

        <ReviewsBlock itemId={rawItem.id} /><FeedbackForm itemId={rawItem.id}/>

        {checkoutOpen && (
          <DemoCheckout
            itemId={rawItem.id}
            title={rawItem.title}
            itemKind="raw"
            sellerName={rawItem.sellerName ?? 'Продавец'}
            sellerId={rawItem.sellerId}
            unitPrice={rawItem.pricePerTon}
            unitLabel="т"
            stockBefore={rawItem.volume}
            onClose={() => {
              setCheckoutOpen(false);
              fetchRawMaterialById(rawItem.id).then((r) => r && setRawItem(r));
            }}
          />
        )}
      </div>
    );
  }

  if (!productItem) return null;

  const { rating, reviewCount } =
    productItem.rating != null
      ? { rating: productItem.rating, reviewCount: productItem.reviewCount ?? 0 }
      : demoRatingFromId(productItem.id);

  return (
    <div className="mx-auto max-w-[1360px] px-5 lg:px-10 py-6 md:py-8">
      <Link
        to="/catalog/products"
        className="inline-flex items-center text-sm text-muted hover:text-sage transition-colors mb-6 md:mb-8"
      >
        <ArrowLeft className="w-4 h-4 mr-2" strokeWidth={2} />
        Назад в каталог продукции
      </Link>

      <div className="grid md:grid-cols-2 gap-8 md:gap-12 lg:gap-16 items-start">
        <div className="bg-[#F6F7F1] rounded-[28px] overflow-hidden border border-[#DDE5D8]">
          <img
            src={productItem.imageUrl || 'https://placehold.co/800x600/E8F0E3/7CA982?text=ЭкоЦикл'}
            alt={productItem.title}
            className="w-full aspect-[4/3] object-cover"
          />
        </div>

        <div>
          <Badge variant="olive">Продукция</Badge>
          <div className="mt-3 mb-3">
            <RatingStars rating={rating} reviewCount={reviewCount} size="md" />
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-dark tracking-tightest leading-tight mb-4">
            {productItem.title}
          </h1>
          <p className="text-base sm:text-lg text-text leading-relaxed mb-6">
            {productItem.description}
          </p>
          <div className="space-y-3 mb-6 pb-6 border-b border-[#DDE5D8]">
            <div className="flex items-center gap-2.5 text-sm text-text">
              <Calendar className="w-4 h-4 text-[#788B4A]" strokeWidth={2} />
              Разлагается за {formatMonths(productItem.biodegradableMonths)}
            </div>
            {productItem.location && (
              <div className="flex items-center gap-2.5 text-sm text-text">
                <MapPin className="w-4 h-4 text-[#788B4A]" strokeWidth={2} />
                {productItem.location}
              </div>
            )}
          </div>

          <Card hover={false} className="bg-[#F6F7F1] border-0">
            <div className="text-3xl sm:text-4xl font-bold text-dark tracking-tightest mb-2">
              {formatPrice(productItem.price)}
              <span className="text-base text-muted font-medium ml-1">
                / {productItem.unit}
              </span>
            </div>
            <p className="text-sm text-muted mb-6">
              Производитель:{' '}
              <span className="text-text font-medium">
                {productItem.manufacturerName}
              </span>
            </p>
            <div className="space-y-2">
              {(profile?.role === 'buyer') ? (
                <Button fullWidth size="lg" onClick={() => setCheckoutOpen(true)}>
                  <ShoppingCart className="w-4 h-4" />
                  Купить
                </Button>
              ) : (
                <p className="text-sm text-muted text-center">
                  Покупка доступна ролям покупатель, производитель и поставщик
                </p>
              )}
              <Button
                fullWidth
                variant="outline"
                size="lg"
                onClick={() =>
                  contactSeller(productItem.manufacturerEmail, productItem.title)
                }
              >
                <Mail className="w-4 h-4" />
                Написать производителю
              </Button>
            </div>
            <p className="text-xs text-muted mt-3 text-center">
              После оплаты увидите зачисление продавцу и этапы доставки
            </p>
          </Card>
        </div>
      </div>

      <ReviewsBlock itemId={productItem.id} /><FeedbackForm itemId={productItem.id}/>

      {checkoutOpen && (
        <DemoCheckout
          itemId={productItem.id}
          title={productItem.title}
          itemKind="product"
          sellerName={productItem.manufacturerName ?? 'Производитель'}
          sellerId={productItem.manufacturerId}
          unitPrice={productItem.price}
          unitLabel={productItem.unit}
          onClose={() => setCheckoutOpen(false)}
        />
      )}
    </div>
  );
};

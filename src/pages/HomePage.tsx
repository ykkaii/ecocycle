import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  Wheat,
  Box,
  Factory,
  Leaf,
  MapPin,
  Sprout,
} from 'lucide-react';
import { fetchRawMaterials, fetchProducts } from '../lib/api';
import { formatPrice, formatPricePer, formatVolume } from '../utils/format';
import type { RawMaterial, Product } from '../types';


const ease = [0.22, 1, 0.36, 1] as const;

const reveal = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      variants={reveal}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-70px' }}
      transition={{ duration: 0.65, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

const placeholderTones = ['bg-[#E4ECD5]', 'bg-[#E9E2CE]', 'bg-[#DCE7D5]', 'bg-[#E7E5D7]'];

export const HomePage = () => {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 800], [0, reduce ? 0 : 90]);

  const [raw, setRaw] = useState<RawMaterial[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [r, p] = await Promise.all([fetchRawMaterials(), fetchProducts()]);
        if (!cancelled) {
          setRaw(r.filter((x) => x.volume > 0).slice(0, 3));
          setProducts(p.slice(0, 4));
        }
      } catch {
        if (!cancelled) {
          setRaw([]);
          setProducts([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="bg-[#F6F7F1]">
      {/* HERO — как в Figma */}
      <section className="relative min-h-[780px] overflow-hidden bg-[#EAF3D7] lg:min-h-[860px]">
        <motion.img
          style={{ y: heroY }}
          src="/bg/hero-field.jpg"
          alt=""
          className="absolute inset-0 h-[110%] w-full object-cover object-[66%_center]"
          fetchPriority="high"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(246,247,241,.93) 0%, rgba(246,247,241,.72) 37%, rgba(246,247,241,.10) 70%, rgba(246,247,241,0) 100%)',
          }}
        />
        <div className="relative mx-auto flex min-h-[780px] max-w-[1440px] items-center px-5 pb-20 pt-28 lg:min-h-[860px] lg:px-10">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease }}
            className="max-w-[690px]"
          >
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#173F35]/15 bg-white/70 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#173F35] backdrop-blur-sm">
              <Leaf size={14} className="text-[#788B4A]" />
              Циркулярный маркетплейс материалов
            </div>
            <h1 className="text-balance text-[48px] font-extrabold leading-[0.94] tracking-[-0.06em] text-[#173F35] sm:text-[64px] lg:text-[84px]">
              Отходы становятся ресурсом
            </h1>
            <p className="mt-7 max-w-[570px] text-lg leading-8 text-[#3F554E]">
              Связываем побочные продукты АПК с проверенными производителями.
              Закупайте сырьё, продавайте продукцию и фиксируйте каждый цикл.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/catalog/raw">
                <motion.span
                  whileHover={reduce ? undefined : { scale: 1.02 }}
                  whileTap={reduce ? undefined : { scale: 0.98 }}
                  className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-[#173F35] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#225548]"
                >
                  Смотреть сырьё <Wheat size={17} strokeWidth={1.4} />
                </motion.span>
              </Link>
              <Link to="/add">
                <motion.span
                  whileHover={reduce ? undefined : { scale: 1.02 }}
                  whileTap={reduce ? undefined : { scale: 0.98 }}
                  className="inline-flex h-14 items-center justify-center gap-2 rounded-full border border-[#173F35]/15 bg-white px-7 text-sm font-semibold text-[#173F35] shadow-[0_8px_24px_rgba(23,63,53,.08)]"
                >
                  Разместить отходы
                </motion.span>
              </Link>
            </div>

          </motion.div>
        </div>
      </section>

      {/* Активное сырьё — цветные плашки с иконками, без фото */}
      <section className="bg-[#F6F7F1] px-5 py-20 lg:px-10 lg:py-28">
        <div className="mx-auto max-w-[1360px]">
          <Reveal>
            <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#788B4A]">
                  Активное предложение
                </p>
                <h2 className="text-balance text-3xl font-bold leading-[1.08] tracking-[-0.04em] text-[#173F35] md:text-5xl">
                  Сырьё, готовое к отгрузке
                </h2>
                <p className="mt-4 max-w-xl text-base leading-7 text-[#52645D]">
                  Проверенные партии с объёмом, спецификацией и понятными условиями.
                </p>
              </div>
              <Link
                to="/catalog/raw"
                className="flex items-center gap-2 text-sm font-bold text-[#173F35]"
              >
                Все материалы <Wheat size={17} strokeWidth={1.4} />
              </Link>
            </div>
          </Reveal>

          {loading && (
            <div className="grid gap-5 md:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-72 animate-pulse rounded-[30px] border border-[#DDE5D8] bg-white"
                />
              ))}
            </div>
          )}

          {!loading && raw.length === 0 && (
            <p className="text-sm text-[#65756F]">
              Пока нет доступного сырья.{' '}
              <Link to="/add" className="font-semibold text-[#788B4A] hover:underline">
                Разместить партию
              </Link>
            </p>
          )}

          {!loading && raw.length > 0 && (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-70px' }}
              variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
              className="grid auto-rows-fr gap-5 md:grid-cols-3"
            >
              {raw.map((item, i) => (
                  <motion.div
                    className="h-full"
                    key={item.id}
                    variants={reveal}
                    transition={{ duration: 0.55, ease }}
                  >
                    <Link
                      to={`/product/${item.id}`}
                      className="group flex h-full flex-col rounded-[30px] border border-[#DDE5D8] bg-white p-5 text-left shadow-[0_15px_45px_rgba(23,63,53,.06)] transition-transform duration-300 hover:-translate-y-1"
                    >
                      <div className={`relative grid h-44 shrink-0 place-items-center overflow-hidden rounded-[22px] ${placeholderTones[i % placeholderTones.length]}`}>
                        <img src="/logo-transparent.png" alt="" className="h-12 w-12 opacity-80" />
                        {item.imageUrl && (
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            loading="lazy"
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                            onError={(event) => {
                              event.currentTarget.style.display = 'none';
                            }}
                          />
                        )}
                      </div>
                      <div className="flex flex-1 items-start justify-between gap-3 p-2 pb-1 pt-6">
                        <div>
                          <p className="text-xl font-bold tracking-[-0.03em] text-[#173F35] line-clamp-2">
                            {item.title}
                          </p>
                          <p className="mt-2 flex items-center gap-1.5 text-sm text-[#697873]">
                            <MapPin size={14} /> {item.location}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full bg-[#F1F4EB] px-3 py-2 text-xs font-bold text-[#4F623B]">
                          {formatVolume(item.volume, 'т')}
                        </span>
                      </div>
                      <p className="mt-auto pt-3 px-2 text-sm font-semibold text-[#173F35]">
                        {formatPricePer(item.pricePerTon, 'т')}
                      </p>
                    </Link>
                  </motion.div>
                ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* Цикл — stacked cards как в Figma */}
      <section className="overflow-hidden bg-[#EAF3D7] px-5 py-20 lg:px-10 lg:py-28">
        <div className="mx-auto grid max-w-[1360px] items-center gap-16 lg:grid-cols-[.82fr_1.18fr]">
          <Reveal>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#788B4A]">
              Один связанный цикл
            </p>
            <h2 className="text-4xl font-bold leading-[1.05] tracking-[-0.045em] text-[#173F35] md:text-6xl">
              От излишков к сертифицированному продукту
            </h2>
            <p className="mt-6 max-w-lg text-base leading-7 text-[#52645D]">
              Каждый переход документирован. Команда видит происхождение, статус
              переработки и влияние в одном месте.
            </p>
            <Link to="/recycling" className="mt-8 inline-block">
              <span className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#173F35] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#225548]">
                Открыть сеть <Wheat size={17} strokeWidth={1.4} />
              </span>
            </Link>
          </Reveal>
          <div className="relative min-h-[480px] lg:min-h-[560px]">
            {[
              {
                n: '01',
                title: 'Поставка',
                copy: 'Хозяйства размещают проверенные побочные продукты.',
                icon: Sprout,
                pos: 'left-0 top-0 rotate-[-3deg]',
              },
              {
                n: '02',
                title: 'Переработка',
                copy: 'Операторы принимают и сертифицируют партию.',
                icon: Factory,
                pos: 'left-[8%] top-[130px] rotate-[2deg] sm:left-[11%] sm:top-[145px]',
              },
              {
                n: '03',
                title: 'Производство',
                copy: 'Материал становится прослеживаемой продукцией.',
                icon: Box,
                pos: 'left-[16%] top-[260px] rotate-[-1deg] sm:left-[22%] sm:top-[290px]',
              },
            ].map((step, index) => (
              <motion.div
                key={step.n}
                initial={reduce ? false : { opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.65, delay: index * 0.14, ease }}
                whileHover={reduce ? undefined : { scale: 1.02, rotate: 0, zIndex: 10 }}
                className={`absolute w-[min(100%,420px)] rounded-[28px] border border-white bg-[#FDFEFA] p-7 shadow-[0_24px_70px_rgba(23,63,53,.16)] ${step.pos}`}
              >
                <div className="flex items-start gap-5">
                  <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#173F35] text-[#EAF3D7]">
                    <step.icon size={22} />
                  </span>
                  <div>
                    <span className="text-xs font-extrabold tracking-[0.18em] text-[#A0AC7C]">
                      {step.n}
                    </span>
                    <h3 className="mt-2 text-2xl font-bold tracking-[-0.03em] text-[#173F35]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[#61716B]">{step.copy}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Продукция — цветные плашки, без фото */}
      <section className="bg-[#F6F7F1] px-5 py-20 lg:px-10 lg:py-28">
        <div className="mx-auto max-w-[1360px]">
          <Reveal>
            <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#788B4A]">
                  Маркетплейс
                </p>
                <h2 className="text-balance text-3xl font-bold leading-[1.08] tracking-[-0.04em] text-[#173F35] md:text-5xl">
                  Продукция с понятным происхождением
                </h2>
                <p className="mt-4 max-w-xl text-base leading-7 text-[#52645D]">
                  Готовые изделия из восстановленного сельхозсырья.
                </p>
              </div>
              <Link
                to="/catalog/products"
                className="flex items-center gap-2 text-sm font-bold text-[#173F35]"
              >
                Весь каталог <Wheat size={17} strokeWidth={1.4} />
              </Link>
            </div>
          </Reveal>

          {loading && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-64 animate-pulse rounded-[28px] border border-[#DDE5D8] bg-white"
                />
              ))}
            </div>
          )}

          {!loading && products.length === 0 && (
            <p className="text-sm text-[#65756F]">
              Пока нет продукции.{' '}
              <Link to="/add" className="font-semibold text-[#788B4A] hover:underline">
                Добавить изделие
              </Link>
            </p>
          )}

          {!loading && products.length > 0 && (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-70px' }}
              variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
              className="grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-4"
            >
              {products.map((item, i) => (
                  <motion.div
                    className="h-full"
                    key={item.id}
                    variants={reveal}
                    transition={{ duration: 0.55, ease }}
                  >
                    <Link
                      to={`/product/${item.id}`}
                      className="group flex h-full flex-col rounded-[28px] border border-[#DDE5D8] bg-white p-4 shadow-[0_15px_45px_rgba(23,63,53,.06)] transition-transform duration-300 hover:-translate-y-1"
                    >
                      <div className={`relative grid h-44 shrink-0 place-items-center overflow-hidden rounded-[20px] ${placeholderTones[i % placeholderTones.length]}`}>
                        <img src="/logo-transparent.png" alt="" className="h-12 w-12 opacity-80" />
                        {item.imageUrl && (
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            loading="lazy"
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                            onError={(event) => {
                              event.currentTarget.style.display = 'none';
                            }}
                          />
                        )}
                        <span className="absolute left-3 top-3 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-bold text-[#173F35]">
                          {item.category}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col p-2 pt-4">
                        <p className="min-h-5 text-xs text-[#697873]">
                          {item.location || '—'}
                        </p>
                        <p className="mt-1 min-h-12 text-base font-bold tracking-[-0.02em] text-[#173F35] line-clamp-2">
                          {item.title}
                        </p>
                        <p className="mt-auto pt-3 text-sm font-semibold text-[#173F35]">
                          {item.unit
                            ? formatPricePer(item.price, item.unit)
                            : formatPrice(item.price)}
                        </p>
                      </div>
                    </Link>
                  </motion.div>
                ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#EAF3D7] px-5 py-16 lg:px-10">
        <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#788B4A]">
              Запустить цикл
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.04em] text-[#173F35] md:text-4xl">
              Пусть побочные продукты работают
            </h2>
          </div>
          <Link to="/add">
            <span className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-[#173F35] transition-colors hover:bg-[#EAF3D7]">
              Бесплатное объявление <Wheat size={17} strokeWidth={1.4} />
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
};

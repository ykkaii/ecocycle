import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
} from 'framer-motion';
import {
  Wheat,
  Box,
  Factory,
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
    <div className="ecocycle-home bg-[#F6F7F1]">
      {/* HERO — точная композиция первого слайда EcoCycle */}
      <section className="ecocycle-cover relative w-full overflow-hidden bg-white">
        <div className="relative w-full overflow-hidden bg-white">
          <div className="relative z-20 w-full px-6 pb-8 pt-[112px] sm:px-10 sm:pt-[124px] lg:px-[5vw] lg:pt-[132px]">
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease }}
            >
              <h1 className="ecocycle-wordmark select-none text-[clamp(4.2rem,14.4vw,13.2rem)] font-black leading-[0.76] tracking-[-0.095em] text-[#252525]">
                ЭкоЦикл
              </h1>
              <p className="mt-5 max-w-[780px] pl-1 text-[clamp(1rem,2.1vw,1.75rem)] font-semibold leading-[1.05] tracking-[-0.045em] text-[#292929] sm:mt-7 sm:pl-5">
                Цифровая B2B-платформа<br className="hidden sm:block" /> замкнутого цикла переработки отходов АПК
              </p>
              <div className="mt-7 flex flex-wrap gap-4 sm:mt-8 sm:pl-5">
                <Link to="/catalog/raw" className="ecocycle-hero-cta inline-flex min-h-[64px] items-center gap-3 rounded-full px-8 py-4 text-lg font-bold text-[#293321] sm:min-h-[76px] sm:px-11 sm:text-xl">
                  Смотреть сырьё <Wheat size={21} />
                </Link>
                <Link to="/catalog/products" className="ecocycle-hero-cta ecocycle-hero-cta-secondary inline-flex min-h-[64px] items-center rounded-full px-8 py-4 text-lg font-bold text-[#293321] sm:min-h-[76px] sm:px-11 sm:text-xl">
                  Каталог продукции
                </Link>
              </div>
            </motion.div>
          </div>
          <div className="ecocycle-hero-art relative h-[clamp(390px,48vw,760px)] w-full overflow-hidden">
            <img
              src="/bg/meadow-hero.png"
              alt="Зелёные холмы — природный ландшафт замкнутого цикла"
              className="absolute inset-0 h-full w-full object-cover object-[center_66%] ecocycle-meadow-image"
              fetchPriority="high"
            />
            <div className="ecocycle-hero-sky absolute inset-x-0 top-0 h-[13%]" />
            <div className="ecocycle-ring-wrap absolute -right-[8%] top-[54%] z-10 w-[min(34vw,520px)] -translate-y-1/2">
              <motion.img
                src="/assets/chrome-ring.png"
                alt="Вращающееся металлическое кольцо — символ замкнутого цикла"
                className="ecocycle-orbit-ring block w-full object-contain"
                animate={reduce ? undefined : { rotate: 360 }}
                transition={reduce ? undefined : { duration: 34, repeat: Infinity, ease: 'linear' }}
                style={{ transformOrigin: '50% 50%', transformStyle: 'preserve-3d' }}
              />
            </div>
            <div className="ecocycle-hero-bottom-blend pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[30%]" />
          </div>
        </div>
      </section>

      {/* Активное сырьё — цветные плашки с иконками, без фото */}
      <section className="relative -mt-10 bg-[#F6F7F1] px-5 pb-20 pt-24 lg:px-10 lg:pb-28 lg:pt-32">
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
          <div className="cycle-step-stack relative min-h-[480px] lg:min-h-[560px]">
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
                className={`cycle-step-card absolute w-[min(100%,420px)] rounded-[28px] border border-white bg-[#FDFEFA] p-5 shadow-[0_24px_70px_rgba(23,63,53,.16)] sm:p-7 ${step.pos}`}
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
      <section className="relative -mt-10 bg-[#F6F7F1] px-5 pb-20 pt-24 lg:px-10 lg:pb-28 lg:pt-32">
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
      <section className="bg-transparent px-5 py-12 lg:px-10 lg:py-16">
        <div className="glass-panel mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-6 rounded-[32px] border border-white/90 bg-[linear-gradient(115deg,rgba(239,245,226,.92),rgba(255,255,255,.82)_58%,rgba(231,239,216,.88))] px-6 py-8 shadow-[0_20px_56px_rgba(42,57,34,.07)] backdrop-blur-2xl md:flex-row md:items-center md:px-10 md:py-10">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#788B4A]">Запустить цикл</p>
            <h2 className="mt-3 max-w-3xl text-3xl font-bold leading-tight tracking-[-0.045em] text-[#2F3B24] md:text-4xl">
              Пусть побочные продукты работают
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#5D6C5F]">Разместите предложение и найдите партнёров для повторного использования материалов.</p>
          </div>
          <Link to="/add" className="inline-flex min-h-14 shrink-0 items-center justify-center gap-3 rounded-full border border-white/90 bg-white/90 px-7 text-base font-extrabold text-[#354329] shadow-[0_12px_30px_rgba(42,57,34,.12)] transition-all hover:-translate-y-0.5 hover:bg-[#F2F6E9]">
            Бесплатное объявление <Wheat size={18} strokeWidth={1.6} />
          </Link>
        </div>
      </section>
    </div>
  );
};

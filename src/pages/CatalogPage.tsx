import { useState, useEffect, useMemo } from 'react';
import { FilterBar } from '../components/features/FilterBar';
import type { Filters } from '../components/features/FilterBar';
import { Pagination } from '../components/features/Pagination';
import { RawMaterialCard } from '../components/features/RawMaterialCard';
import { ProductCard } from '../components/features/ProductCard';
import { fetchRawMaterials, fetchProducts } from '../lib/api';
import { hasCatalogPriority } from '../lib/subscriptions';
import type { RawMaterial, Product } from '../types';

interface Props {
  kind: 'raw' | 'product';
}

const PER_PAGE = 8;

export const CatalogPage = ({ kind }: Props) => {
  const [filters, setFilters] = useState<Filters>({
    search: '',
    type: '',
    category: '',
    minPrice: '',
    maxPrice: '',
    region: '',
    sort: 'newest',
  });
  const [page, setPage] = useState(1);

  const [rawItems, setRawItems] = useState<RawMaterial[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        if (kind === 'raw') {
          const items = await fetchRawMaterials();
          items.sort(
            (a, b) =>
              Number(hasCatalogPriority(b.sellerId)) -
              Number(hasCatalogPriority(a.sellerId))
          );
          setRawItems(items);
        } else {
          const items = await fetchProducts();
          items.sort(
            (a, b) =>
              Number(hasCatalogPriority(b.manufacturerId)) -
              Number(hasCatalogPriority(a.manufacturerId))
          );
          setProducts(items);
        }
      } catch (err: any) {
        setError(err.message ?? 'Не удалось загрузить данные');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [kind]);

  useEffect(() => {
    setPage(1);
  }, [filters]);

  const filteredRaw = useMemo(() => {
    if (kind !== 'raw') return [];
    const list = rawItems.filter((item) => {
      if (
        filters.search &&
        !item.title.toLowerCase().includes(filters.search.toLowerCase())
      )
        return false;
      if (filters.type && item.type !== filters.type) return false;
      if (
        filters.region &&
        !item.location.toLowerCase().includes(filters.region.toLowerCase())
      )
        return false;
      if (filters.minPrice && item.pricePerTon < Number(filters.minPrice))
        return false;
      if (filters.maxPrice && item.pricePerTon > Number(filters.maxPrice))
        return false;
      return true;
    });
    return sortItems(list, filters.sort, 'pricePerTon');
  }, [kind, filters, rawItems]);

  const filteredProducts = useMemo(() => {
    if (kind !== 'product') return [];
    const list = products.filter((item) => {
      if (
        filters.search &&
        !item.title.toLowerCase().includes(filters.search.toLowerCase())
      )
        return false;
      if (filters.category && item.category !== filters.category) return false;
      if (
        filters.region &&
        !(item.location ?? '').toLowerCase().includes(filters.region.toLowerCase())
      )
        return false;
      if (filters.minPrice && item.price < Number(filters.minPrice)) return false;
      if (filters.maxPrice && item.price > Number(filters.maxPrice)) return false;
      return true;
    });
    return sortItems(list, filters.sort, 'price');
  }, [kind, filters, products]);

  const totalCount = kind === 'raw' ? filteredRaw.length : filteredProducts.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PER_PAGE));
  const currentPage = Math.min(page, totalPages);

  const rawPage = filteredRaw.slice(
    (currentPage - 1) * PER_PAGE,
    currentPage * PER_PAGE
  );
  const productPage = filteredProducts.slice(
    (currentPage - 1) * PER_PAGE,
    currentPage * PER_PAGE
  );

  return (
    <div className="min-h-screen bg-[#F6F7F1]">
      <div className="border-b border-[#DDE5D8]/50 bg-transparent">
        <div className="mx-auto max-w-[1360px] px-5 py-7 lg:px-10 lg:py-8">
          <div className="glass-panel rounded-[28px] px-5 py-5 lg:px-7 lg:py-6">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#788B4A]">
            {kind === 'raw' ? 'Биржа сырья' : 'Циркулярная продукция'}
          </p>
          <h1 className="max-w-3xl text-balance text-4xl font-bold leading-[1.05] tracking-[-0.045em] text-[#173F35] md:text-[2.6rem]">
            {kind === 'raw'
              ? 'Подберите сырьё для вашего процесса'
              : 'Продукция из восстановленных материалов'}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 md:text-[15px] text-[#52645D]">
            {kind === 'raw'
              ? 'Сравнивайте проверенные побочные продукты АПК по объёму, региону и доступности.'
              : 'Закупайте прослеживаемые изделия с меньшим следом у проверенных производителей.'}
          </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1360px] px-5 py-10 lg:px-10 lg:py-12">
        <FilterBar kind={kind} filters={filters} setFilters={setFilters} />

        <p className="mb-6 mt-2 text-sm text-[#78847F]">
          {loading ? 'Загрузка…' : `${totalCount} предложений`}
        </p>

        {loading && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-[28px] border border-[#DDE5D8] bg-white"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && kind === 'raw' && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {rawPage.map((item) => (
              <RawMaterialCard key={item.id} item={item} />
            ))}
          </div>
        )}

        {!loading && !error && kind === 'product' && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {productPage.map((item) => (
              <ProductCard key={item.id} item={item} />
            ))}
          </div>
        )}

        {!loading && !error && totalCount === 0 && (
          <p className="py-16 text-center text-[#78847F]">Ничего не найдено</p>
        )}

        {!loading && !error && totalCount > 0 && (
          <div className="mt-10">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>
    </div>
  );
};

function sortItems<T extends Record<string, any>>(
  items: T[],
  sort: Filters['sort'],
  priceKey: string
): T[] {
  const copy = [...items];
  switch (sort) {
    case 'oldest':
      return copy.sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    case 'price_asc':
      return copy.sort((a, b) => (a[priceKey] ?? 0) - (b[priceKey] ?? 0));
    case 'price_desc':
      return copy.sort((a, b) => (b[priceKey] ?? 0) - (a[priceKey] ?? 0));
    case 'newest':
    default:
      return copy.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }
}

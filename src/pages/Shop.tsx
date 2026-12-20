import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Filter, SlidersHorizontal, Search, X, RotateCcw, Check, AlertCircle, RefreshCw } from 'lucide-react';
import { api } from '../lib/api';
import { ProductCard } from '../components/ProductCard';
import { SeoHead } from '../components/SeoHead';
import { buildBreadcrumbSchema, buildItemListSchema } from '../lib/seo';
import { formatPrice } from '../lib/format';
import {
  getFallbackBrandsWithCounts,
  getFallbackCategoriesWithCounts,
  queryFallbackProducts,
} from '../lib/fallbackCatalog';

export const Shop: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<any[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>(() => getFallbackCategoriesWithCounts());
  const [brands, setBrands] = useState<any[]>(() => getFallbackBrandsWithCounts());
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const brand = searchParams.get('brand') || '';
  const sort = searchParams.get('sort') || 'newest';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const inverter = searchParams.get('inverter') === '1';
  const ready = searchParams.get('ready') === '1';
  const discounted = searchParams.get('discounted') === '1';
  const instock = searchParams.get('instock') === '1';
  const page = Math.max(1, Number(searchParams.get('page') || 1));

  const [minPriceInput, setMinPriceInput] = useState(minPrice);
  const [maxPriceInput, setMaxPriceInput] = useState(maxPrice);

  useEffect(() => {
    setMinPriceInput(minPrice);
    setMaxPriceInput(maxPrice);
  }, [minPrice, maxPrice]);

  useEffect(() => {
    let active = true;
    Promise.all([api.getCategories(), api.getBrands()])
      .then(([catRes, brandRes]) => {
        if (!active) return;
        if (catRes?.ok && Array.isArray(catRes.categories) && catRes.categories.length > 0) {
          setCategories(catRes.categories);
        }
        if (brandRes?.ok && Array.isArray(brandRes.brands) && brandRes.brands.length > 0) {
          setBrands(brandRes.brands);
        }
      })
      .catch(() => {
        // Keep local fallback categories & brands
      });
    return () => {
      active = false;
    };
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setUsingFallback(false);

    const params: Record<string, string | number> = { page, sort };
    if (q) params.q = q;
    if (category) params.category = category;
    if (brand) params.brand = brand;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;
    if (inverter) params.inverter = 1;
    if (ready) params.ready = 1;
    if (discounted) params.discounted = 1;
    if (instock) params.instock = 1;

    try {
      const res = await api.getProducts(params);
      if (res && res.ok && Array.isArray(res.products)) {
        setProducts(res.products);
        setPagination(res.pagination || { page, total: res.products.length, lastPage: 1 });
      } else {
        const fb = queryFallbackProducts({
          q,
          category,
          brand,
          sort,
          minPrice,
          maxPrice,
          inverter,
          ready,
          discounted,
          instock,
          page,
        });
        setProducts(fb.products);
        setPagination(fb.pagination);
        setUsingFallback(true);
      }
    } catch {
      const fb = queryFallbackProducts({
        q,
        category,
        brand,
        sort,
        minPrice,
        maxPrice,
        inverter,
        ready,
        discounted,
        instock,
        page,
      });
      setProducts(fb.products);
      setPagination(fb.pagination);
      setUsingFallback(true);
    } finally {
      setLoading(false);
    }
  }, [q, category, brand, sort, minPrice, maxPrice, inverter, ready, discounted, instock, page]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  // Hide empty 0-product categories (such as oven) from sidebar unless directly selected in URL
  const visibleCategories = useMemo(
    () => categories.filter((c) => (c.products_count ?? 1) > 0 || c.slug === category),
    [categories, category]
  );

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.slug === category),
    [categories, category]
  );
  const activeBrandObj = useMemo(
    () => brands.find((b) => b.slug === brand),
    [brands, brand]
  );

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    if (key !== 'page') {
      next.delete('page');
    }
    setSearchParams(next);
  };

  const applyPriceRange = (minVal: string, maxVal: string) => {
    const next = new URLSearchParams(searchParams);
    if (minVal) next.set('minPrice', minVal);
    else next.delete('minPrice');
    if (maxVal) next.set('maxPrice', maxVal);
    else next.delete('maxPrice');
    next.delete('page');
    setSearchParams(next);
  };

  const clearFilters = () => {
    setSearchParams({});
  };

  const pageHeading = useMemo(() => {
    if (q) return `نتایج جستجو برای «${q}»`;
    if (activeCategoryObj && activeBrandObj)
      return `${activeCategoryObj.name_fa} برند ${activeBrandObj.name_fa}`;
    if (activeCategoryObj) return `خرید و قیمت ${activeCategoryObj.name_fa}`;
    if (activeBrandObj) return `محصولات برند ${activeBrandObj.name_fa}`;
    if (discounted) return 'پیشنهادهای تخفیف‌دار ویژه';
    return 'فروشگاه تخصصی لوازم خانگی نودهی';
  }, [q, activeCategoryObj, activeBrandObj, discounted]);

  const seoDescription = useMemo(() => {
    if (activeCategoryObj?.description) return activeCategoryObj.description;
    return `${pageHeading} در کاتالوگ فروشگاه لوازم خانگی نودهی همراه با بررسی مشخصات فنی و استعلام پیش از خرید.`;
  }, [activeCategoryObj, pageHeading]);

  const seoSchemas = useMemo(() => {
    const crumbs = [
      { name: 'صفحه اصلی', path: '/' },
      { name: 'فروشگاه', path: '/shop' },
    ];
    if (activeCategoryObj) {
      crumbs.push({ name: activeCategoryObj.name_fa, path: `/shop?category=${activeCategoryObj.slug}` });
    }
    return [
      buildBreadcrumbSchema(crumbs),
      buildItemListSchema(products, pageHeading),
    ];
  }, [activeCategoryObj, products, pageHeading]);

  const activeChips: Array<{ key: string; label: string; clear: () => void }> = [];
  if (q) activeChips.push({ key: 'q', label: `جستجو: ${q}`, clear: () => updateParam('q', null) });
  if (activeCategoryObj)
    activeChips.push({
      key: 'category',
      label: `دسته: ${activeCategoryObj.name_fa}`,
      clear: () => updateParam('category', null),
    });
  if (activeBrandObj)
    activeChips.push({
      key: 'brand',
      label: `برند: ${activeBrandObj.name_fa}`,
      clear: () => updateParam('brand', null),
    });
  if (minPrice || maxPrice)
    activeChips.push({
      key: 'price',
      label: `قیمت: ${minPrice ? formatPrice(minPrice) : '۰'} تا ${
        maxPrice ? formatPrice(maxPrice) : 'نامحدود'
      } تومان`,
      clear: () => applyPriceRange('', ''),
    });
  if (inverter)
    activeChips.push({ key: 'inverter', label: 'موتور اینورتر', clear: () => updateParam('inverter', null) });
  if (discounted)
    activeChips.push({ key: 'discounted', label: 'تخفیف‌دار', clear: () => updateParam('discounted', null) });
  if (instock)
    activeChips.push({ key: 'instock', label: 'فقط کالاهای موجود', clear: () => updateParam('instock', null) });

  const renderFilterControls = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2 font-black text-slate-800">
          <Filter className="w-4 h-4 text-secondary" />
          <span>فیلترهای هوشمند</span>
        </div>
        {activeChips.length > 0 && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs text-rose-500 hover:underline flex items-center gap-1 font-bold"
          >
            <RotateCcw className="w-3 h-3" />
            <span>حذف همه</span>
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div>
        <h4 className="font-bold text-xs text-slate-500 uppercase mb-3">دسته‌بندی</h4>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => updateParam('category', null)}
            className={`w-full text-right px-3 py-2 rounded-xl text-xs font-bold transition-colors flex items-center justify-between ${
              !category ? 'bg-primary text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span>همه دسته‌ها</span>
            {!category && <Check className="w-3.5 h-3.5" />}
          </button>
          {visibleCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateParam('category', cat.slug)}
              className={`w-full text-right px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between transition-colors ${
                category === cat.slug ? 'bg-primary text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>{cat.name_fa}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-md tabular-nums ${
                  category === cat.slug ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {cat.products_count || 0}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Brand Filter */}
      <div className="pt-4 border-t border-slate-100">
        <h4 className="font-bold text-xs text-slate-500 uppercase mb-3">برند سازنده</h4>
        <div className="space-y-1.5 max-h-52 overflow-y-auto pl-1">
          <button
            type="button"
            onClick={() => updateParam('brand', null)}
            className={`w-full text-right px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
              !brand ? 'bg-secondary text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            همه برندها
          </button>
          {brands.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => updateParam('brand', b.slug)}
              className={`w-full text-right px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between transition-colors ${
                brand === b.slug ? 'bg-secondary text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>{b.name_fa}</span>
              <span className="text-[10px] opacity-75 font-mono">{b.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Range Filter */}
      <div className="pt-4 border-t border-slate-100">
        <h4 className="font-bold text-xs text-slate-500 uppercase mb-3">محدوده قیمت (تومان)</h4>
        <div className="grid grid-cols-2 gap-2 mb-2.5">
          <div>
            <label className="text-[10px] text-slate-400 block mb-1">از قیمت</label>
            <input
              type="number"
              value={minPriceInput}
              onChange={(e) => setMinPriceInput(e.target.value)}
              placeholder="مثلاً 5000000"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-700 outline-none focus:border-secondary tabular-nums"
              dir="ltr"
            />
          </div>
          <div>
            <label className="text-[10px] text-slate-400 block mb-1">تا قیمت</label>
            <input
              type="number"
              value={maxPriceInput}
              onChange={(e) => setMaxPriceInput(e.target.value)}
              placeholder="مثلاً 60000000"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-700 outline-none focus:border-secondary tabular-nums"
              dir="ltr"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={() => applyPriceRange(minPriceInput, maxPriceInput)}
          className="w-full bg-slate-900 hover:bg-primary text-white text-xs font-bold py-2 rounded-xl transition-colors mb-2"
        >
          اعمال بازه قیمت
        </button>
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: 'زیر ۱۵ میلیون', min: '', max: '15000000' },
            { label: '۱۵ تا ۴۰ میلیون', min: '15000000', max: '40000000' },
            { label: 'بالای ۴۰ میلیون', min: '40000000', max: '' },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPriceRange(preset.min, preset.max)}
              className="text-[11px] font-bold bg-slate-100 hover:bg-secondary/10 hover:text-secondary text-slate-600 px-2.5 py-1 rounded-lg transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Boolean Toggles */}
      <div className="pt-4 border-t border-slate-100 space-y-3">
        <h4 className="font-bold text-xs text-slate-500 uppercase mb-2">ویژگی‌های خرید</h4>

        {[
          { key: 'instock', label: 'کالاهای موجود', checked: instock },
          { key: 'inverter', label: 'موتور اینورتر کم‌مصرف', checked: inverter },
          { key: 'discounted', label: 'کالاهای دارای تخفیف', checked: discounted },
        ].map((item) => (
          <label key={item.key} className="flex items-center justify-between cursor-pointer">
            <span className="text-xs font-bold text-slate-700">{item.label}</span>
            <input
              type="checkbox"
              checked={item.checked}
              onChange={(e) => updateParam(item.key, e.target.checked ? '1' : null)}
              className="w-4 h-4 accent-secondary rounded cursor-pointer"
            />
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <SeoHead
        title={pageHeading}
        description={seoDescription}
        canonicalPath={category ? `/shop?category=${category}` : '/shop'}
        schemas={seoSchemas}
      />

      {/* Breadcrumb & Header */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-6 mb-5 sm:mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <nav aria-label="مسیر صفحه" className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-slate-400 mb-1.5 flex-wrap">
            <Link to="/" className="hover:text-primary">
              خانه
            </Link>
            <span>/</span>
            <Link to="/shop" className="hover:text-primary">
              فروشگاه
            </Link>
            {activeCategoryObj && (
              <>
                <span>/</span>
                <span className="text-primary font-bold">{activeCategoryObj.name_fa}</span>
              </>
            )}
            {activeBrandObj && (
              <>
                <span>/</span>
                <span className="text-secondary-dark font-bold">{activeBrandObj.name_fa}</span>
              </>
            )}
          </nav>
          <h1 className="text-lg sm:text-2xl font-black text-slate-900">{pageHeading}</h1>
          {activeCategoryObj?.description && (
            <p className="text-xs text-slate-500 mt-1">{activeCategoryObj.description}</p>
          )}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
          <span className="text-xs text-slate-500 font-bold tabular-nums">
            {pagination?.total ?? products.length} کالا
          </span>
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-xs"
          >
            <Filter className="w-4 h-4" />
            <span>فیلترها ({activeChips.length})</span>
          </button>
        </div>
      </div>

      {/* Non-blocking Fallback Notice */}
      {usingFallback && (
        <div
          role="status"
          className="mb-5 bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-xs text-amber-900"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>کاتالوگ آفلاین نمایش داده شده است (ارتباط با سرور برقرار نیست؛ قیمت و موجودی را تلفنی استعلام کنید).</span>
          </div>
          <button
            type="button"
            onClick={() => void loadProducts()}
            className="inline-flex items-center gap-1.5 font-bold bg-white border border-amber-300 px-3 py-1.5 rounded-xl hover:bg-amber-100 shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>تلاش مجدد</span>
          </button>
        </div>
      )}

      {/* Active Filter Chips Bar */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <span className="text-xs font-bold text-slate-500 ml-1">فیلترهای فعال:</span>
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.clear}
              className="inline-flex items-center gap-1.5 bg-white border border-slate-200 hover:border-rose-300 hover:text-rose-600 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-xl transition-colors"
            >
              <span>{chip.label}</span>
              <X className="w-3.5 h-3.5" />
            </button>
          ))}
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-bold text-rose-600 hover:underline px-2 py-1"
          >
            پاک کردن همه فیلترها
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sticky top-28">
            {renderFilterControls()}
          </div>
        </aside>

        {/* Mobile Filter Drawer */}
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
              onClick={() => setMobileFilterOpen(false)}
            />
            <div className="relative w-80 max-w-[85vw] bg-white h-full shadow-2xl z-10 p-5 overflow-y-auto flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
                  <span className="font-black text-base text-slate-900">فیلتر محصولات</span>
                  <button
                    type="button"
                    onClick={() => setMobileFilterOpen(false)}
                    className="p-2 rounded-xl bg-slate-100 text-slate-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                {renderFilterControls()}
              </div>
              <div className="pt-4 mt-6 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="w-full bg-primary text-white font-bold py-3 rounded-xl text-xs"
                >
                  مشاهده {pagination?.total ?? products.length} محصول
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Products Grid */}
        <div className="lg:col-span-9 space-y-6">
          {/* Sort Bar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-3 sm:p-3.5">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs font-bold text-slate-600">
              <SlidersHorizontal className="w-4 h-4 text-secondary shrink-0" />
              <span className="shrink-0">مرتب‌سازی:</span>
              {[
                { key: 'newest', label: 'جدیدترین' },
                { key: 'popular', label: 'ترتیب کاتالوگ' },
                { key: 'price-asc', label: 'ارزان‌ترین' },
                { key: 'price-desc', label: 'گران‌ترین' },
              ].map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => updateParam('sort', s.key)}
                  className={`px-3 py-1.5 rounded-xl transition-colors whitespace-nowrap ${
                    sort === s.key
                      ? 'bg-primary text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-3.5 animate-pulse">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-64 bg-slate-200 rounded-xl" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-8 sm:p-12 text-center">
              <Search className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-base sm:text-lg font-black text-slate-800 mb-2">
                محصولی با این مشخصات یافت نشد
              </h3>
              <p className="text-xs text-slate-500 mb-6">
                فیلترهای انتخاب‌شده را تغییر دهید یا عبارت دیگری را جستجو کنید.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="bg-primary text-white px-6 py-2.5 rounded-xl text-xs font-bold"
              >
                نمایش همه محصولات
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-3.5">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination && pagination.lastPage > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              {[...Array(pagination.lastPage)].map((_, idx) => {
                const p = idx + 1;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => updateParam('page', String(p))}
                    className={`w-10 h-10 rounded-xl text-xs font-bold transition-colors tabular-nums ${
                      page === p
                        ? 'bg-primary text-white shadow-sm'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

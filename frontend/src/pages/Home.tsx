import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Sparkles,
  Flame,
  CheckCircle2,
  Truck,
  ShieldCheck,
  Award,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  HelpCircle,
  FileText,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { api } from '../lib/api';
import { ProductCard } from '../components/ProductCard';
import { ArticleCard } from '../components/ArticleCard';
import { useBranding } from '../context/BrandingContext';
import { SeoHead } from '../components/SeoHead';
import { buildItemListSchema } from '../lib/seo';
import { filterSmartRecommendations } from '../lib/commerce';
import { STUDIO_MEDIA, normalizePublicMediaUrl } from '../lib/siteConfig';
import { getFallbackHomePayload } from '../lib/fallbackCatalog';

export const Home: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const {
    heroSlides,
    promoBanners,
    heroStats,
    whyUsSubtitle,
    whyUsTitle,
    whyUsDescription,
    seoEditorialTitle,
    seoEditorialText,
    brandName,
    seoTitle,
    seoDescription,
    seoKeywords,
  } = useBranding();
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [selectedPopularCat, setSelectedPopularCat] = useState<string>('all');

  // Smart Advisor State
  const [advisorCategory, setAdvisorCategory] = useState<string>('all');
  const [advisorBudget, setAdvisorBudget] = useState<number>(80000000);
  const [advisorPriority, setAdvisorPriority] = useState<'all' | 'inverter'>('all');

  const loadHome = useCallback(async () => {
    setLoading(true);
    setUsingFallback(false);
    try {
      const res = await api.getHome();
      if (res && res.ok && (Array.isArray(res.featured) || Array.isArray(res.popular))) {
        setData(res);
      } else {
        setData(getFallbackHomePayload());
        setUsingFallback(true);
      }
    } catch {
      setData(getFallbackHomePayload());
      setUsingFallback(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHome();
  }, [loadHome]);

  useEffect(() => {
    if (!heroSlides || heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [heroSlides]);

  const slides = heroSlides && heroSlides.length > 0 ? heroSlides : [];
  const currentSlide = slides[activeSlideIndex] || slides[0];

  // Filter out 0-product categories (such as empty 'oven' category) from homepage cards & advisor
  const visibleCategories = useMemo(() => {
    const raw = data?.categories || [];
    return raw.filter((cat: any) => (cat.products_count ?? 1) > 0);
  }, [data]);

  const allHomeProducts = useMemo(() => {
    if (!data) return [];
    const map = new Map<string | number, any>();
    for (const list of [data.featured || [], data.popular || [], data.discounted || [], data.readyToShip || []]) {
      for (const item of list) {
        map.set(item.id, item);
      }
    }
    return Array.from(map.values());
  }, [data]);

  const filteredPopularProducts = useMemo(() => {
    const base = data?.popular?.length ? data.popular : allHomeProducts;
    if (selectedPopularCat === 'all') return base.slice(0, 10);
    return allHomeProducts
      .filter((p) => p.category?.slug === selectedPopularCat)
      .slice(0, 10);
  }, [data, allHomeProducts, selectedPopularCat]);

  const smartAdvisorResults = useMemo(() => {
    return filterSmartRecommendations(allHomeProducts, {
      categorySlug: advisorCategory,
      maxBudget: advisorBudget,
      priority: advisorPriority,
    }).slice(0, 4);
  }, [allHomeProducts, advisorCategory, advisorBudget, advisorPriority]);

  const seoSchemas = useMemo(() => {
    const listSchema = buildItemListSchema(
      allHomeProducts.slice(0, 8),
      'مدل‌های منتخب لوازم خانگی فروشگاه نودهی'
    );
    return [listSchema];
  }, [allHomeProducts]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-8 animate-pulse">
        <div className="h-96 bg-slate-200 rounded-3xl" />
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {[...Array(7)].map((_, i) => (
            <div key={i} className="h-32 bg-slate-200 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-80 bg-slate-200 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 sm:space-y-14 pb-8">
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        keywords={seoKeywords}
        canonicalPath="/"
        ogImage={STUDIO_MEDIA.kitchenFridge}
        schemas={seoSchemas}
      />

      {usingFallback && (
        <div className="max-w-7xl mx-auto px-3 sm:px-4 pt-3">
          <div
            role="status"
            className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-xs text-amber-900"
          >
            <div className="flex items-center gap-2 min-w-0">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>کاتالوگ آفلاین نمایش داده شده است (ارتباط با سرور برقرار نیست؛ قیمت و موجودی را تلفنی استعلام کنید).</span>
            </div>
            <button
              type="button"
              onClick={() => void loadHome()}
              className="inline-flex items-center gap-1.5 font-bold bg-white border border-amber-300 px-3 py-1.5 rounded-xl hover:bg-amber-100 shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>تلاش مجدد</span>
            </button>
          </div>
        </div>
      )}

      {/* Hero Showcase Section */}
      <section className="max-w-7xl mx-auto px-3 sm:px-4 pt-4 sm:pt-6">
        {(() => {
          const bgStr = currentSlide?.background || '';
          const isLightBg =
            /white|slate-50|slate-100|zinc-50|gray-50|neutral-50|amber-50|yellow-50|bg-white/i.test(bgStr);
          const slideImage = normalizePublicMediaUrl(currentSlide?.image) || STUDIO_MEDIA.kitchenFridge;

          return (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
              {/* Main Dynamic Hero Slide */}
              <div
                className={`lg:col-span-8 min-w-0 relative rounded-3xl bg-gradient-to-l ${
                  bgStr || 'from-primary via-primary-light to-slate-900'
                } ${isLightBg ? 'text-slate-900' : 'text-white'} p-4 sm:p-8 lg:p-10 flex flex-col justify-between overflow-hidden shadow-xl min-h-[340px] sm:min-h-[390px] transition-all duration-500`}
              >
                {/* Subtle readability scrim on dark/teal/orange slides */}
                {!isLightBg && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-slate-950/15 to-transparent pointer-events-none"
                  />
                )}

                <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 items-center flex-1">
                  <div className="md:col-span-7 min-w-0">
                    <div
                      className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold mb-3 sm:mb-4 border backdrop-blur-sm max-w-full ${
                        isLightBg
                          ? 'bg-primary/10 text-primary border-primary/20'
                          : 'bg-slate-950/35 text-white border-white/20'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 shrink-0 text-amber-300" />
                      <span className="truncate">{currentSlide?.eyebrow || `جشنواره فروش ویژه ${brandName}`}</span>
                    </div>

                    <h1 className="text-xl sm:text-3xl lg:text-4xl font-black leading-snug sm:leading-tight mb-3 sm:mb-4 break-words">
                      {currentSlide?.title || 'بررسی و انتخاب لوازم خانگی در فروشگاه نودهی'}
                    </h1>

                    <p
                      className={`text-xs sm:text-sm leading-relaxed mb-4 sm:mb-6 max-w-xl ${
                        isLightBg ? 'text-slate-700 font-medium' : 'text-slate-100'
                      }`}
                    >
                      {currentSlide?.description ||
                        'مجموعه‌ای از انواع یخچال ساید بای ساید، لباسشویی، ظرفشویی و تلویزیون با بررسی مشخصات فنی و استعلام پیش از خرید.'}
                    </p>

                    {currentSlide?.bullets && currentSlide.bullets.length > 0 && (
                      <div
                        className={`flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-1.5 mb-5 sm:mb-6 text-[11px] sm:text-xs ${
                          isLightBg ? 'text-slate-800 font-bold' : 'text-white font-medium'
                        }`}
                      >
                        {currentSlide.bullets.map((b, i) => (
                          <span key={i} className="inline-flex items-center gap-1.5">
                            <CheckCircle2
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isLightBg ? 'text-secondary' : 'text-amber-300'
                              }`}
                            />
                            {b}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                      <Link
                        to={currentSlide?.primary?.href || '/shop'}
                        className="flex-1 sm:flex-initial justify-center bg-accent hover:bg-accent-dark text-white font-bold px-4 sm:px-6 py-3 sm:py-3.5 rounded-2xl text-xs sm:text-sm flex items-center gap-2 shadow-lg transition-all whitespace-nowrap"
                      >
                        <span>{currentSlide?.primary?.label || 'مشاهده محصولات'}</span>
                        <ArrowLeft className="w-4 h-4 shrink-0" />
                      </Link>
                      <Link
                        to={currentSlide?.secondary?.href || '/guides'}
                        className={`flex-1 sm:flex-initial text-center font-bold px-4 sm:px-5 py-3 sm:py-3.5 rounded-2xl text-xs sm:text-sm transition-all border whitespace-nowrap ${
                          isLightBg
                            ? 'bg-slate-200 hover:bg-slate-300 text-slate-900 border-slate-300'
                            : 'bg-slate-950/35 hover:bg-slate-950/50 text-white border-white/25'
                        }`}
                      >
                        {currentSlide?.secondary?.label || 'راهنمای خرید هوشمند'}
                      </Link>
                    </div>
                  </div>

                  {slideImage && (
                    <div className="md:col-span-5 flex items-center justify-center min-w-0">
                      <div
                        className={`relative w-full aspect-[16/10] sm:aspect-[4/3] rounded-2xl overflow-hidden border shadow-2xl ${
                          isLightBg ? 'border-slate-300 bg-white' : 'border-white/15 bg-slate-900/30'
                        }`}
                      >
                        <img
                          src={slideImage}
                          alt={currentSlide?.title || 'تصویر فروشگاه لوازم خانگی نودهی'}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = STUDIO_MEDIA.kitchenFridge;
                          }}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Slide Controls & High-Contrast Trust Metrics */}
                <div
                  className={`relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mt-6 sm:mt-8 pt-4 sm:pt-5 border-t ${
                    isLightBg ? 'border-slate-200' : 'border-white/20'
                  }`}
                >
                  <div
                    className={`w-full sm:w-auto sm:flex-1 grid grid-cols-3 gap-2 sm:gap-4 text-xs sm:text-sm min-w-0 ${
                      isLightBg
                        ? ''
                        : 'bg-slate-950/40 backdrop-blur-xs border border-white/15 rounded-2xl px-3 py-2.5 sm:px-4'
                    }`}
                  >
                    {(heroStats || []).slice(0, 3).map((st, idx) => (
                      <div key={idx} className="min-w-0">
                        <div
                          className={`text-sm sm:text-lg font-black tabular-nums whitespace-nowrap ${
                            isLightBg
                              ? idx === 0
                                ? 'text-primary'
                                : idx === 1
                                ? 'text-amber-700'
                                : 'text-emerald-700'
                              : idx === 0
                              ? 'text-white'
                              : idx === 1
                              ? 'text-amber-300'
                              : 'text-emerald-300'
                          }`}
                        >
                          {st.value}
                        </div>
                        <div
                          className={`text-[10px] sm:text-xs font-medium leading-snug ${
                            isLightBg ? 'text-slate-700' : 'text-slate-100'
                          }`}
                        >
                          {st.label}
                        </div>
                      </div>
                    ))}
                  </div>

                  {slides.length > 1 && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveSlideIndex((prev) => (prev - 1 + slides.length) % slides.length)
                        }
                        className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                          isLightBg
                            ? 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                            : 'bg-slate-950/35 hover:bg-slate-950/55 text-white border border-white/15'
                        }`}
                        aria-label="اسلاید قبلی"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <div className="flex items-center gap-1.5 px-1">
                        {slides.map((s, idx) => (
                          <button
                            key={s.id || idx}
                            type="button"
                            onClick={() => setActiveSlideIndex(idx)}
                            className={`h-2 rounded-full transition-all ${
                              idx === activeSlideIndex
                                ? isLightBg
                                  ? 'w-6 bg-primary'
                                  : 'w-6 bg-white'
                                : isLightBg
                                ? 'w-2 bg-slate-300'
                                : 'w-2 bg-white/40'
                            }`}
                            aria-label={`اسلاید ${idx + 1}`}
                          />
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveSlideIndex((prev) => (prev + 1) % slides.length)}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                          isLightBg
                            ? 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                            : 'bg-slate-950/35 hover:bg-slate-950/55 text-white border border-white/15'
                        }`}
                        aria-label="اسلاید بعدی"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Side Studio Promo Cards */}
              <div className="lg:col-span-4 min-w-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 sm:gap-5">
                {(promoBanners || []).slice(0, 2).map((banner, idx) => {
                  const bannerImg = normalizePublicMediaUrl(banner.image);
                  return (
                    <Link
                      key={banner.id || idx}
                      to={banner.href || '/shop'}
                      className="group flex-1 rounded-3xl bg-slate-900 text-white p-5 sm:p-6 flex items-center justify-between gap-4 hover:shadow-xl transition-all relative overflow-hidden min-h-[150px]"
                    >
                      {bannerImg && (
                        <img
                          src={bannerImg}
                          alt={banner.title}
                          className="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:scale-105 transition-transform duration-500"
                        />
                      )}
                      <div className="relative z-10 min-w-0">
                        <span
                          className={`text-xs font-bold block mb-1 ${
                            idx === 0 ? 'text-secondary-light' : 'text-amber-300'
                          }`}
                        >
                          {banner.eyebrow}
                        </span>
                        <h2 className="text-base sm:text-lg font-black mb-1.5">{banner.title}</h2>
                        <p className="text-xs text-slate-200 mb-3">{banner.subtitle}</p>
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-bold group-hover:gap-2 transition-all ${
                            idx === 0 ? 'text-amber-300' : 'text-secondary-light'
                          }`}
                        >
                          {banner.ctaLabel || 'مشاهده مدل‌ها'} <ArrowLeft className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </section>

      {/* Categories Grid (0-product categories hidden, balanced icons, full unwrapped labels) */}
      {visibleCategories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-black text-slate-900">دسته‌بندی‌های لوازم خانگی</h2>
              <p className="text-xs text-slate-500 mt-1">انتخاب سریع بر اساس نوع دستگاه و کاربرد</p>
            </div>
            <Link
              to="/shop"
              className="text-xs font-bold text-secondary hover:underline flex items-center gap-1 shrink-0"
            >
              <span>همه دسته‌ها</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3.5">
            {visibleCategories.map((cat: any) => (
              <Link
                key={cat.id}
                to={`/shop?category=${cat.slug}`}
                className="group bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-4 flex flex-col items-center justify-between text-center hover:border-secondary hover:shadow-lg transition-all"
              >
                <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-2xl bg-slate-50 group-hover:bg-secondary/10 p-2 mb-3 flex items-center justify-center transition-colors">
                  <img
                    src={normalizePublicMediaUrl(cat.image) || '/images/products/refrigerator.svg'}
                    alt={cat.name_fa}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                  />
                </div>
                <h3 className="text-xs font-bold text-slate-800 group-hover:text-primary leading-snug">
                  {cat.name_fa}
                </h3>
                <span className="text-[11px] text-slate-500 mt-1 tabular-nums">
                  {cat.products_count || 0} محصول
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Interactive Smart Appliance Advisor (مشاور هوشمند انتخاب لوازم خانگی) */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 mb-6 border-b border-slate-100">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-secondary mb-1.5">
                <SlidersHorizontal className="w-4 h-4" />
                <span>دستیار انتخاب هوشمند نودهی</span>
              </div>
              <h2 className="text-xl font-black text-slate-900">
                کدام مدل برای بودجه و نیاز خانواده شما مناسب‌تر است؟
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                دسته‌بندی، سقف بودجه و اولویت خرید خود را مشخص کنید تا گزینه‌های متناسب با انتخاب شما پیشنهاد شود.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">نوع دستگاه</label>
                <select
                  value={advisorCategory}
                  onChange={(e) => setAdvisorCategory(e.target.value)}
                  aria-label="نوع دستگاه"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 outline-none focus:border-secondary"
                >
                  <option value="all">همه دسته‌بندی‌ها</option>
                  {visibleCategories.map((c: any) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name_fa}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">سقف بودجه</label>
                <select
                  value={advisorBudget}
                  onChange={(e) => setAdvisorBudget(Number(e.target.value))}
                  aria-label="سقف بودجه"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 outline-none focus:border-secondary"
                >
                  <option value={15000000}>تا ۱۵ میلیون تومان</option>
                  <option value={35000000}>تا ۳۵ میلیون تومان</option>
                  <option value={55000000}>تا ۵۵ میلیون تومان</option>
                  <option value={80000000}>تا ۸۰ میلیون تومان</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">اولویت اصلی</label>
                <select
                  value={advisorPriority}
                  onChange={(e) => setAdvisorPriority(e.target.value as any)}
                  aria-label="اولویت اصلی"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 outline-none focus:border-secondary"
                >
                  <option value="all">همه مدل‌های کاتالوگ</option>
                  <option value="inverter">فقط موتور اینورتر کم‌مصرف</option>
                </select>
              </div>
            </div>
          </div>

          {smartAdvisorResults.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm font-bold text-slate-700 mb-2">
                در این بازه بودجه محصولی با این فیلتر یافت نشد.
              </p>
              <button
                type="button"
                onClick={() => {
                  setAdvisorCategory('all');
                  setAdvisorBudget(80000000);
                  setAdvisorPriority('all');
                }}
                className="text-xs font-bold text-secondary hover:underline"
              >
                بازنشانی فیلترهای مشاور هوشمند
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
              {smartAdvisorResults.map((p: any) => (
                <ProductCard key={`advisor-${p.id}`} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Special Discounted Flash Section */}
      {data?.discounted && data.discounted.length > 0 && (
        <section className="max-w-7xl mx-auto px-3 sm:px-4">
          <div className="bg-gradient-to-l from-rose-600 via-rose-500 to-orange-500 rounded-3xl p-4 sm:p-8 shadow-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 text-white">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0">
                  <Flame className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-black">مدل‌های دارای تخفیف در کاتالوگ</h2>
                  <p className="text-xs text-rose-50 mt-0.5">
                    تخفیف‌های ویژه روی مدل‌های منتخب کاتالوگ
                  </p>
                </div>
              </div>
              <Link
                to="/shop?discounted=1"
                className="self-start sm:self-auto bg-white text-rose-600 hover:bg-rose-50 px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-sm transition-colors"
              >
                <span>مشاهده همه تخفیف‌ها</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
              {data.discounted.slice(0, 4).map((product: any) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Popular & Featured Products with Wrapping Category Tabs (no mobile overflow) */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-black text-slate-900">محصولات منتخب کاتالوگ</h2>
            <p className="text-xs text-slate-500 mt-1">
              مدل‌های منتخب کاتالوگ
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { slug: 'all', label: 'همه محصولات' },
              { slug: 'refrigerator', label: 'یخچال و فریزر' },
              { slug: 'washer', label: 'لباسشویی' },
              { slug: 'tv', label: 'تلویزیون' },
              { slug: 'small-appliance', label: 'لوازم کوچک' },
            ].map((tab) => (
              <button
                key={tab.slug}
                type="button"
                onClick={() => setSelectedPopularCat(tab.slug)}
                className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                  selectedPopularCat === tab.slug
                    ? 'bg-primary text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-secondary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
          {filteredPopularProducts.map((product: any) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Why Choose Nodehi + Technical Guide & Inquiry Clarity */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-primary text-white rounded-3xl p-7 flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold text-secondary-light block mb-2">
                {whyUsSubtitle}
              </span>
              <h2 className="text-2xl font-black leading-snug mb-4">
                {whyUsTitle}
              </h2>
              <p className="text-xs text-slate-200 leading-relaxed mb-6">
                {whyUsDescription}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-white/10 rounded-2xl p-3.5 border border-white/10">
                <HelpCircle className="w-5 h-5 text-secondary-light mb-1.5" />
                <div className="font-bold">استعلام پیش از خرید</div>
                <div className="text-slate-200 text-[11px] mt-0.5">تایید موجودی و مشخصات کالا</div>
              </div>
              <div className="bg-white/10 rounded-2xl p-3.5 border border-white/10">
                <FileText className="w-5 h-5 text-amber-300 mb-1.5" />
                <div className="font-bold">مشخصات فنی کالا</div>
                <div className="text-slate-200 text-[11px] mt-0.5">ابعاد، گنجایش و رده انرژی</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col justify-between shadow-xs">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                  <SlidersHorizontal className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="text-base font-black text-slate-900 leading-snug mb-3">
                  راهنمای بررسی مشخصات فنی
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-7 mb-4">
                  پیش از انتخاب محصول، مواردی مانند ابعاد دقیق محل قرارگیری، رده مصرف انرژی، ظرفیت متناسب با نیاز خانواده و نوع موتور را در کاتالوگ فروشگاه بررسی و مقایسه فرمایید.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold">
                <Link to="/guides" className="text-primary hover:text-secondary transition-colors">
                  مشاهده راهنماهای خرید ←
                </Link>
                <Link to="/shop" className="text-slate-500 hover:text-slate-800 transition-colors">
                  کاتالوگ محصولات
                </Link>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col justify-between shadow-xs">
              <div className="space-y-4">
                <div className="w-11 h-11 rounded-2xl bg-secondary/10 text-secondary-dark flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="text-base font-black text-slate-900 leading-snug">
                  شفافیت اطلاعات و استعلام پیش از خرید
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-7">
                  کلیه مشخصات فنی، موجودی کالا، شرایط و هزینه‌های ارسال و وضعیت گارانتی هر محصول پیش از ثبت نهایی سفارش استعلام و هماهنگ می‌شود.
                </p>
              </div>
              <div className="pt-4 mt-5 border-t border-slate-100 flex flex-wrap items-center gap-3 text-xs font-bold">
                <Link to="/legal/warranty" className="text-primary hover:text-secondary transition-colors">
                  شرایط گارانتی و استعلام ←
                </Link>
                <Link to="/contact" className="text-slate-600 hover:text-primary transition-colors">
                  تماس جهت استعلام
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Brands Strip */}
      {data?.brands && data.brands.length > 0 && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <Award className="w-5 h-5 text-secondary" />
                <h2 className="text-lg font-black text-slate-900">برندهای موجود در کاتالوگ فروشگاه</h2>
              </div>
              <span className="text-xs text-slate-500 hidden sm:inline">
                برندهای موجود در کاتالوگ لوازم خانگی
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-3">
              {data.brands.map((brand: any) => (
                <Link
                  key={brand.id}
                  to={`/shop?brand=${brand.slug}`}
                  className="bg-slate-50 hover:bg-secondary/10 border border-slate-200/60 hover:border-secondary rounded-2xl p-3 text-center transition-all group"
                >
                  <div className="text-sm font-black text-slate-800 group-hover:text-primary">
                    {brand.name_fa}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase truncate">
                    {brand.name}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Latest Articles & Buying Guides */}
      {data?.articles && data.articles.length > 0 && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-black text-slate-900">مقالات بررسی مشخصات و راهنمای خرید</h2>
              <p className="text-xs text-slate-500 mt-1">
                مقایسه مدل‌ها و نکات نگهداری لوازم خانگی
              </p>
            </div>
            <Link
              to="/blog"
              className="text-xs font-bold text-secondary hover:underline flex items-center gap-1 shrink-0"
            >
              <span>مشاهده همه مقالات</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.articles.map((article: any) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </section>
      )}

      {/* SEO Editorial Authority Block */}
      <section className="max-w-7xl mx-auto px-4">
        <article className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 text-xs text-slate-700 leading-relaxed space-y-3">
          <h2 className="text-base font-black text-slate-900">{seoEditorialTitle}</h2>
          <p>{seoEditorialText}</p>
        </article>
      </section>
    </div>
  );
};

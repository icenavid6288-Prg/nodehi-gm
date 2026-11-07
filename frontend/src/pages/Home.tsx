import React, { useEffect, useState, useMemo } from 'react';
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
  Quote,
  Star,
} from 'lucide-react';
import { api } from '../lib/api';
import { ProductCard } from '../components/ProductCard';
import { ArticleCard } from '../components/ArticleCard';
import { useBranding } from '../context/BrandingContext';
import { SeoHead } from '../components/SeoHead';
import { buildOrganizationSchema, buildItemListSchema } from '../lib/seo';
import { filterSmartRecommendations } from '../lib/commerce';

export const Home: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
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
  const [advisorPriority, setAdvisorPriority] = useState<'all' | 'inverter' | 'installment' | 'ready'>('all');

  useEffect(() => {
    api
      .getHome()
      .then((res) => {
        if (res.ok) setData(res);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!heroSlides || heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [heroSlides]);

  const slides = heroSlides && heroSlides.length > 0 ? heroSlides : [];
  const currentSlide = slides[activeSlideIndex] || slides[0];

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
      'پرفروش‌ترین لوازم خانگی فروشگاه نودهی'
    );
    return [listSchema];
  }, [allHomeProducts]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-8 animate-pulse">
        <div className="h-96 bg-slate-200 rounded-3xl" />
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-200 rounded-2xl" />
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
        ogImage="/src/assets/images/hero_modern_kitchen_1794039281589.jpg"
        schemas={seoSchemas}
      />

      {/* Hero Showcase Section */}
      <section className="max-w-7xl mx-auto px-3 sm:px-4 pt-4 sm:pt-6">
        {(() => {
          const bgStr = currentSlide?.background || '';
          const isLightBg =
            /white|slate-50|slate-100|zinc-50|gray-50|neutral-50|amber-50|yellow-50|bg-white/i.test(bgStr);
          return (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
              {/* Main Dynamic Hero Slide */}
              <div
                className={`lg:col-span-8 relative rounded-3xl bg-gradient-to-l ${
                  bgStr || 'from-primary via-primary-light to-slate-900'
                } ${isLightBg ? 'text-slate-900' : 'text-white'} p-5 sm:p-8 lg:p-10 flex flex-col justify-between overflow-hidden shadow-xl min-h-[340px] sm:min-h-[390px] transition-all duration-500`}
              >
                <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 items-center flex-1">
                  <div className="md:col-span-7">
                    <div
                      className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold mb-3 sm:mb-4 border backdrop-blur-sm ${
                        isLightBg
                          ? 'bg-primary/10 text-primary border-primary/20'
                          : 'bg-white/15 text-secondary-light border-white/10'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{currentSlide?.eyebrow || `جشنواره فروش ویژه ${brandName}`}</span>
                    </div>

                    <h1 className="text-xl sm:text-3xl lg:text-4xl font-black leading-snug sm:leading-tight mb-3 sm:mb-4">
                      {currentSlide?.title || 'تجهیز آشپزخانه رویایی شما با بهترین قیمت و گارانتی'}
                    </h1>

                    <p
                      className={`text-xs sm:text-sm leading-relaxed mb-4 sm:mb-6 max-w-xl ${
                        isLightBg ? 'text-slate-700 font-medium' : 'text-slate-200'
                      }`}
                    >
                      {currentSlide?.description ||
                        'مجموعه‌ای کامل از یخچال ساید بای ساید، لباسشویی، ظرفشویی و تلویزیون از معتبرترین برندهای جهانی با ضمانت اصالت و نصب رایگان.'}
                    </p>

                    {currentSlide?.bullets && currentSlide.bullets.length > 0 && (
                      <div
                        className={`flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-1.5 mb-5 sm:mb-6 text-[11px] sm:text-xs ${
                          isLightBg ? 'text-slate-800 font-bold' : 'text-slate-200 font-medium'
                        }`}
                      >
                        {currentSlide.bullets.map((b, i) => (
                          <span key={i} className="inline-flex items-center gap-1.5">
                            <CheckCircle2
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isLightBg ? 'text-secondary' : 'text-secondary-light'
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
                        className="flex-1 sm:flex-initial justify-center bg-accent hover:bg-accent-dark text-white font-bold px-4 sm:px-6 py-3 sm:py-3.5 rounded-2xl text-xs sm:text-sm flex items-center gap-2 shadow-lg transition-all"
                      >
                        <span>{currentSlide?.primary?.label || 'مشاهده محصولات'}</span>
                        <ArrowLeft className="w-4 h-4 shrink-0" />
                      </Link>
                      <Link
                        to={currentSlide?.secondary?.href || '/loyalty'}
                        className={`flex-1 sm:flex-initial text-center font-bold px-4 sm:px-5 py-3 sm:py-3.5 rounded-2xl text-xs sm:text-sm transition-all border ${
                          isLightBg
                            ? 'bg-slate-200 hover:bg-slate-300 text-slate-900 border-slate-300'
                            : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
                        }`}
                      >
                        {currentSlide?.secondary?.label || 'شرایط خرید اقساطی'}
                      </Link>
                    </div>
                  </div>

                  {currentSlide?.image && (
                    <div className="md:col-span-5 flex items-center justify-center">
                      <div
                        className={`relative w-full aspect-[16/10] sm:aspect-[4/3] rounded-2xl overflow-hidden border shadow-2xl ${
                          isLightBg ? 'border-slate-300 bg-white' : 'border-white/15 bg-slate-900/30'
                        }`}
                      >
                        <img
                          src={currentSlide.image}
                          alt={currentSlide.title}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              '/images/slides/slide-refrigerator.svg';
                          }}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Slide Controls & Trust Metrics */}
                <div
                  className={`relative z-10 flex flex-wrap items-center justify-between gap-3 sm:gap-4 mt-6 sm:mt-8 pt-4 sm:pt-5 border-t ${
                    isLightBg ? 'border-slate-200' : 'border-white/10'
                  }`}
                >
                  <div className="grid grid-cols-3 gap-3 sm:gap-6 text-xs sm:text-sm flex-1 min-w-[200px]">
                    {(heroStats || []).slice(0, 3).map((st, idx) => (
                      <div key={idx}>
                        <div
                          className={`text-sm sm:text-lg font-black tabular-nums ${
                            idx === 0
                              ? isLightBg
                                ? 'text-secondary'
                                : 'text-secondary-light'
                              : idx === 1
                              ? 'text-amber-500'
                              : 'text-emerald-500'
                          }`}
                        >
                          {st.value}
                        </div>
                        <div className={isLightBg ? 'text-slate-600 text-[10px] sm:text-xs' : 'text-slate-300 text-[10px] sm:text-xs'}>
                          {st.label}
                        </div>
                      </div>
                    ))}
                  </div>

                  {slides.length > 1 && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveSlideIndex((prev) => (prev - 1 + slides.length) % slides.length)
                        }
                        className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                          isLightBg
                            ? 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                            : 'bg-white/10 hover:bg-white/20 text-white'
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
                                  : 'w-6 bg-secondary-light'
                                : isLightBg
                                ? 'w-2 bg-slate-300'
                                : 'w-2 bg-white/30'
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
                            : 'bg-white/10 hover:bg-white/20 text-white'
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
          <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 sm:gap-5">
            {(promoBanners || []).slice(0, 2).map((banner, idx) => (
              <Link
                key={banner.id || idx}
                to={banner.href || '/shop'}
                className="group flex-1 rounded-3xl bg-slate-900 text-white p-5 sm:p-6 flex items-center justify-between gap-4 hover:shadow-xl transition-all relative overflow-hidden min-h-[150px]"
              >
                {banner.image && (
                  <img
                    src={banner.image}
                    alt={banner.title}
                    className="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:scale-105 transition-transform duration-500"
                  />
                )}
                <div className="relative z-10">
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
            ))}
          </div>
        </div>
      );
    })()}
      </section>

      {/* Categories Grid */}
      {data?.categories && data.categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-black text-slate-900">دسته‌بندی‌های تخصصی لوازم خانگی</h2>
              <p className="text-xs text-slate-500 mt-1">انتخاب سریع بر اساس نوع دستگاه و کاربرد</p>
            </div>
            <Link
              to="/shop"
              className="text-xs font-bold text-secondary hover:underline flex items-center gap-1"
            >
              <span>همه دسته‌ها</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3.5">
            {data.categories.map((cat: any) => (
              <Link
                key={cat.id}
                to={`/shop?category=${cat.slug}`}
                className="group bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col items-center text-center hover:border-secondary hover:shadow-lg transition-all"
              >
                <div className="w-16 h-16 rounded-2xl bg-slate-50 group-hover:bg-secondary/10 p-3 mb-3 flex items-center justify-center transition-colors">
                  <img
                    src={cat.image || '/images/products/refrigerator.svg'}
                    alt={cat.name_fa}
                    className="w-full h-full object-contain group-hover:scale-110 transition-transform"
                  />
                </div>
                <h3 className="text-xs font-bold text-slate-800 group-hover:text-primary line-clamp-1">
                  {cat.name_fa}
                </h3>
                <span className="text-[11px] text-slate-400 mt-1 tabular-nums">
                  {cat.products_count || 0} محصول
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Interactive Smart Appliance Advisor (مشاور هوشمند انتخاب لوازم خانگی) */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm">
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
                دسته‌بندی، سقف بودجه و اولویت خرید خود را مشخص کنید تا بهترین گزینه‌های موجود به شما پیشنهاد شود.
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
                  {data?.categories?.map((c: any) => (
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
                  <option value="all">پرفروش‌ترین و بالاترین امتیاز</option>
                  <option value="inverter">فقط موتور اینورتر کم‌مصرف</option>
                  <option value="installment">دارای شرایط خرید اقساطی</option>
                  <option value="ready">آماده ارسال فوری امروز</option>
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
                <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center">
                  <Flame className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-black">پیشنهادهای شگفت‌انگیز نودهی</h2>
                  <p className="text-xs text-rose-100 mt-0.5">
                    تخفیف‌های واقعی روی محصولات منتخب با موجودی محدود انبار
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

      {/* Popular & Featured Products with Category Tabs */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-black text-slate-900">پرفروش‌ترین محصولات فروشگاه</h2>
            <p className="text-xs text-slate-500 mt-1">
              محبوب‌ترین مدل‌ها بر اساس رضایت و امتیاز خریداران واقعی
            </p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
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
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors shrink-0 ${
                  selectedPopularCat === tab.slug
                    ? 'bg-primary text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-secondary'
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

      {/* Why Choose Nodehi + Verified Customer Testimonials */}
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
              <p className="text-xs text-slate-300 leading-relaxed mb-6">
                {whyUsDescription}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-white/10 rounded-2xl p-3.5 border border-white/10">
                <ShieldCheck className="w-5 h-5 text-secondary-light mb-1.5" />
                <div className="font-bold">ضمانت اصالت شرکتی</div>
                <div className="text-slate-300 text-[11px] mt-0.5">استعلام رسمی کد گارانتی</div>
              </div>
              <div className="bg-white/10 rounded-2xl p-3.5 border border-white/10">
                <Truck className="w-5 h-5 text-amber-400 mb-1.5" />
                <div className="font-bold">ارسال با بیمه کامل</div>
                <div className="text-slate-300 text-[11px] mt-0.5">تحویل درب واحد آپارتمان</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              {
                name: 'مهندس علی رضایی',
                city: 'تهران · خریدار یخچال ساید بای ساید اسنوا',
                comment:
                  'سفارش من ساعت ۱۰ صبح ثبت شد و همان بعدازظهر تحویل دادند. تکنسین نمایندگی فردای آن روز برای نصب رایگان مراجعه کرد. بسته‌بندی کاملاً پلمپ و اورجینال بود.',
                rating: 5,
              },
              {
                name: 'مریم محمدی',
                city: 'کرج · خریدار سرویس جهیزیه اقساطی',
                comment:
                  'فرآیند اعتبارسنجی خرید اقساطی با چک صیادی بسیار شفاف و بدون دغدغه انجام شد. مشاوران فروش با حوصله بهترین مدل‌های کم‌مصرف را متناسب با بودجه ما پیشنهاد دادند.',
                rating: 5,
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="bg-white rounded-3xl border border-slate-200/80 p-6 flex flex-col justify-between shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <Quote className="w-7 h-7 text-secondary/30" />
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[...Array(item.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed mb-5">{item.comment}</p>
                </div>
                <div className="pt-4 border-t border-slate-100">
                  <div className="text-xs font-black text-slate-800">{item.name}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{item.city}</div>
                </div>
              </div>
            ))}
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
                <h2 className="text-lg font-black text-slate-900">برندهای منتخب با گارانتی اصلی</h2>
              </div>
              <span className="text-xs text-slate-400 hidden sm:inline">
                نمایندگی فروش برندهای معتبر ایرانی و جهانی
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              {data.brands.map((brand: any) => (
                <Link
                  key={brand.id}
                  to={`/shop?brand=${brand.slug}`}
                  className="bg-slate-50 hover:bg-secondary/10 border border-slate-200/60 hover:border-secondary rounded-2xl p-3.5 text-center transition-all group"
                >
                  <div className="text-sm font-black text-slate-700 group-hover:text-primary">
                    {brand.name_fa}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5 uppercase">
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
              <h2 className="text-xl font-black text-slate-900">مجله تخصصی و راهنمای خرید</h2>
              <p className="text-xs text-slate-500 mt-1">
                بررسی تخصصی، مقایسه مدل‌ها و نکات نگهداری لوازم خانگی
              </p>
            </div>
            <Link
              to="/blog"
              className="text-xs font-bold text-secondary hover:underline flex items-center gap-1"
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
        <article className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 text-xs text-slate-600 leading-relaxed space-y-3">
          <h2 className="text-base font-black text-slate-900">{seoEditorialTitle}</h2>
          <p>{seoEditorialText}</p>
        </article>
      </section>
    </div>
  );
};

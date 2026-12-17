import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  HelpCircle,
  ChevronDown,
  Search,
  ShieldCheck,
  Truck,
  CreditCard,
  RotateCcw,
  Phone,
  BookOpen,
  FileText,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import { SeoHead } from '../components/SeoHead';
import { buildFaqSchema, buildBreadcrumbSchema } from '../lib/seo';
import { useBranding } from '../context/BrandingContext';

export interface FaqItem {
  id: number;
  category_id: number;
  question: string;
  answer: string;
  order?: number;
}

export interface FaqCategoryGroup {
  id: number;
  name: string;
  slug: string;
  icon?: string;
  order?: number;
  faqs: FaqItem[];
}

export const DEFAULT_FAQ_CATEGORIES: FaqCategoryGroup[] = [
  {
    id: 1,
    name: 'مشخصات کالا و وضعیت گارانتی',
    slug: 'warranty',
    icon: 'shield-check',
    order: 1,
    faqs: [
      {
        id: 101,
        category_id: 1,
        question: 'وضعیت گارانتی محصولات چگونه است؟',
        answer:
          'شرایط و وضعیت گارانتی هر محصول در حال حاضر قطعی و نهایی نیست. وضعیت گارانتی در مشخصات کلیه محصولات با عنوان «وضعیت گارانتی: نامشخص / پیش از خرید استعلام شود» مشخص شده و خریدار باید پیش از نهایی‌سازی سفارش، وضعیت دقیق آن را از فروشگاه استعلام نماید.',
      },
      {
        id: 102,
        category_id: 1,
        question: 'نصب و راه‌اندازی دستگاه‌ها چگونه انجام می‌شود؟',
        answer:
          'امکان یا عدم امکان نصب تخصصی و شرایط راه‌اندازی دستگاه‌ها توسط تکنسین پیش از خرید قطعی نیست و باید پیش از خرید استعلام و هماهنگ شود.',
      },
      {
        id: 103,
        category_id: 1,
        question: 'مشخصات فنی کالاها چگونه بررسی می‌شود؟',
        answer:
          'مشخصات فنی، ابعاد و ظرفیت کالاها بر اساس اطلاعات کارخانه‌ای در سایت درج شده است. توصیه می‌شود پیش از ثبت سفارش، مشخصات فنی را با فضای نصب و نیاز خود تطبیق دهید.',
      },
    ],
  },
  {
    id: 2,
    name: 'ارسال و پیگیری سفارش',
    slug: 'shipping',
    icon: 'truck',
    order: 2,
    faqs: [
      {
        id: 201,
        category_id: 2,
        question: 'شرایط و هزینه ارسال سفارش چگونه است؟',
        answer:
          'شرایط ارسال و هزینه حمل پیش از ثبت نهایی سفارش به خریدار اعلام می‌شود و هیچ تعهدی بابت ارسال رایگان یا تحویل فوری وجود ندارد.',
      },
      {
        id: 202,
        category_id: 2,
        question: 'چگونه وضعیت سفارش را پیگیری کنم؟',
        answer:
          'پس از ثبت اولیه سفارش، کارشناسان فروشگاه جهت هماهنگی موجودی و نحوه تحویل با شما تماس خواهند گرفت. همچنین می‌توانید از بخش پیگیری سفارش با وارد کردن کد رهگیری وضعیت را مشاهده فرمایید.',
      },
      {
        id: 203,
        category_id: 2,
        question: 'تحویل کالا چگونه انجام می‌شود؟',
        answer:
          'تحویل سفارش‌ها پس از تایید و هماهنگی تلفنی با خریدار صورت می‌پذیرد و خریدار موظف است بسته را در هنگام تحویل بررسی نماید.',
      },
    ],
  },
  {
    id: 3,
    name: 'روش‌های پرداخت و خرید اقساطی',
    slug: 'payment-methods',
    icon: 'credit-card',
    order: 3,
    faqs: [
      {
        id: 301,
        category_id: 3,
        question: 'امکان خرید اقساطی وجود دارد؟',
        answer:
          'خیر، در حال حاضر امکان خرید اقساطی فعال نیست و هیچ‌گونه فروش اقساطی با چک، سفته یا بدون ضامن ارائه نمی‌شود. خرید اقساطی صرفاً به‌صورت «به‌زودی» پس از اتصال رسمی به ارائه‌دهندگان معتبر (مانند اسنپ‌پی یا دیجی‌پی) امکان‌پذیر خواهد شد.',
      },
      {
        id: 302,
        category_id: 3,
        question: 'روش‌های پرداخت به چه صورت است؟',
        answer:
          'روش پرداخت هنوز نهایی نشده است و پیش از ثبت نهایی سفارش تأیید می‌شود. پس از ثبت اولیه سفارش، جهت تأیید نحوه تسویه با شما هماهنگی خواهد شد.',
      },
    ],
  },
  {
    id: 4,
    name: 'بررسی مغایرت و انتخاب محصول',
    slug: 'returns',
    icon: 'rotate-ccw',
    order: 4,
    faqs: [
      {
        id: 401,
        category_id: 4,
        question: 'در صورت مغایرت مشخصات چه اقدامی انجام شود؟',
        answer:
          'در صورت مشاهده مغایرت بین کالای تحویل‌شده و مشخصات ثبت‌شده در فاکتور اولیه، خریدار باید بلافاصله پیش از بازگشایی بسته‌بندی موضوع را به پشتیبانی فروشگاه اطلاع دهد.',
      },
      {
        id: 402,
        category_id: 4,
        question: 'چگونه محصول مناسب انتخاب کنم؟',
        answer:
          'برای انتخاب دقیق، ابتدا ابعاد محل نصب و نیازهای خانواده را بررسی کرده و با استفاده از جدول مشخصات کاتالوگ و ابزار مقایسه، مدل‌ها را بررسی نمایید.',
      },
    ],
  },
];

export const Faq: React.FC = () => {
  const { storeName, brandName, supportPhone, mobilePhone, workingHours } = useBranding();
  const [categories, setCategories] = useState<FaqCategoryGroup[]>(DEFAULT_FAQ_CATEGORIES);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [openIds, setOpenIds] = useState<number[]>([101, 201, 301]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFaqs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getFaqs();
      if (res.ok && Array.isArray(res.categories) && res.categories.length > 0) {
        const totalApiFaqs = res.categories.reduce(
          (sum: number, c: any) => sum + (Array.isArray(c.faqs) ? c.faqs.length : 0),
          0
        );
        if (totalApiFaqs >= 8) {
          setCategories(res.categories);
          const firstId = res.categories[0]?.faqs?.[0]?.id;
          if (firstId) setOpenIds([firstId]);
        } else {
          setCategories(DEFAULT_FAQ_CATEGORIES);
        }
      } else {
        setCategories(DEFAULT_FAQ_CATEGORIES);
      }
    } catch (err: any) {
      setError(err?.message || 'خطا در دریافت سوالات متداول از سرور');
      setCategories(DEFAULT_FAQ_CATEGORIES);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFaqs();
  }, [loadFaqs]);

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories
      .filter((cat) => activeCategory === 'all' || cat.slug === activeCategory)
      .map((cat) => ({
        ...cat,
        faqs: (cat.faqs || []).filter(
          (f) =>
            !q ||
            f.question.toLowerCase().includes(q) ||
            f.answer.toLowerCase().includes(q)
        ),
      }))
      .filter((cat) => cat.faqs.length > 0);
  }, [categories, activeCategory, search]);

  const allVisibleFaqIds = useMemo(
    () => filteredCategories.flatMap((c) => c.faqs.map((f) => f.id)),
    [filteredCategories]
  );

  const toggleFaq = (id: number) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const expandAll = () => setOpenIds(allVisibleFaqIds);
  const collapseAll = () => setOpenIds([]);

  const faqSchema = useMemo(() => buildFaqSchema(categories), [categories]);
  const breadcrumbSchema = useMemo(
    () =>
      buildBreadcrumbSchema([
        { label: 'صفحه اصلی', to: '/' },
        { label: 'سوالات متداول', to: '/faq' },
      ]),
    []
  );

  const getCategoryIcon = (slug: string) => {
    switch (slug) {
      case 'warranty':
        return ShieldCheck;
      case 'shipping':
        return Truck;
      case 'payment-methods':
      case 'installment':
        return CreditCard;
      default:
        return RotateCcw;
    }
  };

  return (
    <article className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-8" dir="rtl">
      <SeoHead
        title={`سوالات متداول خرید، پرداخت و استعلام کالا | ${storeName || `فروشگاه ${brandName}`}`}
        description="پاسخ به سوالات پرتکرار خریداران: مشخصات کالاها، استعلام وضعیت گارانتی، شرایط ارسال، نحوه پرداخت و پیگیری سفارش در نودهی."
        keywords={[
          'سوالات متداول لوازم خانگی',
          'استعلام گارانتی لوازم خانگی',
          'شرایط ارسال سفارش',
          'نحوه پرداخت لوازم خانگی',
          'پیگیری سفارش',
        ]}
        canonicalPath="/faq"
        schemas={[faqSchema, breadcrumbSchema]}
      />

      {/* Breadcrumb Navigation */}
      <nav aria-label="مسیر راهنما" className="text-xs text-slate-500 flex items-center gap-2">
        <Link to="/" className="hover:text-primary transition-colors">
          صفحه اصلی
        </Link>
        <span>/</span>
        <span className="font-bold text-slate-800">سوالات متداول (FAQ)</span>
      </nav>

      {/* Hero Header */}
      <header className="bg-gradient-to-l from-primary via-primary-light to-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-lg relative overflow-hidden">
        <div className="max-w-3xl space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3.5 py-1.5 rounded-xl text-xs font-bold text-secondary-light">
            <HelpCircle className="w-4 h-4" />
            <span>مرکز پاسخ‌گویی و استعلام پیش از خرید</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black leading-tight">
            سوالات متداول خرید، پرداخت و استعلام کالا
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            پیش از ثبت سفارش در {storeName}، پاسخ پرسش‌های متداول درباره وضعیت گارانتی، شرایط ارسال، نحوه پرداخت و هماهنگی سفارش را در این صفحه مطالعه نمایید.
          </p>

          {/* Search Input */}
          <div className="pt-2 max-w-xl">
            <label htmlFor="faq-search-input" className="sr-only">
              جستجو در سوالات متداول
            </label>
            <div className="relative">
              <input
                id="faq-search-input"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="جستجو در پرسش‌ها (مثلاً: گارانتی، پرداخت، ارسال، نصب)..."
                className="w-full bg-white text-slate-900 placeholder:text-slate-400 border border-white/20 rounded-2xl py-3.5 pr-11 pl-10 text-xs sm:text-sm outline-none focus:ring-4 focus:ring-secondary/30 shadow-md"
              />
              <Search className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2" />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="پاک کردن جستجو"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Filter Bar & Expand/Collapse Controls */}
      <section aria-label="فیلتر موضوعی سوالات" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
              activeCategory === 'all'
                ? 'bg-primary text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-secondary'
            }`}
          >
            همه موضوعات ({categories.reduce((acc, c) => acc + c.faqs.length, 0)})
          </button>
          {categories.map((cat) => {
            const CatIcon = getCategoryIcon(cat.slug);
            const isSelected = activeCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.slug)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 flex items-center gap-2 transition-all ${
                  isSelected
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-secondary'
                }`}
              >
                <CatIcon className={`w-3.5 h-3.5 ${isSelected ? 'text-secondary-light' : 'text-secondary'}`} />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
          <button
            type="button"
            onClick={expandAll}
            className="text-xs font-bold text-secondary hover:underline px-2 py-1"
          >
            باز کردن همه
          </button>
          <span className="text-slate-300">|</span>
          <button
            type="button"
            onClick={collapseAll}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 px-2 py-1"
          >
            بستن همه
          </button>
        </div>
      </section>

      {/* Non-blocking API Notice if offline fallback was used */}
      {error && (
        <div
          role="status"
          className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between gap-4 text-xs text-amber-800"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>ارتباط لحظه‌ای با سرور برقرار نشد؛ فهرست کامل سوالات مرجع نمایش داده شده است.</span>
          </div>
          <button
            type="button"
            onClick={() => void loadFaqs()}
            className="inline-flex items-center gap-1.5 font-bold bg-white border border-amber-300 px-3 py-1.5 rounded-xl hover:bg-amber-100 shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>تلاش مجدد</span>
          </button>
        </div>
      )}

      {/* Main FAQ Accordion Content */}
      {loading ? (
        <div className="space-y-4 animate-pulse" aria-busy="true" aria-label="در حال بارگذاری سوالات">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-20 bg-slate-200/80 rounded-2xl" />
          ))}
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-4">
          <HelpCircle className="w-10 h-10 text-slate-300 mx-auto" />
          <div className="space-y-1">
            <h2 className="text-base font-black text-slate-800">
              پرسشی مطابق با عبارت «{search}» یافت نشد
            </h2>
            <p className="text-xs text-slate-500">
              می‌توانید کلیدواژه دیگری را جستجو کنید یا مستقیماً از کارشناسان فروش ما بپرسید.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setActiveCategory('all');
              }}
              className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-bold"
            >
              نمایش همه سوالات
            </button>
            <Link
              to="/contact"
              className="px-4 py-2.5 rounded-xl border border-slate-200 hover:border-secondary text-slate-700 text-xs font-bold"
            >
              ارسال سوال به پشتیبانی
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {filteredCategories.map((cat) => {
            const CatIcon = getCategoryIcon(cat.slug);
            return (
              <section
                key={cat.id}
                aria-labelledby={`faq-cat-${cat.slug}`}
                className="space-y-3.5"
              >
                <div className="flex items-center gap-2.5 px-1">
                  <div className="w-8 h-8 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center">
                    <CatIcon className="w-4 h-4" />
                  </div>
                  <h2 id={`faq-cat-${cat.slug}`} className="font-black text-base sm:text-lg text-primary">
                    {cat.name}
                  </h2>
                </div>

                <div className="space-y-3">
                  {cat.faqs.map((faq) => {
                    const isOpen = openIds.includes(faq.id);
                    const buttonId = `faq-btn-${faq.id}`;
                    const panelId = `faq-panel-${faq.id}`;
                    return (
                      <div
                        key={faq.id}
                        className={`bg-white rounded-2xl border transition-all overflow-hidden ${
                          isOpen
                            ? 'border-secondary/60 shadow-sm ring-2 ring-secondary/10'
                            : 'border-slate-200/80 hover:border-slate-300'
                        }`}
                      >
                        <h3 className="m-0">
                          <button
                            id={buttonId}
                            type="button"
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            onClick={() => toggleFaq(faq.id)}
                            className="w-full p-4 sm:p-5 text-right flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-slate-800 hover:text-primary transition-colors"
                          >
                            <span className="leading-relaxed">{faq.question}</span>
                            <ChevronDown
                              className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                                isOpen ? 'rotate-180 text-secondary' : ''
                              }`}
                            />
                          </button>
                        </h3>
                        <div
                          id={panelId}
                          role="region"
                          aria-labelledby={buttonId}
                          hidden={!isOpen}
                          className={isOpen ? 'px-4 sm:px-5 pb-5 pt-3 border-t border-slate-100 bg-slate-50/40' : 'hidden'}
                        >
                          <p className="text-xs sm:text-sm text-slate-600 leading-loose">
                            {faq.answer}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Helpful Cross-Links & Dynamic Support CTA */}
      <section
        aria-label="راهنماهای تکمیلی و ارتباط با پشتیبانی"
        className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4"
      >
        <Link
          to="/guides"
          className="bg-white rounded-2xl border border-slate-200/80 p-5 hover:border-secondary transition-all flex items-start gap-3.5 group"
        >
          <div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-800 group-hover:text-primary">
              راهنمای خرید لوازم خانگی
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              بررسی تخصصی ظرفیت، ابعاد، مصرف انرژی و چک‌لیست قبل از خرید یخچال، لباسشویی، ظرفشویی و تلویزیون
            </p>
          </div>
        </Link>

        <Link
          to="/legal/warranty"
          className="bg-white rounded-2xl border border-slate-200/80 p-5 hover:border-secondary transition-all flex items-start gap-3.5 group"
        >
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-800 group-hover:text-primary">
              اطلاعیه و شرایط گارانتی
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              اطلاعیه شفاف درباره وضعیت گارانتی و لزوم استعلام مشخصات و شرایط پیش از خرید
            </p>
          </div>
        </Link>

        <Link
          to="/legal/terms"
          className="bg-white rounded-2xl border border-slate-200/80 p-5 hover:border-secondary transition-all flex items-start gap-3.5 group"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-800 group-hover:text-primary">
              قوانین و مقررات خرید
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              ضوابط ثبت اولیه سفارش، شرایط پرداخت، تحویل و تعهدات متقابل خریدار و فروشگاه
            </p>
          </div>
        </Link>
      </section>

      {/* Direct Support Banner using Dynamic Settings */}
      <section
        aria-label="تماس مستقیم با واحد فروش و استعلام"
        className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xs"
      >
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-lg">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>پاسخ‌گویی تلفنی و استعلام در روزهای کاری ({workingHours})</span>
          </div>
          <h2 className="text-lg font-black text-slate-900">
            نیاز به استعلام یا راهنمایی دارید؟
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            کارشناسان {storeName} آماده پاسخ‌گویی به سوالات شما درباره مشخصات کالاها و شرایط سفارش هستند.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <a
            href={`tel:${supportPhone.replace(/[^0-9+]/g, '')}`}
            className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-light text-white text-xs font-bold px-5 py-3.5 rounded-xl transition-colors tabular-nums"
          >
            <Phone className="w-4 h-4 text-secondary-light" />
            <span>تماس: {supportPhone}</span>
          </a>
          {mobilePhone && (
            <a
              href={`tel:${mobilePhone.replace(/[^0-9+]/g, '')}`}
              className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-4 py-3.5 rounded-xl transition-colors tabular-nums"
            >
              <span>همراه پشتیبانی: {mobilePhone}</span>
            </a>
          )}
          <Link
            to="/contact"
            className="w-full sm:w-auto text-center bg-secondary hover:bg-secondary-dark text-white text-xs font-bold px-5 py-3.5 rounded-xl transition-colors"
          >
            ارسال پیام آنلاین
          </Link>
        </div>
      </section>
    </article>
  );
};

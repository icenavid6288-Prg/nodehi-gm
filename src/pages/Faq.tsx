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
    name: 'اصالت کالا، گارانتی و نصب',
    slug: 'warranty',
    icon: 'shield-check',
    order: 1,
    faqs: [
      {
        id: 101,
        category_id: 1,
        question: 'آیا کالاها اصل و دارای گارانتی هستند؟',
        answer:
          'بله، تمامی لوازم خانگی عرضه‌شده در فروشگاه صددرصد اصل، آکبند و دارای کد رهگیری سامانه جامع تجارت (شناسه اصالت کالا) هستند. کلیه محصولات بزرگ و کوچک با گارانتی معتبر شرکتی ۱۸ تا ۳۶ ماهه و ضمانت ۱۰ ساله موتور یا کمپرسور به همراه فاکتور رسمی ممهور ارائه می‌شوند.',
      },
      {
        id: 102,
        category_id: 1,
        question: 'نصب و خدمات پس از فروش چگونه انجام می‌شود؟',
        answer:
          'پس از تحویل کالا، شما با شماره مرکز خدمات مجاز درج‌شده روی کارت گارانتی یا از طریق پشتیبانی فروشگاه تماس می‌گیرید تا تکنسین رسمی شرکت در محل حاضر شود. بازگشایی کارتن پلمپ، تراز دستگاه، تست اولیه و مهر کردن برگ ضمانت‌نامه منحصراً توسط نماینده مجاز شرکت گارانتی‌کننده انجام می‌شود تا گارانتی دستگاه فعال گردد.',
      },
      {
        id: 103,
        category_id: 1,
        question: 'آیا امکان صدور فاکتور رسمی برای خریداران سازمانی و جهیزیه وجود دارد؟',
        answer:
          'بله، برای تمامی سفارش‌ها فاکتور فروشگاهی معتبر صادر شده و همراه مرسوله ارسال می‌گردد. همچنین در صورت درخواست مشتری یا سازمان‌ها، پیش‌فاکتور و فاکتور رسمی همراه با ثبت شماره سریال دستگاه و مشخصات گارانتی صادر می‌شود.',
      },
    ],
  },
  {
    id: 2,
    name: 'ارسال، تحویل و پیگیری سفارش',
    slug: 'shipping',
    icon: 'truck',
    order: 2,
    faqs: [
      {
        id: 201,
        category_id: 2,
        question: 'شرایط ارسال سفارش چیست؟',
        answer:
          'سفارش‌های ثبت‌شده در تهران و البرز در صورت ثبت تا ساعت ۱۴، در همان روز توسط ناوگان حمل تخصصی لوازم خانگی تحویل می‌شوند. برای سایر شهرها و استان‌ها، ارسال از طریق باربری‌های مجاز و پست ویژه به همراه بیمه کامل سلامت فیزیکی مرسوله طی ۴۸ تا ۷۲ ساعت کاری انجام می‌گیرد. همچنین سفارش‌های بالای سقف تعیین‌شده در سایت شامل ارسال رایگان هستند.',
      },
      {
        id: 202,
        category_id: 2,
        question: 'چگونه سفارش را پیگیری کنم؟',
        answer:
          'بلافاصله پس از ثبت سفارش، یک کد رهگیری اختصاصی (مانند ORD-1403-XXXXX) از طریق پیامک برای شما ارسال می‌شود. با مراجعه به صفحه «پیگیری سفارش» در منوی بالای سایت و وارد کردن کد سفارش و شماره موبایل، می‌توانید وضعیت لحظه‌ای پردازش، بسته‌بندی، تحویل به باربری و کد مرسوله را مشاهده کنید.',
      },
      {
        id: 203,
        category_id: 2,
        question: 'آیا در زمان تحویل کالا، سلامت ظاهری دستگاه بررسی می‌شود؟',
        answer:
          'بله، کلیه مرسولات پیش از خروج از انبار کنترل کیفی می‌شوند و تا لحظه تحویل به خریدار تحت پوشش بیمه حوادث حمل‌ونقل هستند. هنگام تحویل گرفتن بسته از مامور ارسال، سلامت ظاهری کارتن و پلمپ شرکتی بررسی شده و رسید تحویل سالم امضا می‌گردد.',
      },
    ],
  },
  {
    id: 3,
    name: 'خرید اقساطی و روش‌های پرداخت',
    slug: 'installment',
    icon: 'credit-card',
    order: 3,
    faqs: [
      {
        id: 301,
        category_id: 3,
        question: 'امکان خرید اقساطی وجود دارد؟',
        answer:
          'بله، دو روش خرید اقساطی فعال است: ۱) خرید اقساطی ۴ ماهه از طریق سرویس اعتباری اسنپ‌پی بدون نیاز به چک، ضامن یا سفته و بدون یک ریال کارمزد (پرداخت ۲۵٪ در لحظه خرید و ۳ قسط ماهانه مساوی). ۲) طرح اقساطی بلندمدت ۶ تا ۲۴ ماهه ویژه خرید جهیزیه و لوازم خانگی بزرگ با چک صیادی بنفش و تحویل فوری کالا.',
      },
      {
        id: 302,
        category_id: 3,
        question: 'روش‌های پرداخت چیست؟',
        answer:
          'شما می‌توانید وجه سفارش را به یکی از روش‌های زیر پرداخت نمایید: ۱) پرداخت اینترنتی امن با کلیه کارت‌های بانکی عضو شبکه شتاب از طریق درگاه‌های شاپرک (زرین‌پال و بهپرداخت ملت)، ۲) پرداخت اعتباری ۴ قسطه اسنپ‌پی، و ۳) تسویه حساب از طریق حواله بانکی پایا یا ساتنا ویژه سفارش‌های سازمانی و مبالغ بالای سقف تراکنش روزانه کارت.',
      },
    ],
  },
  {
    id: 4,
    name: 'تعویض، مرجوعی و انتخاب محصول',
    slug: 'returns',
    icon: 'rotate-ccw',
    order: 4,
    faqs: [
      {
        id: 401,
        category_id: 4,
        question: 'شرایط تعویض یا مرجوعی چیست؟',
        answer:
          'تمامی کالاها دارای ضمانت ۷ روزه بازگشت و تعویض هستند. در صورتی که کالای تحویل‌شده با مشخصات فنی درج‌شده در فاکتور مغایرت داشته باشد، یا در زمان نصب اولیه توسط تکنسین مجاز شرکت دارای نقص فنی ذاتی تشخیص داده شود، کالا بدون هیچ هزینه‌ای با دستگاه نو تعویض شده یا کل مبلغ پرداختی به حساب خریدار مسترد می‌گردد. لازم است کارتن اصلی و اقلام همراه کالا تا پایان مهلت تست حفظ شوند.',
      },
      {
        id: 402,
        category_id: 4,
        question: 'چگونه محصول مناسب انتخاب کنم؟',
        answer:
          'برای انتخاب دقیق، ابتدا ابعاد محل نصب و عرض درب‌های ورودی را اندازه‌گیری کنید. سپس بر اساس جمعیت خانواده (مثلاً یخچال ۲۸ تا ۳۴ فوت و لباسشویی ۸ یا ۹ کیلویی برای خانواده ۳ تا ۵ نفره)، رده مصرف انرژی A+++ و نوع موتور اینورتر، مدل‌ها را در صفحه فروشگاه فیلتر و با ابزار «مقایسه تخصصی» کنار هم بررسی نمایید. همچنین صفحه «راهنمای خرید لوازم خانگی» و مشاوران تلفنی فروشگاه به صورت رایگان آماده راهنمایی شما هستند.',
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
          // Merge API FAQs with comprehensive default FAQs so all 8 required questions are always present
          const existingQuestions = new Set<string>();
          const mergedMap = new Map<string, FaqCategoryGroup>();

          DEFAULT_FAQ_CATEGORIES.forEach((defCat) => {
            mergedMap.set(defCat.slug, {
              ...defCat,
              faqs: [...defCat.faqs],
            });
            defCat.faqs.forEach((f) => existingQuestions.add(f.question.trim()));
          });

          res.categories.forEach((apiCat: any) => {
            const target = mergedMap.get(apiCat.slug) || mergedMap.get('warranty');
            if (target && Array.isArray(apiCat.faqs)) {
              apiCat.faqs.forEach((f: any) => {
                if (f?.question && !existingQuestions.has(f.question.trim())) {
                  target.faqs.push({
                    id: Number(f.id || Date.now() + Math.random()),
                    category_id: target.id,
                    question: f.question,
                    answer: f.answer,
                  });
                  existingQuestions.add(f.question.trim());
                }
              });
            }
          });

          setCategories(Array.from(mergedMap.values()));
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
      case 'installment':
        return CreditCard;
      default:
        return RotateCcw;
    }
  };

  return (
    <article className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-8" dir="rtl">
      <SeoHead
        title={`سوالات متداول خرید لوازم خانگی، ارسال و گارانتی | ${storeName || `فروشگاه ${brandName}`}`}
        description="پاسخ کامل به پرتکرارترین سوالات خریداران لوازم خانگی: اصالت کالا و گارانتی شرکتی، شرایط ارسال اکسپرس، خرید اقساطی بدون ضامن، پیگیری سفارش، نصب و شرایط مرجوعی ۷ روزه."
        keywords={[
          'سوالات متداول خرید لوازم خانگی',
          'شرایط گارانتی لوازم خانگی',
          'خرید اقساطی اسنپ پی',
          'شرایط تعویض و مرجوعی کالا',
          'پیگیری سفارش لوازم خانگی',
          'نصب لوازم خانگی توسط نماینده مجاز',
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
            <span>مرکز پاسخگویی و شفافیت خرید</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black leading-tight">
            سوالات متداول خرید، ارسال، اقساط و گارانتی لوازم خانگی
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            پیش از ثبت سفارش در {storeName}، پاسخ دقیق پرسش‌های متداول درباره اصالت کالا، نحوه ارسال، شرایط پرداخت اقساطی، نصب توسط تکنسین مجاز و ضمانت ۷ روزه تعویض را در این صفحه مطالعه نمایید.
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
                placeholder="جستجو در پرسش‌ها (مثلاً: گارانتی، اقساط، ارسال، مرجوعی، نصب)..."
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
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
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
              شرایط گارانتی و خدمات پس از فروش
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              مدارک لازم برای فعال‌سازی ضمانت‌نامه، موارد خارج از گارانتی و نحوه ثبت درخواست نصب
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
              قوانین خرید و مرجوعی کالا
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              ضوابط ثبت سفارش، لغو سفارش، مهلت ۷ روزه تست فنی و تعهدات متقابل خریدار و فروشگاه
            </p>
          </div>
        </Link>
      </section>

      {/* Direct Support Banner using Dynamic Settings */}
      <section
        aria-label="تماس مستقیم با مشاوران فروش"
        className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xs"
      >
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-lg">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>پاسخگویی مستقیم در ساعات کاری ({workingHours})</span>
          </div>
          <h2 className="text-lg font-black text-slate-900">
            پاسخ پرسش خود را پیدا نکردید؟
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            کارشناسان فروش و پشتیبانی {storeName} آماده راهنمایی تلفنی یا پاسخگویی به پیام‌های شما هستند.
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

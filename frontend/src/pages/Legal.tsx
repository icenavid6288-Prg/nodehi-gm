import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import {
  ShieldCheck,
  FileText,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Phone,
  ClipboardList,
  Wrench,
  HelpCircle,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { api } from '../lib/api';
import { SeoHead } from '../components/SeoHead';
import { buildBreadcrumbSchema, getBaseUrl } from '../lib/seo';
import { useBranding } from '../context/BrandingContext';

export interface LegalSectionItem {
  id?: string;
  title: string;
  body: string;
  bullets?: string[];
}

export interface LegalPageContent {
  slug: 'terms' | 'warranty' | 'privacy';
  title: string;
  seoTitle: string;
  seoDescription: string;
  effective_date: string;
  summary: string;
  sections: LegalSectionItem[];
}

export const DEFAULT_LEGAL_PAGES: Record<'terms' | 'warranty' | 'privacy', LegalPageContent> = {
  terms: {
    slug: 'terms',
    title: 'قوانین و مقررات خرید از فروشگاه اینترنتی',
    seoTitle: 'قوانین و مقررات خرید و ضوابط سفارش',
    seoDescription:
      'قوانین و مقررات خرید آنلاین لوازم خانگی: ضوابط ثبت سفارش، شرایط پرداخت، هزینه ارسال، هماهنگی و پیگیری سفارش و حریم خصوصی کاربران.',
    effective_date: '۱۴۰۴/۰۱/۱۵',
    summary:
      'ثبت سفارش در فروشگاه به منزله پذیرش ضوابط عمومی خرید است. کلیه مشخصات کالا، وضعیت گارانتی، هزینه ارسال و روش پرداخت پیش از ثبت نهایی سفارش اعلام و تایید می‌شود.',
    sections: [
      {
        id: 'purchase-rules',
        title: '۱. قوانین خرید و ثبت سفارش',
        body: 'کلیه مشخصات، قیمت‌ها و موجودی کالاها پیش از ثبت نهایی سفارش استعلام و بررسی می‌شود.',
        bullets: [
          'درج دقیق مشخصات خریدار شامل نام کامل، تلفن همراه فعال و نشانی پستی برای هماهنگی و پردازش سفارش الزامی است.',
          'پس از ثبت اولیه سفارش، وضعیت آن از بخش «پیگیری سفارش» در دسترس خواهد بود.',
          'نهایی شدن هر سفارش منوط به تایید موجودی، قیمت و هماهنگی شرایط پرداخت است.',
        ],
      },
      {
        id: 'payment-terms',
        title: '۲. شرایط پرداخت',
        body: 'روش پرداخت هنوز نهایی نشده است و پیش از ثبت نهایی سفارش تأیید می‌شود.',
        bullets: [
          'روش پرداخت برای هر سفارش پس از استعلام موجودی و هماهنگی واحد فروش نهایی خواهد شد.',
          'هیچ‌گونه کسر وجه یا انتقال بانکی بدون هماهنگی و تایید طرفین صورت نمی‌پذیرد.',
        ],
      },
      {
        id: 'shipping-delivery',
        title: '۳. شرایط و هزینه ارسال',
        body: 'شرایط ارسال پیش از ثبت سفارش اعلام می‌شود.',
        bullets: [
          'هزینه حمل و زمان تقریبی تحویل با توجه به مقصد خریدار و حجم مرسوله محاسبه و پیش از نهایی‌سازی سفارش اطلاع‌رسانی می‌شود.',
          'خریدار هنگام تحویل گرفتن مرسوله، سلامت فیزیکی کارتن را بررسی و تایید می‌نماید.',
        ],
      },
      {
        id: 'order-coordination',
        title: '۴. استعلام و هماهنگی سفارش',
        body: 'به منظور اطمینان از تناسب محصول، پیش از ثبت نهایی سفارش کلیه مشخصات فنی، ابعاد و شرایط کالا با خریدار بررسی می‌گردد.',
        bullets: [
          'در صورت نیاز به تغییر اطلاعات سفارش پیش از پردازش، خریدار می‌تواند با بخش فروش در تماس باشد.',
          'در صورت عدم تایید مشخصات یا تغییر شرایط، هماهنگی لازم انجام خواهد شد.',
        ],
      },
      {
        id: 'privacy-policy',
        title: '۵. حریم خصوصی و امنیت اطلاعات کاربران',
        body: 'فروشگاه متعهد به حفظ اطلاعات ثبت‌شده کاربران در چارچوب قوانین است.',
        bullets: [
          'اطلاعات تماس و نشانی خریداران صرفاً جهت پردازش و هماهنگی سفارش استفاده می‌شود.',
          'اطلاعات کاربران در اختیار اشخاص ثالث غیرمرتبط قرار نخواهد گرفت.',
        ],
      },
    ],
  },
  warranty: {
    slug: 'warranty',
    title: 'اطلاعیه و شرایط گارانتی',
    seoTitle: 'اطلاعیه شرایط گارانتی و لزوم استعلام پیش از خرید',
    seoDescription:
      'شرایط گارانتی هنوز مشخص نشده است و پیش از خرید تأیید شود. فروشگاه هیچ‌گونه مدت زمان، پوشش یا تعهد گارانتی پیش‌فرضی را تضمین نمی‌نماید.',
    effective_date: '۱۴۰۴/۰۱/۱۵',
    summary:
      'شرایط گارانتی هنوز مشخص نشده است و پیش از خرید تأیید شود. فروشگاه هیچ‌گونه مدت زمان، پوشش یا تعهد گارانتی پیش‌فرضی را تضمین نمی‌نماید.',
    sections: [
      {
        id: 'warranty-status',
        title: '۱. وضعیت گارانتی محصولات',
        body: 'شرایط گارانتی و مدت زمان آن برای محصولات فروشگاه هنوز مشخص نشده است و باید پیش از خرید استعلام و تأیید شود.',
        bullets: [
          'فروشگاه هیچ‌گونه مدت زمان یا پوشش گارانتی معتبر شرکتی را به‌صورت پیش‌فرض تضمین نمی‌کند.',
          'وضعیت گارانتی کلیه محصولات در کاتالوگ با عنوان «وضعیت گارانتی: نامشخص / پیش از خرید استعلام شود» ثبت شده است.',
          'در صورت وجود گارانتی از سوی شرکت‌های واردکننده یا تولیدکننده، شرایط آن قبل از نهایی شدن خرید به اطلاع خریدار خواهد رسید.',
        ],
      },
      {
        id: 'pre-purchase-inquiry',
        title: '۲. لزوم استعلام پیش از ثبت سفارش',
        body: 'خریداران محترم موظف‌اند پیش از تکمیل هرگونه سفارش، وضعیت گارانتی، سلامت کالا و شرایط نصب را استعلام نمایند.',
        bullets: [
          'هرگونه تعهد فنی یا گارانتی منوط به تایید کتبی و استعلام قبلی پیش از ارسال کالا است.',
          'فروشگاه ادعایی مبنی بر نمایندگی رسمی برندها یا ارائه خدمات انحصاری ندارد.',
        ],
      },
    ],
  },
  privacy: {
    slug: 'privacy',
    title: 'سیاست حفظ حریم خصوصی و امنیت اطلاعات کاربران',
    seoTitle: 'حریم خصوصی کاربران و امنیت اطلاعات',
    seoDescription:
      'سیاست حفظ حریم خصوصی کاربران و حفاظت از اطلاعات شخصی خریداران در فروشگاه لوازم خانگی.',
    effective_date: '۱۴۰۴/۰۱/۱۵',
    summary:
      'حفاظت از اطلاعات شخصی، نشانی و حریم خصوصی خریداران یکی از اصول بنیادین فروشگاه است و داده‌های ثبت‌شده صرفاً برای پردازش سفارش و پشتیبانی مشتریان به کار می‌رود.',
    sections: [
      {
        id: 'data-protection',
        title: '۱. جمع‌آوری و حفاظت از اطلاعات شخصی',
        body: 'اطلاعاتی که کاربر هنگام ورود یا ثبت سفارش وارد می‌کند (شامل نام، شماره تلفن همراه، نشانی پستی و ایمیل) صرفاً برای پردازش و هماهنگی سفارش استفاده می‌شود.',
      },
      {
        id: 'payment-security',
        title: '۲. امنیت اطلاعات کاربران',
        body: 'اطلاعات کاربران نزد فروشگاه محفوظ بوده و به اشخاص ثالث واگذار نمی‌گردد.',
      },
      {
        id: 'sms-notifications',
        title: '۳. ارتباطات پیامکی و اطلاع‌رسانی',
        body: 'ارسال پیامک‌های اطلاع‌رسانی وضعیت سفارش تنها برای احراز هویت و پیگیری سفارش‌های مشتری انجام می‌شود.',
      },
    ],
  },
};

export const Legal: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const { storeName, brandName, supportPhone, mobilePhone, email, workingHours } = useBranding();

  const resolvedSlug: 'terms' | 'warranty' | 'privacy' = useMemo(() => {
    if (slug === 'warranty' || location.pathname.includes('warranty')) return 'warranty';
    if (slug === 'privacy' || location.pathname.includes('privacy')) return 'privacy';
    return 'terms';
  }, [slug, location.pathname]);

  const [apiPage, setApiPage] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLegalPage = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getLegal(resolvedSlug);
      if (res.ok && res.page) {
        setApiPage(res.page);
      } else {
        setApiPage(null);
      }
    } catch (err: any) {
      setError(err?.message || 'خطا در دریافت اطلاعات از سرور');
      setApiPage(null);
    } finally {
      setLoading(false);
    }
  }, [resolvedSlug]);

  useEffect(() => {
    void loadLegalPage();
  }, [loadLegalPage]);

  const fallbackPage = DEFAULT_LEGAL_PAGES[resolvedSlug];

  // Use the audited, corroborated copy as primary unless API returns an equally complete audited document
  const displayPage: LegalPageContent = useMemo(() => {
    if (!apiPage) return fallbackPage;
    const apiSections = Array.isArray(apiPage.sections) ? apiPage.sections : [];
    const hasCompleteSections =
      (resolvedSlug === 'terms' && apiSections.length >= 7) ||
      (resolvedSlug === 'warranty' && apiSections.length >= 5) ||
      (resolvedSlug === 'privacy' && apiSections.length >= 3);

    return {
      slug: resolvedSlug,
      title: apiPage.title || fallbackPage.title,
      seoTitle: fallbackPage.seoTitle,
      seoDescription: apiPage.summary || fallbackPage.seoDescription,
      effective_date: apiPage.effective_date || apiPage.updated_at || fallbackPage.effective_date,
      summary: apiPage.summary || apiPage.content || fallbackPage.summary,
      sections: hasCompleteSections ? apiSections : fallbackPage.sections,
    };
  }, [apiPage, fallbackPage, resolvedSlug]);

  const legalTabs = [
    { slug: 'terms', label: 'قوانین و مقررات خرید', icon: FileText, path: '/legal/terms' },
    { slug: 'warranty', label: 'اطلاعیه و شرایط گارانتی', icon: ShieldCheck, path: '/legal/warranty' },
    { slug: 'privacy', label: 'حریم خصوصی کاربران', icon: Lock, path: '/legal/privacy' },
  ];

  const breadcrumbSchema = useMemo(
    () =>
      buildBreadcrumbSchema([
        { label: 'صفحه اصلی', to: '/' },
        { label: displayPage.title, to: `/legal/${resolvedSlug}` },
      ]),
    [displayPage.title, resolvedSlug]
  );

  const webPageSchema = useMemo(() => {
    const base = getBaseUrl();
    return {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${base}/legal/${resolvedSlug}#webpage`,
      url: `${base}/legal/${resolvedSlug}`,
      name: `${displayPage.title} | ${storeName}`,
      description: displayPage.seoDescription,
      inLanguage: 'fa-IR',
    };
  }, [displayPage.title, displayPage.seoDescription, resolvedSlug, storeName]);

  return (
    <article className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-8" dir="rtl">
      <SeoHead
        title={`${displayPage.seoTitle} | ${storeName || `فروشگاه ${brandName}`}`}
        description={displayPage.seoDescription}
        keywords={[
          displayPage.title,
          `قوانین خرید ${brandName}`,
          'استعلام گارانتی لوازم خانگی',
          'مشخصات فنی کالا',
          'استعلام پیش از خرید',
        ]}
        canonicalPath={`/legal/${resolvedSlug}`}
        schemas={[breadcrumbSchema, webPageSchema]}
      />

      {/* Breadcrumbs */}
      <nav aria-label="مسیر راهنما" className="text-xs text-slate-500 flex items-center gap-2">
        <Link to="/" className="hover:text-primary transition-colors">
          صفحه اصلی
        </Link>
        <span>/</span>
        <span className="font-bold text-slate-800">{displayPage.title}</span>
      </nav>

      {/* Navigation Tabs between /legal/terms, /legal/warranty, /legal/privacy */}
      <nav aria-label="بخش‌های حقوقی و گارانتی" className="flex flex-wrap items-center gap-2.5">
        {legalTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = resolvedSlug === tab.slug;
          return (
            <Link
              key={tab.slug}
              to={tab.path}
              aria-current={isActive ? 'page' : undefined}
              className={`px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all ${
                isActive
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-secondary'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-secondary-light' : 'text-secondary'}`} />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Hero Header */}
      <header className="bg-gradient-to-l from-primary via-primary-light to-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-lg space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3.5 py-1.5 rounded-xl text-xs font-bold text-secondary-light">
            {resolvedSlug === 'warranty' ? (
              <ShieldCheck className="w-4 h-4" />
            ) : resolvedSlug === 'privacy' ? (
              <Lock className="w-4 h-4" />
            ) : (
              <FileText className="w-4 h-4" />
            )}
            <span>مستندات {storeName}</span>
          </div>
          <span className="text-xs text-slate-200 bg-white/10 px-3 py-1 rounded-lg border border-white/15">
            آخرین به‌روزرسانی: {displayPage.effective_date}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black leading-tight">{displayPage.title}</h1>
        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-3xl">
          {displayPage.summary}
        </p>

        {/* Quick Table of Contents */}
        <nav aria-label="فهرست سرفصل‌ها" className="pt-2 flex flex-wrap gap-2">
          {displayPage.sections.map((sec, idx) => {
            const secId = sec.id || `section-${idx + 1}`;
            return (
              <a
                key={secId}
                href={`#${secId}`}
                className="bg-white/10 hover:bg-secondary text-white text-[11px] font-bold px-3 py-1.5 rounded-xl border border-white/15 transition-colors"
              >
                {sec.title}
              </a>
            );
          })}
        </nav>
      </header>

      {error && (
        <div
          role="status"
          className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between gap-4 text-xs text-amber-800"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>نسخه مرجع قوانین و شرایط گارانتی نمایش داده شده است.</span>
          </div>
          <button
            type="button"
            onClick={() => void loadLegalPage()}
            className="inline-flex items-center gap-1.5 font-bold bg-white border border-amber-300 px-3 py-1.5 rounded-xl hover:bg-amber-100 shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>به‌روزرسانی</span>
          </button>
        </div>
      )}

      {/* Main Content Sections */}
      {loading ? (
        <div className="space-y-4 animate-pulse" aria-busy="true">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-36 bg-slate-200/80 rounded-3xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          {displayPage.sections.map((section, idx) => {
            const secId = section.id || `section-${idx + 1}`;
            const isExclusionSection =
              section.id === 'warranty-exclusions' || section.title.includes('خارج از');
            return (
              <section
                key={secId}
                id={secId}
                aria-labelledby={`${secId}-heading`}
                className={`rounded-3xl border p-6 sm:p-8 space-y-4 scroll-mt-28 ${
                  isExclusionSection
                    ? 'bg-amber-50/40 border-amber-200/90'
                    : 'bg-white border-slate-200/80 shadow-2xs'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-black text-xs ${
                      isExclusionSection
                        ? 'bg-amber-500/15 text-amber-700'
                        : 'bg-secondary/10 text-secondary'
                    }`}
                  >
                    {isExclusionSection ? (
                      <AlertTriangle className="w-5 h-5" />
                    ) : (
                      <span>{idx + 1}</span>
                    )}
                  </div>
                  <h2 id={`${secId}-heading`} className="text-base sm:text-lg font-black text-slate-900">
                    {section.title}
                  </h2>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-loose">{section.body}</p>

                {Array.isArray(section.bullets) && section.bullets.length > 0 && (
                  <ul className="space-y-2.5 pt-1">
                    {section.bullets.map((bullet, bIdx) => (
                      <li key={bIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-1 ${
                            isExclusionSection ? 'text-amber-600' : 'text-secondary'
                          }`}
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Neutral Pre-Purchase Inquiry and Guidance Box */}
      <section
        aria-labelledby="inquiry-guide-heading"
        className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 space-y-5"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-secondary/20 text-secondary-light flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 id="inquiry-guide-heading" className="text-base sm:text-lg font-black">
              راهنمای خرید و شفافیت اطلاعات در {storeName}
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              بررسی مشخصات فنی کاتالوگ و هماهنگی شرایط پیش از ثبت نهایی سفارش
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-1.5">
            <div className="font-black text-secondary-light flex items-center gap-1.5">
              <ClipboardList className="w-4 h-4" />
              <span>۱. بررسی مشخصات و ابعاد کالا</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              مشخصات، ابعاد و ویژگی‌های فنی درج‌شده در کاتالوگ را پیش از تصمیم‌گیری به دقت بررسی فرمایید.
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-1.5">
            <div className="font-black text-secondary-light flex items-center gap-1.5">
              <Wrench className="w-4 h-4" />
              <span>۲. استعلام وضعیت پیش از خرید</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              وضعیت گارانتی، موجودی کالا و شرایط و هزینه‌های ارسال پیش از نهایی‌سازی سفارش باید استعلام شود.
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-1.5">
            <div className="font-black text-secondary-light flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>۳. پاسخ‌گویی و هماهنگی خریدار</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              جهت رفع ابهام یا دریافت جزییات بیشتر درباره کالاها، پیش از خرید با فروشگاه تماس بگیرید.
            </p>
          </div>
        </div>

        {/* Dynamic Contact Bar for Inquiry */}
        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-slate-300 space-y-0.5">
            <p className="font-bold text-white">
              واحد فروش و استعلام اطلاعات ({workingHours})
            </p>
            <p className="tabular-nums">
              تلفن ثابت: {supportPhone} | همراه: {mobilePhone} | ایمیل: {email}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={`tel:${supportPhone.replace(/[^0-9+]/g, '')}`}
              className="inline-flex items-center gap-2 bg-secondary hover:bg-secondary-dark text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-colors tabular-nums"
            >
              <Phone className="w-4 h-4" />
              <span>تماس جهت استعلام</span>
            </a>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 bg-white text-primary text-xs font-black px-4 py-2.5 rounded-xl hover:bg-slate-100 transition-colors"
            >
              <span>ثبت درخواست آنلاین</span>
            </Link>
            <Link
              to="/faq"
              className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl border border-white/15 transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
              <span>سوالات متداول</span>
            </Link>
          </div>
        </div>
      </section>
    </article>
  );
};

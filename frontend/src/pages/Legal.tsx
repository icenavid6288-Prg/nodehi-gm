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
    seoTitle: 'قوانین و مقررات خرید، ارسال، مرجوعی و حریم خصوصی',
    seoDescription:
      'قوانین و مقررات جامع خرید آنلاین لوازم خانگی: ضوابط ثبت سفارش، شرایط پرداخت نقدی و اقساطی، ارسال و تحویل، لغو سفارش، مرجوعی ۷ روزه و مسئولیت‌های خریدار و فروشگاه.',
    effective_date: '۱۴۰۳/۰۸/۱۵',
    summary:
      'ورود کاربران به وب‌سایت و ثبت سفارش در فروشگاه به منزله آگاهی کامل و پذیرش کلیه ضوابط زیر، منطبق با قانون تجارت الکترونیک جمهوری اسلامی ایران و قانون حمایت از حقوق مصرف‌کنندگان است.',
    sections: [
      {
        id: 'purchase-rules',
        title: '۱. قوانین خرید و ثبت سفارش',
        body: 'تمامی کالاهای ارائه‌شده در وب‌سایت، آکبند، اورجینال و دارای شناسه رسمی اصالت کالا هستند. ثبت سفارش در سایت در تمامی ساعات شبانه‌روز (۲۴/۷) امکان‌پذیر است و پردازش سفارش‌ها در روزهای کاری شنبه تا پنج‌شنبه انجام می‌گیرد.',
        bullets: [
          'درج صحیح مشخصات خریدار شامل نام کامل، کد ملی (جهت صدور فاکتور رسمی و ثبت گارانتی)، شماره تلفن همراه فعال و کد پستی ۱۰ رقمی الزامی است.',
          'پس از تکمیل فرآیند خرید، کد رهگیری سفارش از طریق پیامک برای خریدار ارسال شده و پیش‌فاکتور یا فاکتور در حساب کاربری قابل مشاهده است.',
          'قیمت‌های درج‌شده در سایت به تومان بوده و نهایی شدن سفارش منوط به تکمیل پرداخت اینترنتی یا تایید اعتبار اقساطی است.',
        ],
      },
      {
        id: 'payment-terms',
        title: '۲. شرایط پرداخت (نقدی، اقساطی و حواله بانکی)',
        body: 'تسویه‌حساب سفارش‌ها از طریق درگاه‌های امن بانکی عضو شبکه شتاب (متصل به شاپرک)، سرویس پرداخت اعتباری اقساطی یا حواله بانکی رسمی انجام می‌شود.',
        bullets: [
          'پرداخت اینترنتی با کلیه کارت‌های عضو شتاب و با رمز دوم پویا بدون هیچ‌گونه کارمزد اضافی انجام می‌گیرد.',
          'در خرید اقساطی ۴ ماهه (اسنپ‌پی)، قسط اول در لحظه خرید پرداخت شده و ۳ قسط بعدی به صورت ماهانه و بدون سود تسویه می‌شود.',
          'برای سفارش‌های با مبالغ بالاتر از سقف روزانه کارت بانکی یا خریدهای سازمانی، امکان پرداخت از طریق حواله پایا/ساتنا با هماهنگی واحد مالی فراهم است.',
        ],
      },
      {
        id: 'shipping-delivery',
        title: '۳. شرایط ارسال و تحویل کالا',
        body: 'کلیه مرسولات پیش از خروج از انبار از نظر سلامت فیزیکی بسته‌بندی کنترل شده و با بیمه کامل حوادث حمل‌ونقل ارسال می‌شوند.',
        bullets: [
          'ارسال در تهران و البرز برای سفارش‌های ثبت‌شده تا ساعت ۱۴ در همان روز و از طریق ناوگان اختصاصی انجام می‌شود.',
          'ارسال به سایر شهرها و مراکز استان‌ها از طریق باربری‌های مجاز و ویژه لوازم خانگی طی ۴۸ تا ۷۲ ساعت کاری صورت می‌گیرد.',
          'تحویل لوازم خانگی بزرگ درب ورودی ساختمان (طبق ضوابط شرکت‌های حمل‌ونقل) انجام شده و خریدار موظف است هنگام تحویل، سلامت ظاهری کارتن و پلمپ را بررسی و رسید تحویل را امضا نماید.',
        ],
      },
      {
        id: 'order-cancellation',
        title: '۴. شرایط لغو سفارش',
        body: 'مشتریان می‌توانند پیش از خروج مرسوله از انبار و تحویل به واحد باربری، درخواست لغو سفارش خود را ثبت نمایند.',
        bullets: [
          'برای لغو سفارش پیش از ارسال، کافی است با شماره پشتیبانی فروشگاه تماس گرفته و کد سفارش خود را اعلام فرمایید.',
          'در صورت لغو سفارش پیش از ارسال، ۱۰۰٪ مبلغ پرداختی بدون کسر هیچ‌گونه جریمه‌ای ظرف حداکثر ۲۴ الی ۴۸ ساعت کاری به همان شماره شبای حساب واریزکننده مسترد می‌شود.',
          'چنانچه سفارش تحویل باربری شده باشد، لغو سفارش منوط به بازگشت سالم بسته به انبار مرکزی و کسر هزینه حمل رفت‌وبرگشت خواهد بود.',
        ],
      },
      {
        id: 'returns-exchange',
        title: '۵. شرایط مرجوعی و تعویض ۷ روزه کالا',
        body: 'به منظور تضمین رضایت کامل مشتریان، کلیه محصولات دارای ۷ روز ضمانت بازگشت و تعویض از تاریخ تحویل فیزیکی هستند.',
        bullets: [
          'در صورت وجود هرگونه مغایرت مشخصات کالا با اطلاعات درج‌شده در فاکتور و سایت، کالا بدون باز شدن پلمپ و بدون هیچ هزینه‌ای تعویض می‌گردد.',
          'چنانچه در زمان نصب اولیه توسط تکنسین مجاز شرکت گارانتی‌کننده، نقص فنی ذاتی در دستگاه مشاهده و در برگه گزارش سرویس‌کار قید شود، دستگاه مشمول تعویض رایگان یا استرداد کامل وجه خواهد بود.',
          'نگهداری کارتن اصلی، فوم‌های محافظ و کلیه اقلام همراه کالا تا پایان مهلت ۷ روزه تست الزامی است.',
        ],
      },
      {
        id: 'responsibilities',
        title: '۶. مسئولیت خریدار و فروشگاه',
        body: 'شفافیت وظایف متقابل خریدار و فروشگاه ضامن حفظ اعتبار گارانتی و تجربه خرید ایمن است.',
        bullets: [
          'مسئولیت فروشگاه: تامین کالای ۱۰۰٪ اصل و آکبند، بسته‌بندی ایمن، ارسال در زمان مقرر، ارائه گارانتی معتبر شرکتی و پشتیبانی کامل تا مرحله نصب.',
          'مسئولیت خریدار: اندازه‌گیری دقیق ابعاد محل نصب و مسیر عبور پیش از خرید، عدم بازگشایی کارتن پلمپ لوازم بزرگ پیش از حضور نصاب مجاز، و استفاده از محافظ برق استاندارد.',
        ],
      },
      {
        id: 'privacy-policy',
        title: '۷. حریم خصوصی و امنیت اطلاعات کاربران',
        body: 'فروشگاه متعهد به حفاظت کامل از حریم خصوصی و اطلاعات شخصی ثبت‌شده توسط کاربران است.',
        bullets: [
          'اطلاعات تماس، کد ملی و آدرس مشتریان صرفاً جهت صدور فاکتور، ارسال مرسوله و ثبت گارانتی استفاده شده و تحت هیچ شرایطی در اختیار اشخاص ثالث قرار نمی‌گیرد.',
          'تراکنش‌های مالی مستقیماً در درگاه شاپرک انجام شده و فروشگاه هیچ‌گونه دسترسی به اطلاعات کارت بانکی یا رمز دوم کاربران ندارد.',
        ],
      },
    ],
  },
  warranty: {
    slug: 'warranty',
    title: 'شرایط گارانتی اصالت و خدمات پس از فروش',
    seoTitle: 'شرایط گارانتی، خدمات پس از فروش و نحوه ثبت درخواست نصب',
    seoDescription:
      'راهنمای کامل شرایط گارانتی لوازم خانگی، خدمات پس از فروش، موارد خارج از پوشش ضمانت‌نامه، مدارک لازم برای استفاده از گارانتی و روش ثبت درخواست نصب در محل.',
    effective_date: '۱۴۰۳/۰۸/۱۵',
    summary:
      'تمامی لوازم خانگی عرضه‌شده در فروشگاه دارای ضمانت اصالت ۱۰۰٪، شناسه رهگیری سامانه جامع تجارت و گارانتی معتبر شرکتی (۱۸ تا ۳۶ ماه گارانتی قطعات و تا ۱۰ سال ضمانت موتور/کمپرسور) هستند.',
    sections: [
      {
        id: 'warranty-conditions',
        title: '۱. شرایط گارانتی اصالت و سلامت فیزیکی',
        body: 'ضمانت‌نامه شرکتی همراه هر دستگاه، تضمین‌کننده سلامت فنی، اصالت قطعات و پشتیبانی رسمی شرکت واردکننده یا تولیدکننده در سراسر کشور است.',
        bullets: [
          'شروع دوره گارانتی از تاریخ نصب اولیه توسط نماینده مجاز شرکت گارانتی‌کننده یا تاریخ درج‌شده در فاکتور رسمی محاسبه می‌گردد.',
          'در طول دوره ضمانت، تعمیر یا تعویض قطعات معیوب ناشی از ایراد ذاتی کارخانه، طبق ضوابط برگ گارانتی بدون دریافت هزینه قطعه انجام می‌شود.',
          'کلیه کمپرسورهای اینورتر یخچال‌ها و موتورهای دایرکت درایو لباسشویی‌ها علاوه بر گارانتی عمومی، دارای ضمانت بلندمدت شرکتی (تا ۱۲۰ ماه) هستند.',
        ],
      },
      {
        id: 'after-sales-services',
        title: '۲. خدمات پس از فروش و نصب تخصصی در محل',
        body: 'شبکه گسترده خدمات پس از فروش در تمامی مراکز استان‌ها و شهرهای کشور، وظیفه نصب، آموزش کاربری، تامین قطعات اصلی و تعمیرات تخصصی را بر عهده دارد.',
        bullets: [
          'نصب، تراز کردن دستگاه، اتصال به لوله‌کشی آب و آموزش نحوه استفاده از برنامه‌ها در محل خریدار توسط تکنسین رسمی انجام می‌شود.',
          'تامین قطعات یدکی اورجینال و پشتیبانی فنی تا ۱۰ سال پس از تاریخ خرید تضمین شده است.',
          'در صورت بروز هرگونه خطای فنی در دوره گارانتی، کارشناس مجاز در کوتاه‌ترین زمان به نشانی مشتری اعزام می‌گردد.',
        ],
      },
      {
        id: 'warranty-exclusions',
        title: '۳. موارد خارج از پوشش گارانتی',
        body: 'موارد زیر طبق استانداردهای سراسری شرکت‌های گارانتی‌کننده، خارج از تعهد ضمانت‌نامه محسوب می‌شوند:',
        bullets: [
          'بازگشایی کارتن پلمپ و نصب یا راه‌اندازی دستگاه‌های بزرگ (یخچال، لباسشویی، ظرفشویی، تلویزیون و کولر گازی) توسط افراد غیرمجاز و خارج از شبکه نمایندگی رسمی.',
          'آسیب‌های ناشی از نوسانات شدید برق شهری در صورت عدم استفاده از محافظ برق استاندارد و پریز ارت‌دار.',
          'صدمات فیزیکی، ضربه‌خوردگی، شکستگی پنل یا شیشه، ریختن مایعات روی برد الکترونیکی و استفاده غیرخانگی (صنعتی یا تجاری) از دستگاه.',
          'مخدوش بودن یا کنده شدن برچسب شماره سریال بدنه دستگاه یا دستکاری و تعمیر توسط تعمیرکاران غیرمجاز.',
        ],
      },
      {
        id: 'warranty-documents',
        title: '۴. مدارک لازم برای استفاده از گارانتی',
        body: 'هنگام مراجعه تکنسین مجاز جهت نصب اولیه یا ارائه خدمات گارانتی، همراه داشتن مدارک زیر ضروری است:',
        bullets: [
          'اصل کارت یا برگه ضمانت‌نامه هولوگرام‌دار موجود در داخل کارتن محصول.',
          'فاکتور خرید ممهور یا نسخه چاپی/دیجیتال فاکتور صادرشده در حساب کاربری فروشگاه حاوی کد سفارش.',
          'برچسب سالم بارکد و شماره سریال (S/N) ثبت‌شده روی بدنه پشتی یا داخلی دستگاه.',
        ],
      },
      {
        id: 'service-request-steps',
        title: '۵. روش ثبت درخواست خدمات و نصب',
        body: 'برای هماهنگی نصب اولیه یا ثبت درخواست خدمات پس از فروش، مراحل ساده زیر را دنبال نمایید:',
        bullets: [
          'گام اول: پس از تحویل گرفتن کارتن پلمپ در منزل، از باز کردن چسب و بسته‌بندی کارتن خودداری فرمایید.',
          'گام دوم: با شماره مرکز تماس شرکت گارانتی‌کننده (درج‌شده روی جعبه و کارت ضمانت) یا شماره پشتیبانی فروشگاه تماس بگیرید.',
          'گام سوم: مدل دستگاه، شماره سریال و نشانی دقیق خود را اعلام کنید تا نزدیک‌ترین تکنسین مجاز در زمان هماهنگ‌شده به محل شما اعزام شود.',
          'گام چهارم: پس از نصب و تست کامل دستگاه توسط تکنسین، برگه گارانتی را مهر و امضا شده تحویل بگیرید.',
        ],
      },
    ],
  },
  privacy: {
    slug: 'privacy',
    title: 'سیاست حفظ حریم خصوصی و امنیت اطلاعات کاربران',
    seoTitle: 'حریم خصوصی کاربران و امنیت اطلاعات',
    seoDescription:
      'سیاست حفظ حریم خصوصی کاربران، امنیت تراکنش‌های بانکی شاپرک و حفاظت از اطلاعات شخصی خریداران در فروشگاه لوازم خانگی.',
    effective_date: '۱۴۰۳/۰۸/۱۵',
    summary:
      'حفاظت از اطلاعات شخصی، نشانی و حریم خصوصی خریداران یکی از اصول بنیادین فروشگاه است و تمامی داده‌ها تحت پروتکل‌های امن نگهداری می‌شوند.',
    sections: [
      {
        id: 'data-protection',
        title: '۱. جمع‌آوری و حفاظت از اطلاعات شخصی',
        body: 'اطلاعاتی که کاربر هنگام ثبت‌نام یا ثبت سفارش وارد می‌کند (شامل نام، شماره تلفن همراه، نشانی پستی و ایمیل) صرفاً برای پردازش سفارش، صدور فاکتور رسمی و هماهنگی ارسال و نصب استفاده می‌شود.',
      },
      {
        id: 'payment-security',
        title: '۲. امنیت درگاه‌های پرداخت و تراکنش‌های بانکی',
        body: 'تمامی پرداخت‌های آنلاین از طریق درگاه‌های رسمی شبکه الکترونیکی پرداخت کارت (شاپرک) انجام می‌پذیرد و هیچ‌گونه اطلاعات محرمانه بانکی در سرورهای فروشگاه ذخیره نمی‌شود.',
      },
      {
        id: 'sms-notifications',
        title: '۳. ارتباطات پیامکی و کدهای تایید (OTP)',
        body: 'ارسال کد یک‌بارمصرف ورود و پیامک‌های اطلاع‌رسانی وضعیت سفارش تنها از طریق سرشماره خدماتی رسمی فروشگاه صورت می‌گیرد.',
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

  // Merge API sections with fallback sections so all required legal/warranty headings are always complete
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
    { slug: 'warranty', label: 'شرایط گارانتی و خدمات پس از فروش', icon: ShieldCheck, path: '/legal/warranty' },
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
          'شرایط گارانتی لوازم خانگی',
          'ضمانت بازگشت ۷ روزه کالا',
          'خدمات پس از فروش لوازم خانگی',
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
            <span>مستندات رسمی {storeName}</span>
          </div>
          <span className="text-xs text-slate-300 bg-white/5 px-3 py-1 rounded-lg border border-white/10">
            آخرین بروزرسانی: {displayPage.effective_date}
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
            <span>نسخه مرجع مصوب قوانین و شرایط گارانتی نمایش داده شده است.</span>
          </div>
          <button
            type="button"
            onClick={() => void loadLegalPage()}
            className="inline-flex items-center gap-1.5 font-bold bg-white border border-amber-300 px-3 py-1.5 rounded-xl hover:bg-amber-100 shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>بروزرسانی</span>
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

      {/* Golden Guarantee Summary Box */}
      <section
        aria-labelledby="golden-commitments-heading"
        className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 space-y-5"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-secondary/20 text-secondary-light flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 id="golden-commitments-heading" className="text-base sm:text-lg font-black">
              تعهدات طلایی {storeName} به خریداران
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              تضمین کتبی اصالت کالا، سلامت فیزیکی تحویل و پشتیبانی مستقیم خدمات پس از فروش
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-1.5">
            <div className="font-black text-secondary-light flex items-center gap-1.5">
              <ClipboardList className="w-4 h-4" />
              <span>۱. تضمین ۱۰۰٪ اصالت و فاکتور رسمی</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              ارائه فاکتور معتبر همراه با درج شماره سریال بدنه و شناسه اصالت سامانه جامع تجارت برای تمامی کالاها.
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-1.5">
            <div className="font-black text-secondary-light flex items-center gap-1.5">
              <Wrench className="w-4 h-4" />
              <span>۲. نصب توسط تکنسین مجاز شرکتی</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              هماهنگی سریع اعزام نماینده مجاز شرکت گارانتی‌کننده جهت بازگشایی پلمپ، تراز و فعال‌سازی برگ ضمانت.
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-1.5">
            <div className="font-black text-secondary-light flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>۳. مهلت ۷ روزه تست و تعویض</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              تعویض بی‌قید و شرط کالا یا بازگشت کامل وجه در صورت تایید نقص فنی اولیه توسط سرویس‌کار مجاز.
            </p>
          </div>
        </div>

        {/* Dynamic Contact Bar for Warranty/Legal Support */}
        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-slate-300 space-y-0.5">
            <p className="font-bold text-white">
              واحد امور مشتریان، گارانتی و پیگیری خدمات ({workingHours})
            </p>
            <p className="tabular-nums">
              تلفن ثابت: {supportPhone} | همراه پشتیبانی: {mobilePhone} | ایمیل: {email}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={`tel:${supportPhone.replace(/[^0-9+]/g, '')}`}
              className="inline-flex items-center gap-2 bg-secondary hover:bg-secondary-dark text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-colors tabular-nums"
            >
              <Phone className="w-4 h-4" />
              <span>تماس با واحد گارانتی</span>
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

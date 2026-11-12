import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  ArrowLeft,
  Snowflake,
  WashingMachine,
  Sparkles,
  Tv,
  Zap,
  ShieldCheck,
  Ruler,
  ClipboardCheck,
  Phone,
  HelpCircle,
  RefreshCw,
  AlertCircle,
  Wind,
  Coffee,
  Flame,
  CheckSquare,
  Square,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { buildBreadcrumbSchema, getBaseUrl } from '../lib/seo';
import { useBranding } from '../context/BrandingContext';
import { api } from '../lib/api';

interface ApplianceGuideSection {
  id: string;
  title: string;
  categorySlug: string;
  categoryLabel: string;
  icon: React.ElementType;
  badge: string;
  summary: string;
  capacityGuide: string;
  dimensionsNote: string;
  energyNote: string;
  keyPoints: string[];
  recommendedSpecs: Array<{ label: string; value: string }>;
}

const APPLIANCE_GUIDES: ApplianceGuideSection[] = [
  {
    id: 'refrigerator-guide',
    title: 'راهنمای انتخاب یخچال و فریزر',
    categorySlug: 'refrigerator',
    categoryLabel: 'مشاهده یخچال و فریزرها',
    icon: Snowflake,
    badge: 'مهم‌ترین بخش آشپزخانه',
    summary:
      'یخچال و فریزر به صورت ۲۴ ساعته روشن است؛ بنابراین انتخاب ظرفیت متناسب با جمعیت خانواده، کمپرسور اینورتر کم‌مصرف و ابعاد دقیق محل استقرار اهمیت حیاتی دارد.',
    capacityGuide:
      'برای خانواده‌های ۲ تا ۳ نفره مدل‌های کمبی (۲۲ تا ۲۶ فوت)، برای خانواده‌های ۴ تا ۵ نفره مدل‌های ساید بای ساید (۲۸ تا ۳۲ فوت / حدود ۶۰۰ تا ۷۰۰ لیتر) و برای خانواده‌های پرجمعیت مدل‌های دوقلو (۳۸ تا ۴۰ فوت) بهترین گزینه هستند.',
    dimensionsNote:
      'پیش از خرید، عرض، عمق و ارتفاع کابینت و همچنین عرض چهارچوب درب ورودی ساختمان و آشپزخانه را اندازه‌گیری کنید. حداقل ۵ سانتی‌متر فضای خالی در پشت و طرفین برای گردش هوای کندانسور الزامی است.',
    energyNote:
      'مدل‌های مجهز به کمپرسور اینورتر خطی یا دیجیتال با رده انرژی A++ و A+++ تا ۴۰٪ برق کمتری مصرف کرده و صدای زیر ۳۸ دسی‌بل دارند.',
    keyPoints: [
      'وجود سیستم سرمایش دوگانه (Twin Cooling) جهت جلوگیری از ترکیب بوی فریزر و یخچال و حفظ طراوت سبزیجات',
      'فناوری بدون برفک (No Frost) کامل در هر دو کابین یخچال و فریزر',
      'آبریز و یخ‌ساز اتوماتیک متصل به آب شهری همراه با فیلتر تصفیه استاندارد',
      'قابلیت دسترسی سریع درب سوم (Door-in-Door / Food ShowCase) برای کاهش هدررفت سرما',
    ],
    recommendedSpecs: [
      { label: 'ظرفیت پیشنهادی خانواده ۴ نفره', value: '۲۸ تا ۳۲ فوت (۶۵۰ لیتر)' },
      { label: 'نوع موتور پیشنهادی', value: 'اینورتر دیجیتال / خطی' },
      { label: 'رده مصرف انرژی', value: 'A++ یا A+++' },
      { label: 'ضمانت کمپرسور', value: '۱۰ سال (۱۲۰ ماه)' },
    ],
  },
  {
    id: 'washer-guide',
    title: 'راهنمای انتخاب ماشین لباسشویی',
    categorySlug: 'washer',
    categoryLabel: 'مشاهده ماشین‌های لباسشویی',
    icon: WashingMachine,
    badge: 'شستشوی کم‌صدا و هوشمند',
    summary:
      'در انتخاب ماشین لباسشویی اتوماتیک، نوع انتقال نیرو (دایرکت درایو بدون تسمه)، ظرفیت دیگ به کیلوگرم و برنامه‌های شستشوی بهداشتی با بخار مهم‌ترین معیارهای تصمیم‌گیری هستند.',
    capacityGuide:
      'ظرفیت ۷ کیلوگرم برای ۱ تا ۲ نفر، ظرفیت ۸ و ۹ کیلوگرم برای خانواده‌های ۳ تا ۵ نفره (مناسب شستشوی روتختی و پتوی سبک) و ظرفیت ۱۰ کیلوگرم به بالا برای خانواده‌های پرجمعیت توصیه می‌شود.',
    dimensionsNote:
      'ابعاد استاندارد لباسشویی‌های مبله عرض ۶۰، عمق ۵۵ تا ۶۵ و ارتفاع ۸۵ سانتی‌متر است. هنگام اندازه‌گیری عمق، حداقل ۵ سانتی‌متر برای شلنگ‌های ورودی آب و فاضلاب در پشت دستگاه در نظر بگیرید.',
    energyNote:
      'موتورهای بدون تسمه (Inverter Direct Drive / EcoSilence Drive) اصطکاک مکانیکی را حذف کرده و مصرف برق را به رده A+++ می‌رسانند.',
    keyPoints: [
      'موتور دایرکت درایو (بدون تسمه) با لرزش بسیار کم و طول عمر بالای ۱۰ سال',
      'سرعت چرخش دیگ ۱۴۰۰ تا ۱۶۰۰ دور در دقیقه برای خشک‌کنندگی سریع‌تر لباس‌ها',
      'برنامه شستشو با بخار (Steam / AllergyPlus) برای حذف ۹۹.۹٪ باکتری‌ها و کاهش چروک لباس',
      'قابلیت افزودن لباس فراموش‌شده حین شستشو (AddWash / Add Item) و دیگ الماسه ضدآسیب به الیاف',
    ],
    recommendedSpecs: [
      { label: 'ظرفیت بهینه خانواده', value: '۸ یا ۹ کیلوگرم' },
      { label: 'نوع موتور', value: 'گیربکسی بدون تسمه (Direct Drive)' },
      { label: 'دور خشک‌کن', value: '۱۴۰۰ الی ۱۶۰۰ دور در دقیقه' },
      { label: 'سطح صدا در شستشو', value: 'کمتر از ۴۸ دسی‌بل' },
    ],
  },
  {
    id: 'dishwasher-guide',
    title: 'راهنمای انتخاب ماشین ظرفشویی',
    categorySlug: 'dishwasher',
    categoryLabel: 'مشاهده ماشین‌های ظرفشویی',
    icon: Sparkles,
    badge: 'صرفه‌جویی ۸۰٪ در مصرف آب',
    summary:
      'ماشین ظرفشویی استاندارد در هر چرخه کامل تنها ۹ تا ۱۱ لیتر آب مصرف می‌کند (در مقایسه با ۶۰ لیتر در شستشوی دستی) و ظروف را با دمای بالای ۷۰ درجه کاملاً استریل می‌نماید.',
    capacityGuide:
      'مدل‌های رومیزی (۶ تا ۸ نفره) برای آشپزخانه‌های کوچک بدون فضای زمینی مناسب‌اند؛ اما مدل‌های ایستاده ۱۴ و ۱۵ نفره سه سبده امکان شستشوی همزمان قابلمه‌ها و ظروف مهمانی را فراهم می‌کنند.',
    dimensionsNote:
      'ظرفشویی‌های ایستاده دارای عرض استاندارد ۶۰، عمق ۶۰ و ارتفاع ۸۵ سانتی‌متر هستند (در صورت باز شدن سقف دستگاه در برخی مدل‌ها، ارتفاع به ۸۲ سانتی‌متر برای قرارگیری زیر کابینت کاهش می‌یابد).',
    energyNote:
      'فناوری خشک‌کن سنگ زئولیت (Zeolith) در مدل‌های پیشرفته، رطوبت را جذب و بدون مصرف برق اضافه ظروف شیشه‌ای و پلاستیکی را کاملاً خشک می‌کند.',
    keyPoints: [
      'داشتن سبد سوم مجزا برای قاشق، چنگال و کفگیر و قابلیت تنظیم ارتفاع سبد میانی (RackMatic)',
      'برنامه شستشوی نیمه‌بار (Half Load) یا شستشوی منطقه‌ای (Dual Zone) برای تعداد ظروف کم',
      'سطح صدای زیر ۴۴ تا ۴۶ دسی‌بل (فوق‌العاده کم‌صدا، ایده‌آل برای آشپزخانه‌های اپن)',
      'سنسور تشخیص میزان کثیفی آب (AquaSensor) و سیستم ضدنشت آب (AquaStop)',
    ],
    recommendedSpecs: [
      { label: 'ظرفیت استاندارد', value: '۱۴ نفره (۳ سبد مجزا)' },
      { label: 'میزان مصرف آب در هر سیکل', value: '۹.۵ تا ۱۱ لیتر' },
      { label: 'تراز صدای استاندارد', value: '۴۲ تا ۴۶ دسی‌بل' },
      { label: 'جنس کابین داخلی', value: 'استیل ضدزنگ (Stainless Steel)' },
    ],
  },
  {
    id: 'tv-guide',
    title: 'راهنمای انتخاب تلویزیون',
    categorySlug: 'tv',
    categoryLabel: 'مشاهده تلویزیون‌ها',
    icon: Tv,
    badge: 'تصویر سینمایی 4K و گیمینگ',
    summary:
      'انتخاب سایز تلویزیون بر اساس فاصله نشیمن، نوع پنل (OLED، QLED یا Full Array LED) و نرخ نوسازی تصویر (Refresh Rate) تجربه‌ای چشم‌نواز برای تماشای فیلم و بازی رقم می‌زند.',
    capacityGuide:
      'برای فاصله نشیمن ۲ تا ۲.۵ متر سایز ۵۰ تا ۵۵ اینچ، برای فاصله ۲.۵ تا ۳.۵ متر سایز ۶۵ اینچ و برای سالن‌های بزرگ با فاصله بیش از ۳.۵ متر سایز ۷۵ اینچ به بالا استاندارد است.',
    dimensionsNote:
      'عرض تلویزیون ۵۵ اینچ حدود ۱۲۳ سانتی‌متر و مدل ۶۵ اینچ حدود ۱۴۵ سانتی‌متر است. در صورت نصب دیواری، استاندارد پایه VESA و استحکام دیوار را بررسی کنید.',
    energyNote:
      'پنل‌های جدید مجهز به سنسور روشنایی محیط (Eco Sensor) هستند که نور پس‌زمینه را متناسب با نور اتاق تنظیم کرده و مصرف انرژی را کاهش می‌دهند.',
    keyPoints: [
      'وضوح تصویر 4K Ultra HD به همراه پشتیبانی از استانداردهای HDR10+ و Dolby Vision',
      'نرخ نوسازی ۱۲۰ هرتز واقعی و درگاه HDMI 2.1 (با VRR و ALLM) برای کنسول‌های بازی PS5 و Xbox',
      'سیستم‌عامل هوشمند روان (Google TV، Android TV یا webOS) با قابلیت انتقال تصویر بی‌سیم موبایل',
      'توان خروجی صدای دالبی اتموس (Dolby Atmos) و درگاه خروجی صدای اپتیکال و eARC برای ساندبار',
    ],
    recommendedSpecs: [
      { label: 'سایز محبوب سالن ۳۰ متری', value: '۶۵ اینچ (فاصله ۲.۵ تا ۳.۵ متر)' },
      { label: 'رزولوشن و پنل', value: '4K UHD (QLED / OLED / Full Array)' },
      { label: 'نرخ نوسازی تصویر', value: '۶۰ هرتز (مصرف خانگی) / ۱۲۰ هرتز (گیمینگ)' },
      { label: 'درگاه‌های ارتباطی', value: 'HDMI 2.1, USB, Wi-Fi, Bluetooth' },
    ],
  },
];

const STANDARDS_COMPARISON = [
  {
    icon: Ruler,
    title: '۱. بررسی دقیق ظرفیت و ابعاد پیش از خرید',
    body: 'بزرگ‌ترین اشتباه رایج در خرید لوازم خانگی بزرگ، عدم اندازه‌گیری مسیر عبور (راهرو، آسانسور، پاگرد پله و چهارچوب درب آشپزخانه) است. همیشه علاوه بر فضای داخل کابینت، عرض درب‌ها را با احتساب لولا اندازه‌گیری کرده و حداقل ۵ تا ۱۰ سانتی‌متر حاشیه اطمینان برای تهویه پشت دستگاه در نظر بگیرید.',
  },
  {
    icon: Zap,
    title: '۲. استاندارد مصرف انرژی و فناوری اینورتر',
    body: 'لوازم خانگی دارای برچسب انرژی A++ و A+++ و موتورهای اینورتر دیجیتال/خطی، نه‌تنها هزینه قبض برق را تا ۴۰٪ کاهش می‌دهند، بلکه به دلیل حذف استارت‌های ناگهانی، نوسان برق کمتری ایجاد کرده و صدای کارکرد دستگاه را به حداقل می‌رسانند.',
  },
  {
    icon: ShieldCheck,
    title: '۳. گارانتی معتبر شرکتی و خدمات پس از فروش',
    body: 'اصالت کالا تنها با برگه گارانتی شرکتی معتبر و کد رهگیری سامانه جامع تجارت تضمین می‌شود. به خاطر داشته باشید که باز کردن کارتن پلمپ لوازم خانگی بزرگ باید منحصراً توسط سرویس‌کار مجاز شرکت گارانتی‌کننده انجام شود تا ضمانت‌نامه دستگاه ابطال نگردد.',
  },
];

const PRE_PURCHASE_CHECKLIST = [
  'عرض، عمق و ارتفاع محل نصب دستگاه در آشپزخانه را با متر دقیق اندازه‌گیری کرده‌ام.',
  'عرض چهارچوب درب ورودی ساختمان، آسانسور و درب آشپزخانه برای عبور دستگاه کافی است.',
  'ظرفیت دستگاه (فوت یخچال / کیلوگرم لباسشویی / نفر ظرفشویی) متناسب با تعداد اعضای خانواده است.',
  'محل نصب یخچال، لباسشویی و ظرفشویی به شیر آب شهری، پریز برق ارت‌دار و خروجی فاضلاب نزدیک است.',
  'رده مصرف انرژی دستگاه A+ به بالا بوده و ترجیحاً مجهز به موتور اینورتر کم‌مصرف است.',
  'رنگ بدنه دستگاه (سفید، نقره‌ای یا استیل) با سایر اجزای آشپزخانه هماهنگی دارد.',
  'از وجود گارانتی معتبر شرکتی و در دسترس بودن نمایندگی نصب در شهر محل سکونت اطمینان دارم.',
  'شرایط خرید نقدی یا اقساطی (۴ قسط اسنپ‌پی یا اقساط بلندمدت) را بررسی و انتخاب کرده‌ام.',
];

const FALLBACK_CATEGORIES = [
  { slug: 'refrigerator', name_fa: 'یخچال و ساید بای ساید', description: 'انواع یخچال فریزر و ساید اینورتر', icon: Snowflake },
  { slug: 'washer', name_fa: 'ماشین لباسشویی', description: 'لباسشویی‌های اتوماتیک دایرکت درایو', icon: WashingMachine },
  { slug: 'dishwasher', name_fa: 'ماشین ظرفشویی', description: 'ظرفشویی‌های ۱۴ نفره و رومیزی کم‌مصرف', icon: Sparkles },
  { slug: 'tv', name_fa: 'تلویزیون و سیستم صوتی', description: 'تلویزیون‌های هوشمند 4K و ساندبار', icon: Tv },
  { slug: 'air-conditioner', name_fa: 'کولر گازی و تهویه', description: 'اسپلیت‌های اینورتر سرد و گرم', icon: Wind },
  { slug: 'oven', name_fa: 'فر، هود و اجاق گاز', description: 'تجهیزات توکار مدرن آشپزخانه', icon: Flame },
  { slug: 'small-appliance', name_fa: 'لوازم خرد آشپزخانه', description: 'اسپرسوساز، سرخ‌کن بدون روغن و غذاساز', icon: Coffee },
];

export const Guides: React.FC = () => {
  const { storeName, brandName, supportPhone, workingHours } = useBranding();
  const [checkedItems, setCheckedItems] = useState<number[]>([0, 2, 6]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loadingCats, setLoadingCats] = useState(true);
  const [catError, setCatError] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    setLoadingCats(true);
    setCatError(null);
    try {
      const res = await api.getCategories();
      if (res.ok && Array.isArray(res.categories) && res.categories.length > 0) {
        setCategories(res.categories);
      } else {
        setCategories(FALLBACK_CATEGORIES);
      }
    } catch (err: any) {
      setCatError(err?.message || 'خطا در دریافت دسته‌بندی‌ها');
      setCategories(FALLBACK_CATEGORIES);
    } finally {
      setLoadingCats(false);
    }
  }, []);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  const toggleChecklist = (index: number) => {
    setCheckedItems((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const progressPercent = Math.round((checkedItems.length / PRE_PURCHASE_CHECKLIST.length) * 100);

  const breadcrumbSchema = useMemo(
    () =>
      buildBreadcrumbSchema([
        { label: 'صفحه اصلی', to: '/' },
        { label: 'راهنمای خرید لوازم خانگی', to: '/guides' },
      ]),
    []
  );

  const guideHowToSchema = useMemo(() => {
    const base = getBaseUrl();
    return {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: 'راهنمای خرید لوازم خانگی و چک‌لیست انتخاب جهیزیه',
      description:
        'مراحل گام‌به‌گام انتخاب یخچال و فریزر، ماشین لباسشویی، ماشین ظرفشویی و تلویزیون بر اساس ظرفیت، ابعاد، مصرف انرژی و گارانتی.',
      url: `${base}/guides`,
      inLanguage: 'fa-IR',
      step: APPLIANCE_GUIDES.map((g, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        name: g.title,
        text: `${g.summary} ${g.capacityGuide}`,
        url: `${base}/guides#${g.id}`,
      })),
    };
  }, []);

  return (
    <article className="max-w-7xl mx-auto px-4 py-8 sm:py-12 space-y-12" dir="rtl">
      <SeoHead
        title={`راهنمای خرید لوازم خانگی | انتخاب یخچال، لباسشویی، ظرفشویی و تلویزیون | ${storeName || `فروشگاه ${brandName}`}`}
        description="راهنمای جامع خرید لوازم خانگی و جهیزیه: نکات کلیدی انتخاب یخچال و فریزر، ماشین لباسشویی، ظرفشویی و تلویزیون، بررسی ظرفیت و ابعاد، مصرف انرژی، گارانتی و چک‌لیست قبل از خرید."
        keywords={[
          'راهنمای خرید لوازم خانگی',
          'راهنمای انتخاب یخچال و فریزر',
          'راهنمای خرید ماشین لباسشویی',
          'راهنمای خرید ماشین ظرفشویی',
          'راهنمای خرید تلویزیون',
          'چک لیست خرید جهیزیه',
        ]}
        canonicalPath="/guides"
        schemas={[breadcrumbSchema, guideHowToSchema]}
      />

      {/* Breadcrumbs */}
      <nav aria-label="مسیر راهنما" className="text-xs text-slate-500 flex items-center gap-2">
        <Link to="/" className="hover:text-primary transition-colors">
          صفحه اصلی
        </Link>
        <span>/</span>
        <span className="font-bold text-slate-800">راهنمای خرید لوازم خانگی</span>
      </nav>

      {/* Hero Section */}
      <header className="bg-gradient-to-l from-primary via-primary-light to-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-lg">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3.5 py-1.5 rounded-xl text-xs font-bold text-secondary-light">
            <BookOpen className="w-4 h-4" />
            <span>مرجع تخصصی انتخاب هوشمندانه و خرید جهیزیه</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black leading-tight">
            راهنمای خرید لوازم خانگی
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            خرید لوازم خانگی یک سرمایه‌گذاری بلندمدت برای آسایش خانواده است. در این راهنمای جامع، کارشناسان فنی {storeName} تمامی معیارهای استاندارد برای انتخاب یخچال و فریزر، ماشین لباسشویی، ماشین ظرفشویی و تلویزیون را به همراه بررسی ظرفیت، ابعاد، رده انرژی، شرایط گارانتی و چک‌لیست نهایی پیش از خرید گردآوری کرده‌اند.
          </p>

          {/* Quick Jump Anchor Navigation */}
          <nav aria-label="فهرست بخش‌های راهنما" className="pt-3 flex flex-wrap gap-2">
            {APPLIANCE_GUIDES.map((g) => (
              <a
                key={g.id}
                href={`#${g.id}`}
                className="bg-white/10 hover:bg-secondary text-white text-xs font-bold px-3.5 py-2 rounded-xl border border-white/15 transition-colors"
              >
                {g.title}
              </a>
            ))}
            <a
              href="#standards-section"
              className="bg-white/10 hover:bg-secondary text-white text-xs font-bold px-3.5 py-2 rounded-xl border border-white/15 transition-colors"
            >
              ظرفیت، انرژی و گارانتی
            </a>
            <a
              href="#checklist-section"
              className="bg-amber-400/20 hover:bg-amber-400/30 text-amber-200 text-xs font-bold px-3.5 py-2 rounded-xl border border-amber-300/30 transition-colors"
            >
              چک‌لیست قبل از خرید
            </a>
          </nav>
        </div>
      </header>

      {/* 4 Main Appliance Buying Guides */}
      <section aria-label="راهنمای تفکیکی محصولات اصلی" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              راهنمای تخصصی انتخاب ۴ کالای اصلی منزل
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              نکات فنی، فرمول محاسبه ظرفیت و ویژگی‌های کلیدی هر دستگاه پیش از ثبت سفارش
            </p>
          </div>
          <Link
            to="/shop"
            className="text-xs font-black text-secondary hover:underline inline-flex items-center gap-1.5"
          >
            <span>مشاهده کاتالوگ کامل محصولات</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {APPLIANCE_GUIDES.map((guide) => {
            const Icon = guide.icon;
            return (
              <section
                key={guide.id}
                id={guide.id}
                aria-labelledby={`${guide.id}-heading`}
                className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-xs scroll-mt-28"
              >
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-[11px] font-bold text-secondary-dark bg-secondary/10 px-2.5 py-0.5 rounded-full">
                          {guide.badge}
                        </span>
                        <h3 id={`${guide.id}-heading`} className="text-lg sm:text-xl font-black text-primary mt-1">
                          {guide.title}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {guide.summary}
                  </p>

                  {/* Capacity & Dimensions Highlight Box */}
                  <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2.5 text-xs">
                    <div>
                      <span className="font-black text-slate-800">ظرفیت مناسب: </span>
                      <span className="text-slate-600 leading-relaxed">{guide.capacityGuide}</span>
                    </div>
                    <div>
                      <span className="font-black text-slate-800">ابعاد و نصب: </span>
                      <span className="text-slate-600 leading-relaxed">{guide.dimensionsNote}</span>
                    </div>
                    <div>
                      <span className="font-black text-emerald-700">مصرف انرژی: </span>
                      <span className="text-slate-600 leading-relaxed">{guide.energyNote}</span>
                    </div>
                  </div>

                  {/* Key Technical Points */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-black text-slate-800">
                      مهم‌ترین ویژگی‌های فنی که باید بررسی کنید:
                    </h4>
                    <ul className="space-y-2 text-xs text-slate-600">
                      {guide.keyPoints.map((pt, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-relaxed">
                          <CheckCircle2 className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Quick Spec Matrix */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {guide.recommendedSpecs.map((spec, idx) => (
                      <div key={idx} className="bg-slate-50/80 border border-slate-200/60 rounded-xl p-2.5">
                        <span className="text-[10px] text-slate-400 font-bold block">{spec.label}</span>
                        <span className="text-xs font-black text-slate-800 mt-0.5 block">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Link to Category */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <Link
                    to={`/shop?category=${guide.categorySlug}`}
                    className="inline-flex items-center gap-2 bg-primary hover:bg-primary-light text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-colors"
                  >
                    <span>{guide.categoryLabel}</span>
                    <ArrowLeft className="w-4 h-4" />
                  </Link>
                  <Link
                    to={`/shop?category=${guide.categorySlug}&sort=popular`}
                    className="text-xs font-bold text-secondary hover:underline"
                  >
                    پرفروش‌ترین مدل‌ها
                  </Link>
                </div>
              </section>
            );
          })}
        </div>
      </section>

      {/* Section 5: Capacity, Dimensions, Energy, Warranty & After-Sales Service */}
      <section
        id="standards-section"
        aria-labelledby="standards-heading"
        className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 space-y-6 scroll-mt-28"
      >
        <div className="max-w-3xl space-y-2">
          <span className="text-xs font-black text-secondary bg-secondary/10 px-3 py-1 rounded-full">
            استانداردهای فنی و حقوقی خرید
          </span>
          <h2 id="standards-heading" className="text-xl sm:text-2xl font-black text-slate-900">
            بررسی ظرفیت، ابعاد، مصرف انرژی، گارانتی و خدمات پس از فروش
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            رعایت سه اصل استاندارد زیر تضمین می‌کند که دستگاه خریداری‌شده سال‌ها بدون افت راندمان کار کند و مشمول پوشش کامل ضمانت‌نامه شرکتی باقی بماند:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STANDARDS_COMPARISON.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-slate-50 rounded-2xl p-5 border border-slate-200/70 space-y-3"
              >
                <div className="w-11 h-11 rounded-2xl bg-primary text-white flex items-center justify-center">
                  <Icon className="w-5 h-5 text-secondary-light" />
                </div>
                <h3 className="text-sm font-black text-slate-900">{item.title}</h3>
                <p className="text-xs text-slate-600 leading-loose">{item.body}</p>
              </div>
            );
          })}
        </div>

        <div className="bg-secondary/10 border border-secondary/25 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-xs sm:text-sm font-black text-primary">
              شرایط دقیق گارانتی و مدارک لازم برای نصب رایگان را می‌دانید؟
            </h3>
            <p className="text-xs text-slate-600">
              جزئیات کامل نحوه فعال‌سازی گارانتی شرکتی، موارد خارج از ضمانت و ثبت درخواست سرویس‌کار مجاز را در صفحه گارانتی مطالعه کنید.
            </p>
          </div>
          <Link
            to="/legal/warranty"
            className="shrink-0 bg-primary text-white text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-primary-light transition-colors"
          >
            مشاهده شرایط گارانتی
          </Link>
        </div>
      </section>

      {/* Section 6: Interactive Pre-Purchase Checklist */}
      <section
        id="checklist-section"
        aria-labelledby="checklist-heading"
        className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 space-y-6 scroll-mt-28"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-black text-amber-700 bg-amber-50 px-3 py-1 rounded-lg">
              <ClipboardCheck className="w-4 h-4" />
              <span>ابزار تعاملی کنترل پیش از خرید</span>
            </div>
            <h2 id="checklist-heading" className="text-xl sm:text-2xl font-black text-slate-900">
              چک‌لیست قبل از خرید لوازم خانگی
            </h2>
            <p className="text-xs text-slate-500">
              موارد زیر را پیش از نهایی کردن سفارش بررسی و تیک بزنید تا از تناسب کامل دستگاه با منزل خود مطمئن شوید:
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 min-w-[210px] space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-600">آمادگی خرید شما:</span>
              <span className="text-primary font-black tabular-nums">{progressPercent}٪</span>
            </div>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-secondary transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-[11px] text-slate-500 block">
              {checkedItems.length} از {PRE_PURCHASE_CHECKLIST.length} مورد بررسی شده
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {PRE_PURCHASE_CHECKLIST.map((item, idx) => {
            const isChecked = checkedItems.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => toggleChecklist(idx)}
                aria-pressed={isChecked}
                className={`p-4 rounded-2xl border text-right flex items-start gap-3 transition-all ${
                  isChecked
                    ? 'bg-emerald-50/60 border-emerald-300 text-slate-900'
                    : 'bg-slate-50/60 border-slate-200 text-slate-700 hover:border-secondary'
                }`}
              >
                {isChecked ? (
                  <CheckSquare className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                )}
                <span className="text-xs sm:text-sm font-medium leading-relaxed">{item}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 7: Links to Related Store Categories */}
      <section aria-labelledby="related-categories-heading" className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 id="related-categories-heading" className="text-xl sm:text-2xl font-black text-slate-900">
              دسته‌بندی‌های مرتبط فروشگاه
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              مستقیماً وارد دسته‌بندی مورد نظر شوید و محصولات را بر اساس قیمت، برند و موجودی مقایسه کنید
            </p>
          </div>
          {catError && (
            <button
              type="button"
              onClick={() => void fetchCategories()}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-secondary hover:underline"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>بروزرسانی</span>
            </button>
          )}
        </div>

        {loadingCats ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 animate-pulse">
            {[...Array(7)].map((_, i) => (
              <div key={i} className="h-24 bg-slate-200 rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(categories.length > 0 ? categories : FALLBACK_CATEGORIES).map((cat: any) => {
              const matchedFallback = FALLBACK_CATEGORIES.find((f) => f.slug === cat.slug);
              const IconComponent = matchedFallback?.icon || Sparkles;
              return (
                <Link
                  key={cat.slug}
                  to={`/shop?category=${encodeURIComponent(cat.slug)}`}
                  className="bg-white rounded-2xl border border-slate-200/80 p-4 hover:border-secondary hover:shadow-sm transition-all flex items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0 group-hover:bg-secondary group-hover:text-white transition-colors">
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xs sm:text-sm font-black text-slate-800 group-hover:text-primary truncate">
                        {cat.name_fa || cat.name}
                      </h3>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {cat.description || matchedFallback?.description || 'مشاهده مدل‌ها و قیمت'}
                      </p>
                    </div>
                  </div>
                  <ArrowLeft className="w-4 h-4 text-slate-300 group-hover:text-secondary shrink-0 transition-transform group-hover:-translate-x-1" />
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom Consultation & FAQ Banner */}
      <section
        aria-label="مشاوره تلفنی رایگان"
        className="bg-gradient-to-l from-slate-900 via-primary to-primary-light text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
      >
        <div className="space-y-1.5">
          <h2 className="text-lg sm:text-xl font-black">
            نیاز به مشاوره تخصصی رایگان برای انتخاب مدل یا خرید جهیزیه دارید؟
          </h2>
          <p className="text-xs text-slate-200 leading-relaxed">
            کارشناسان فروش {storeName} در ساعات کاری ({workingHours}) آماده مقایسه مدل‌ها متناسب با بودجه شما هستند.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <a
            href={`tel:${supportPhone.replace(/[^0-9+]/g, '')}`}
            className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 bg-secondary hover:bg-secondary-dark text-white text-xs font-bold px-5 py-3.5 rounded-xl transition-colors tabular-nums"
          >
            <Phone className="w-4 h-4" />
            <span>تماس مستقیم: {supportPhone}</span>
          </a>
          <Link
            to="/faq"
            className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-3.5 rounded-xl border border-white/15 transition-colors"
          >
            <HelpCircle className="w-4 h-4" />
            <span>سوالات متداول</span>
          </Link>
          <Link
            to="/contact"
            className="w-full sm:w-auto text-center bg-white text-primary text-xs font-black px-5 py-3.5 rounded-xl hover:bg-slate-100 transition-colors"
          >
            فرم تماس با ما
          </Link>
        </div>
      </section>
    </article>
  );
};

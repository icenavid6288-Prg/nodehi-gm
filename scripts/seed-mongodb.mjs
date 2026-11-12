/**
 * ساخت و مقداردهی کالکشن‌های دیتابیس سندگرای MongoDB / NoSQL (در مسیر backend/database/mongodb/*.json)
 * بدون وابستگی به Prisma یا Next.js و بدون نیاز به ترمینال روی هاست سی‌پنل
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));

function makeObjectId(index) {
  const ts = Math.floor(Date.now() / 1000).toString(16).padStart(8, '0');
  const machine = '6e6f646568'; // "nodeh" in hex (10 chars)
  const counter = (index & 0xffffff).toString(16).padStart(6, '0');
  return (ts + machine + counter).slice(0, 24);
}

const CATEGORY_ICONS = {
  refrigerator: '❄️',
  washer: '🧺',
  dishwasher: '🍽️',
  tv: '📺',
  'air-conditioner': '💨',
  vacuum: '🧹',
  oven: '🍳',
  'small-appliance': '☕',
};

const CATEGORY_SVG_CONFIG = {
  refrigerator: { title: 'یخچال و ساید بای ساید', subtitle: 'Twin Cooling Inverter', color1: '#0F2A43', color2: '#12B5A5' },
  washer: { title: 'ماشین لباسشویی هوشمند', subtitle: 'EcoSilence Direct Drive', color1: '#1E293B', color2: '#0EA5E9' },
  dishwasher: { title: 'ماشین ظرفشویی ۱۴ نفره', subtitle: 'Zeolith Crystal Dry', color1: '#0F172A', color2: '#3B82F6' },
  tv: { title: 'تلویزیون هوشمند 4K OLED', subtitle: '120Hz Cinema Display', color1: '#111827', color2: '#6366F1' },
  'air-conditioner': { title: 'کولر گازی دوال اینورتر', subtitle: 'Ultra Quiet Cooling', color1: '#064E3B', color2: '#10B981' },
  vacuum: { title: 'جاروبرقی فوق‌کم‌صدا', subtitle: 'HEPA 13 Pro Filtration', color1: '#31102F', color2: '#E11D48' },
  oven: { title: 'فر توکار و اجاق صفحه‌ای', subtitle: 'Chef Convection Series', color1: '#431407', color2: '#EA580C' },
  'small-appliance': { title: 'اسپرسوساز و هواپز دیجیتال', subtitle: 'Barista Pro Series', color1: '#1C1917', color2: '#D97706' },
};

function generateCategoryIllustration(slug) {
  switch (slug) {
    case 'refrigerator':
      return `
        <rect x="125" y="55" width="150" height="225" rx="14" fill="#E2E8F0" stroke="#94A3B8" stroke-width="3"/>
        <rect x="131" y="61" width="66" height="213" rx="8" fill="#F8FAFC"/>
        <rect x="203" y="61" width="66" height="213" rx="8" fill="#F1F5F9"/>
        <line x1="199" y1="58" x2="199" y2="277" stroke="#64748B" stroke-width="3"/>
        <rect x="145" y="115" width="36" height="48" rx="6" fill="#0F2A43"/>
        <rect x="218" y="95" width="38" height="65" rx="6" fill="#0EA5E9" opacity="0.22" stroke="#0284C7" stroke-width="2"/>
        <rect x="188" y="110" width="4" height="60" rx="2" fill="#64748B"/>
        <rect x="206" y="110" width="4" height="60" rx="2" fill="#64748B"/>
      `;
    case 'washer':
      return `
        <rect x="120" y="65" width="160" height="210" rx="18" fill="#F8FAFC" stroke="#94A3B8" stroke-width="3"/>
        <rect x="120" y="65" width="160" height="42" rx="14" fill="#E2E8F0"/>
        <circle cx="200" cy="86" r="10" fill="#0F2A43"/>
        <rect x="228" y="78" width="36" height="16" rx="4" fill="#0F2A43"/>
        <circle cx="200" cy="175" r="56" fill="#0F2A43" stroke="#CBD5E1" stroke-width="8"/>
        <circle cx="200" cy="175" r="42" fill="#0EA5E9" opacity="0.35"/>
        <path d="M162 175 Q180 155 200 175 T238 175" fill="none" stroke="#FFFFFF" stroke-width="4"/>
      `;
    case 'dishwasher':
      return `
        <rect x="120" y="65" width="160" height="210" rx="14" fill="#F1F5F9" stroke="#94A3B8" stroke-width="3"/>
        <rect x="126" y="72" width="148" height="32" rx="6" fill="#0F2A43"/>
        <rect x="150" y="83" width="100" height="8" rx="4" fill="#38BDF8" opacity="0.7"/>
        <line x1="125" y1="115" x2="275" y2="115" stroke="#CBD5E1" stroke-width="3"/>
        <rect x="142" y="135" width="116" height="45" rx="8" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2" stroke-dasharray="6 4"/>
        <rect x="142" y="195" width="116" height="55" rx="8" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2" stroke-dasharray="6 4"/>
      `;
    case 'tv':
      return `
        <rect x="82" y="78" width="236" height="142" rx="10" fill="#0F172A" stroke="#475569" stroke-width="4"/>
        <rect x="90" y="86" width="220" height="126" rx="6" fill="url(#screen-${slug})"/>
        <circle cx="265" cy="120" r="18" fill="#F59E0B" opacity="0.85"/>
        <path d="M90 195 L155 140 L210 185 L255 150 L310 195 L310 212 L90 212 Z" fill="#1E293B" opacity="0.75"/>
        <path d="M165 220 L150 245 L250 245 L235 220 Z" fill="#64748B"/>
        <rect x="135" y="243" width="130" height="6" rx="3" fill="#475569"/>
      `;
    case 'air-conditioner':
      return `
        <rect x="85" y="105" width="230" height="78" rx="18" fill="#F8FAFC" stroke="#94A3B8" stroke-width="3"/>
        <rect x="100" y="160" width="200" height="12" rx="6" fill="#CBD5E1"/>
        <rect x="255" y="122" width="36" height="16" rx="4" fill="#064E3B"/>
        <text x="273" y="134" font-family="monospace" font-size="11" font-weight="bold" fill="#34D399" text-anchor="middle">21°C</text>
        <path d="M120 200 Q135 225 115 245" fill="none" stroke="#38BDF8" stroke-width="4" stroke-linecap="round"/>
        <path d="M200 200 Q200 228 200 248" fill="none" stroke="#38BDF8" stroke-width="4" stroke-linecap="round"/>
        <path d="M280 200 Q265 225 285 245" fill="none" stroke="#38BDF8" stroke-width="4" stroke-linecap="round"/>
      `;
    case 'vacuum':
      return `
        <ellipse cx="185" cy="190" rx="65" ry="46" fill="#E11D48" stroke="#9F1239" stroke-width="4"/>
        <ellipse cx="175" cy="182" rx="40" ry="24" fill="#1E293B"/>
        <circle cx="145" cy="218" r="20" fill="#0F172A" stroke="#94A3B8" stroke-width="4"/>
        <path d="M245 180 Q285 160 280 105 L280 85" fill="none" stroke="#64748B" stroke-width="8" stroke-linecap="round"/>
        <rect x="250" y="225" width="65" height="16" rx="6" fill="#1E293B"/>
      `;
    case 'oven':
      return `
        <rect x="115" y="70" width="170" height="195" rx="16" fill="#1E293B" stroke="#64748B" stroke-width="4"/>
        <rect x="125" y="80" width="150" height="32" rx="6" fill="#0F172A"/>
        <circle cx="155" cy="96" r="7" fill="#94A3B8"/>
        <circle cx="245" cy="96" r="7" fill="#94A3B8"/>
        <rect x="180" y="88" width="40" height="16" rx="4" fill="#EA580C" opacity="0.85"/>
        <rect x="132" y="124" width="136" height="118" rx="10" fill="#0F172A" stroke="#475569" stroke-width="3"/>
        <rect x="148" y="142" width="104" height="82" rx="6" fill="#F97316" opacity="0.28"/>
        <line x1="148" y1="185" x2="252" y2="185" stroke="#FDBA74" stroke-width="3"/>
      `;
    default:
      return `
        <rect x="115" y="80" width="85" height="170" rx="14" fill="#334155" stroke="#94A3B8" stroke-width="3"/>
        <rect x="132" y="145" width="50" height="65" rx="6" fill="#0F172A"/>
        <rect x="145" y="180" width="26" height="28" rx="4" fill="#F8FAFC"/>
        <rect x="215" y="105" width="78" height="145" rx="22" fill="#0F172A" stroke="#475569" stroke-width="3"/>
        <rect x="232" y="125" width="44" height="26" rx="6" fill="#0EA5E9" opacity="0.35"/>
        <rect x="248" y="170" width="12" height="45" rx="6" fill="#94A3B8"/>
      `;
  }
}

function generateCategorySvg(slug) {
  const cfg = CATEGORY_SVG_CONFIG[slug] || {
    title: 'لوازم خانگی نودهی',
    subtitle: 'Original Home Appliances',
    color1: '#0F2A43',
    color2: '#12B5A5',
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <defs>
    <linearGradient id="bg-${slug}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${cfg.color1}" />
      <stop offset="100%" stop-color="${cfg.color2}" />
    </linearGradient>
    <linearGradient id="screen-${slug}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0284C7" />
      <stop offset="50%" stop-color="#1E1B4B" />
      <stop offset="100%" stop-color="#10B981" />
    </linearGradient>
  </defs>
  <rect width="400" height="400" rx="36" fill="#F8FAFC" />
  <circle cx="200" cy="165" r="125" fill="url(#bg-${slug})" opacity="0.08" />
  ${generateCategoryIllustration(slug)}
  <rect x="48" y="302" width="304" height="64" rx="18" fill="url(#bg-${slug})" />
  <text x="200" y="330" font-family="Vazirmatn, Tahoma, sans-serif" font-size="17" font-weight="bold" fill="#FFFFFF" text-anchor="middle">${cfg.title}</text>
  <text x="200" y="352" font-family="sans-serif" font-size="11" font-weight="600" fill="#E2E8F0" opacity="0.9" text-anchor="middle">${cfg.subtitle}</text>
</svg>`;
}

const EMBEDDED_CATEGORIES = [
  { slug: 'refrigerator', name: 'یخچال و ساید بای ساید', nameEn: 'Refrigerator', description: 'انواع یخچال و ساید بای ساید اینورتر با گارانتی معتبر' },
  { slug: 'washer', name: 'ماشین لباسشویی', nameEn: 'Washing Machine', description: 'ماشین‌های لباسشویی اتوماتیک درب از جلو کم‌مصرف و بی‌صدا' },
  { slug: 'dishwasher', name: 'ماشین ظرفشویی', nameEn: 'Dishwasher', description: 'ماشین ظرفشویی مبله و رومیزی با رده انرژی A+++' },
  { slug: 'tv', name: 'تلویزیون و صوتی', nameEn: 'TV & Audio', description: 'تلویزیون‌های هوشمند 4K و سیستم‌های صوتی خانگی' },
  { slug: 'air-conditioner', name: 'کولر گازی و اسپلیت', nameEn: 'Air Conditioner', description: 'کولر گازی اینورتر کم‌مصرف با قابلیت سرمایش و گرمایش' },
  { slug: 'vacuum', name: 'جاروبرقی و نظافت', nameEn: 'Vacuum Cleaner', description: 'جاروبرقی‌های کیسه‌ای و مخزنی با مکش فوق‌العاده' },
  { slug: 'oven', name: 'فر، هود و اجاق گاز', nameEn: 'Oven & Stove', description: 'تجهیزات توکار آشپزخانه، هود هوشمند و اجاق گاز صفحه‌ای' },
  { slug: 'small-appliance', name: 'لوازم خرد آشپزخانه', nameEn: 'Small Appliances', description: 'سرخ‌کن بدون روغن، قهوه‌ساز، خردکن و غذاساز' },
];

const EMBEDDED_BRANDS = [
  { slug: 'samsung', name: 'سامسونگ', nameEn: 'Samsung', origin: 'کره جنوبی', description: 'پیشرو در نوآوری و لوازم خانگی هوشمند' },
  { slug: 'lg', name: 'ال‌جی', nameEn: 'LG', origin: 'کره جنوبی', description: 'کیفیت برتر و موتورهای اینورتر خطی' },
  { slug: 'bosch', name: 'بوش', nameEn: 'Bosch', origin: 'آلمان', description: 'استاندارد جهانی دوام، کیفیت و مهندسی آلمانی' },
  { slug: 'snowa', name: 'اسنوا', nameEn: 'Snowa', origin: 'ایران', description: 'بزرگترین تولیدکننده لوازم خانگی با خدمات گسترده' },
  { slug: 'daewoo', name: 'دوو', nameEn: 'Daewoo', origin: 'کره جنوبی / ایران', description: 'طراحی مدرن و عملکرد قدرتمند با ضمانت انتخاب' },
  { slug: 'philips', name: 'فیلیپس', nameEn: 'Philips', origin: 'هلند', description: 'تخصص برتر در لوازم خرد آشپزخانه و نظافت' },
  { slug: 'panasonic', name: 'پاناسونیک', nameEn: 'Panasonic', origin: 'ژاپن', description: 'دقت ژاپنی و کیفیت ماندگار' },
  { slug: 'sony', name: 'سونی', nameEn: 'Sony', origin: 'ژاپن', description: 'استاندارد مرجع کیفیت تصویر و سیستم‌های تصویری' },
];

const EMBEDDED_PRODUCTS = [
  {
    name: 'یخچال ساید بای ساید ۳۰ فوت سامسونگ مدل RS68',
    slug: 'samsung-side-by-side-rs68-30ft',
    category: 'refrigerator',
    brand: 'samsung',
    price: 89000000,
    compareAtPrice: 94000000,
    stock: 12,
    thumbnail: '/src/assets/images/hero_modern_kitchen_1794039281589.jpg',
    shortDescription: 'یخچال ساید بای ساید ۳۰ فوت با کمپرسور اینورتر دیجیتال و سیستم سرمایش دوگانه Twin Cooling',
    description: 'یخچال ساید بای ساید سامسونگ مدل RS68 با گنجایش ۶۶۸ لیتر، قابلیت اتصال به آب شهری، یخ‌ساز اتوماتیک باریک و فناوری SpaceMax برای حداکثر فضای داخلی.',
    attributes: { color: 'استیل دودی', energyRating: 'A++', inverter: true, installmentAvailable: true, readyToShip: true, warrantyMonths: 24 },
    specs: [{ label: 'ظرفیت', value: '۳۰ فوت (۶۶۸ لیتر)' }, { label: 'نوع کمپرسور', value: 'اینورتر دیجیتال' }, { label: 'یخ‌ساز و آبریز', value: 'اتوماتیک متصل به آب شهری' }],
    highlights: ['سیستم خنک‌کننده دوقلو Twin Cooling Plus', 'فناوری SpaceMax', 'گارانتی ۱۰ ساله کمپرسور'],
    rating: 4.9,
    reviewCount: 28,
  },
  {
    name: 'یخچال فریزر دوقلو ال‌جی مدل GR-B404',
    slug: 'lg-twin-refrigerator-gr-b404',
    category: 'refrigerator',
    brand: 'lg',
    price: 92000000,
    compareAtPrice: 98000000,
    stock: 8,
    shortDescription: 'یخچال و فریزر دوقلو ال‌جی با موتور اینورتر خطی، بدون برفک و کشوی حفظ رطوبت Moist Balance Crisper',
    description: 'دوقلوی محبوب ال‌جی با ۴۰ فوت فضای خالص ذخیره‌سازی، جریان هوای چندگانه Multi Air Flow و فیلتر بهداشتی هوای داخل کابین.',
    attributes: { color: 'نقره‌ای پلاتینیوم', energyRating: 'A+++', inverter: true, installmentAvailable: true, readyToShip: true, warrantyMonths: 24 },
    specs: [{ label: 'ظرفیت کل', value: '۴۰ فوت (۷۵۰ لیتر)' }, { label: 'موتور', value: 'Smart Inverter' }, { label: 'سیستم تهویه', value: 'Multi Air Flow' }],
    highlights: ['بدون برفک نوفراست', 'کمپرسور کم‌صدا', 'روشنایی یکنواخت LED'],
    rating: 4.8,
    reviewCount: 19,
  },
  {
    name: 'یخچال ساید بای ساید اسنوا سری هایپر مدل SN8-2261',
    slug: 'snowa-side-by-side-sn8-2261',
    category: 'refrigerator',
    brand: 'snowa',
    price: 68500000,
    compareAtPrice: 72000000,
    stock: 15,
    shortDescription: 'ساید بای ساید با طراحی مدرن درب سوم Food Show Case و کمپرسور نسل جدید پربازده اینورتر دیجیتال',
    description: 'مجهز به فیلتر تصفیه هوای نانو سیلور، سیستم کنترل سرمایش هوشمند Smart Cooling و سامانه گردش هوای سه‌بعدی.',
    attributes: { color: 'سفید متالیک', energyRating: 'A+', inverter: true, installmentAvailable: true, readyToShip: true, warrantyMonths: 24 },
    specs: [{ label: 'ظرفیت', value: '۲۷ فوت' }, { label: 'بار خانگی', value: 'دارد (درب سوم)' }, { label: 'فیلتر بوگیر', value: 'نانو کربن دوگانه' }],
    highlights: ['سامانه سرمایش سریع Super Cool', 'گارانتی ۱۲۴ ماهه کمپرسور', 'طراحی ارگونومیک ایرانی'],
    rating: 4.7,
    reviewCount: 34,
  },
  {
    name: 'ماشین لباسشویی ۹ کیلویی بوش سری ۸ مدل WAW32560',
    slug: 'bosch-washing-machine-waw32560-9kg',
    category: 'washer',
    brand: 'bosch',
    price: 49500000,
    compareAtPrice: 53000000,
    stock: 10,
    thumbnail: '/src/assets/images/hero_laundry_suite_1794039282738.jpg',
    shortDescription: 'لباسشویی ۹ کیلویی بوش ساخت آلمان با موتور EcoSilence Drive و فناوری ضدلرزش AntiVibration',
    description: 'لباسشویی فوق‌کم‌صدا با چرخش ۱۶۰۰ دور در دقیقه، سنسور هوشمند تشخیص وزن ActiveWater Plus و برنامه شستشوی آلرژی‌پلاس.',
    attributes: { color: 'سفید', energyRating: 'A+++', inverter: true, installmentAvailable: true, readyToShip: true, warrantyMonths: 36 },
    specs: [{ label: 'ظرفیت دیگ', value: '۹ کیلوگرم' }, { label: 'سرعت چرخش', value: '۱۶۰۰ دور در دقیقه' }, { label: 'کشور سازنده', value: 'آلمان' }],
    highlights: ['موتور بی‌صدا EcoSilence Drive', 'فناوری VarioDrum مراقبت از الیاف', 'برنامه ضدچروک'],
    rating: 5.0,
    reviewCount: 42,
  },
  {
    name: 'ماشین لباسشویی ۸ کیلویی ال‌جی مدل F4V5',
    slug: 'lg-washing-machine-f4v5-8kg',
    category: 'washer',
    brand: 'lg',
    price: 36800000,
    compareAtPrice: 39500000,
    stock: 14,
    shortDescription: 'لباسشویی ۸ کیلویی ال‌جی با هوش مصنوعی AI DD و فناوری بخارشوی ضدآلرژی Steam',
    description: 'موتور دایرکت درایو بدون تسمه با ۱۴ برنامه شستشو، قابلیت اضافه کردن لباس حین کار Add Item و اتصال Wi-Fi از طریق ThinQ.',
    attributes: { color: 'نقره‌ای', energyRating: 'A+++', inverter: true, installmentAvailable: true, readyToShip: true, warrantyMonths: 24 },
    specs: [{ label: 'ظرفیت', value: '۸ کیلوگرم' }, { label: 'سرعت چرخش', value: '۱۴۰۰ دور در دقیقه' }, { label: 'فناوری هوش مصنوعی', value: 'AI DD' }],
    highlights: ['فناوری بخارشوی Steam', 'موتور بدون تسمه Direct Drive', 'سیستم عیب‌یابی هوشمند'],
    rating: 4.8,
    reviewCount: 31,
  },
  {
    name: 'ماشین لباسشویی ۸ کیلویی دوو سری لایف مدل DWK-8540',
    slug: 'daewoo-washing-machine-dwk-8540-8kg',
    category: 'washer',
    brand: 'daewoo',
    price: 24900000,
    compareAtPrice: 27000000,
    stock: 18,
    shortDescription: 'لباسشویی اینورتر دایرکت درایو دوو با دیگ الماسه نسل جدید و سیستم حباب‌ساز نانو ایربابل',
    description: 'لباسشویی اقتصادی و باکیفیت دوو با محفظه شستشوی زمردی، سیستم چرخش آب ۱۴۰۰ دور و هیتر سرامیکی مقاوم در برابر رسوب.',
    attributes: { color: 'سفید', energyRating: 'A+++', inverter: true, installmentAvailable: true, readyToShip: true, warrantyMonths: 24 },
    specs: [{ label: 'ظرفیت', value: '۸ کیلوگرم' }, { label: 'موتور', value: 'دایرکت درایو ۱۴۰۰ دور' }, { label: 'حباب‌ساز', value: 'Air Bubble' }],
    highlights: ['۱۴ برنامه متنوع شستشو', 'شستشوی سریع ۱۹ دقیقه‌ای', 'موتور ۱۰ سال ضمانت'],
    rating: 4.7,
    reviewCount: 22,
  },
  {
    name: 'ماشین ظرفشویی ۱۴ نفره بوش سری ۸ مدل SMS8YCI01',
    slug: 'bosch-dishwasher-sms8yci01-14place',
    category: 'dishwasher',
    brand: 'bosch',
    price: 59000000,
    compareAtPrice: 63000000,
    stock: 6,
    shortDescription: 'ماشین ظرفشویی ۳ سبده بوش آلمان با خشک‌کن زئولیت Zeolith و بازوی شستشوی چندجهته',
    description: 'برترین مدل ظرفشویی بوش با مصرف آب تنها ۹.۵ لیتر در هر چرخه، سیستم فوق‌کم‌صدا ۴۳ دسی‌بل و سبدهای قابل تنظیم VarioFlex Pro.',
    attributes: { color: 'استیل ضدلک', energyRating: 'A+++', inverter: true, installmentAvailable: true, readyToShip: true, warrantyMonths: 36 },
    specs: [{ label: 'ظرفیت', value: '۱۴ نفره (۳ سبد)' }, { label: 'فناوری خشک‌کن', value: 'سنگ زئولیت طبیعی' }, { label: 'میزان صدا', value: '۴۳ دسی‌بل' }],
    highlights: ['خشک‌کن زئولیت با درخشش کریستال‌ها', 'سبد قاشق و چنگال مجزا', 'ساخت کشور آلمان'],
    rating: 5.0,
    reviewCount: 39,
  },
  {
    name: 'ماشین ظرفشویی ۱۴ نفره ال‌جی مدل DFB512',
    slug: 'lg-dishwasher-dfb512-14place',
    category: 'dishwasher',
    brand: 'lg',
    price: 38500000,
    compareAtPrice: 41000000,
    stock: 9,
    shortDescription: 'ظرفشویی توربو اینورتر ال‌جی با فناوری QuadWash و اسپری آب از چهار زاویه مختلف',
    description: 'مجهز به موتور Inverter Direct Drive، سیستم شستشوی دو منطقه‌ای Dual Zone برای شستشوی همزمان ظروف حساس و قابلمه‌ها.',
    attributes: { color: 'نقره‌ای تیتانیوم', energyRating: 'A+++', inverter: true, installmentAvailable: true, readyToShip: true, warrantyMonths: 24 },
    specs: [{ label: 'ظرفیت', value: '۱۴ نفره' }, { label: 'فناوری شستشو', value: 'QuadWash چهار بازویی' }, { label: 'موتور', value: 'Inverter Direct Drive' }],
    highlights: ['بازوی چهارگانه شستشوی کامل', 'سیستم کم‌صدا ۴۶ دسی‌بل', 'قابلیت دانلود برنامه‌های جدید'],
    rating: 4.8,
    reviewCount: 26,
  },
  {
    name: 'تلویزیون هوشمند ۶۵ اینچ سونی مدل 65X85L 4K 120Hz',
    slug: 'sony-smart-tv-65x85l-4k',
    category: 'tv',
    brand: 'sony',
    price: 76000000,
    compareAtPrice: 81000000,
    stock: 7,
    thumbnail: '/src/assets/images/showcase_smart_tv_1794039283603.jpg',
    shortDescription: 'تلویزیون ۶۵ اینچ سونی با پنل Full Array LED، پردازنده X1 4K HDR و رفرش‌ریت ۱۲۰ هرتز مخصوص بازی و فیلم',
    description: 'مجهز به سیستم صوتی دالبی اتموس، سیستم‌عامل گوگل تی‌وی Google TV و سازگاری کامل با کنسول‌های بازی پلی‌استیشن ۵.',
    attributes: { color: 'مشکی کرومی', energyRating: 'A', inverter: false, installmentAvailable: true, readyToShip: true, warrantyMonths: 18 },
    specs: [{ label: 'اندازه صفحه', value: '۶۵ اینچ 4K' }, { label: 'نرخ نوسازی', value: '۱۲۰ هرتز واقعی' }, { label: 'سیستم‌عامل', value: 'Google TV' }],
    highlights: ['نور پس‌زمینه Full Array LED', 'پورت HDMI 2.1 با VRR و ALLM', 'کیفیت تصویر سینمایی سونی'],
    rating: 4.9,
    reviewCount: 45,
  },
  {
    name: 'تلویزیون هوشمند ۵۵ اینچ سامسونگ مدل 55CU8000 Crystal 4K',
    slug: 'samsung-smart-tv-55cu8000-4k',
    category: 'tv',
    brand: 'samsung',
    price: 34500000,
    compareAtPrice: 37000000,
    stock: 16,
    shortDescription: 'تلویزیون کریستال ۵۵ اینچ سامسونگ با طراحی باریک AirSlim، کیفیت رنگ Dynamic Crystal Color و سیستم تایزن',
    description: 'وضوح تصویر 4K UHD، ریموت کنترل خورشیدی شارژی SolarCell، پشتیبانی از دستیار صوتی و امکان اتصال آسان به گوشی‌های هوشمند.',
    attributes: { color: 'مشکی باریک', energyRating: 'A+', inverter: false, installmentAvailable: true, readyToShip: true, warrantyMonths: 18 },
    specs: [{ label: 'اندازه', value: '۵۵ اینچ' }, { label: 'پردازنده', value: 'Crystal Processor 4K' }, { label: 'طراحی', value: 'AirSlim فوق‌باریک' }],
    highlights: ['رنگ‌های زنده Dynamic Crystal', 'ریموت خورشیدی سازگار با محیط‌زیست', 'سیستم‌عامل تایزن هوشمند'],
    rating: 4.7,
    reviewCount: 52,
  },
  {
    name: 'کولر گازی اینورتر ۲۴۰۰۰ ال‌جی سری آرت‌کول مدل Artcool Dual Inverter',
    slug: 'lg-air-conditioner-artcool-24000',
    category: 'air-conditioner',
    brand: 'lg',
    price: 74000000,
    compareAtPrice: 79000000,
    stock: 5,
    shortDescription: 'اسپلیت ۲۴۰۰۰ سرد و گرم ال‌جی با پنل شیشه‌ای مشکی آینه‌ای، کمپرسور دوال اینورتر و فیلتر یونایزر پلاسماستر',
    description: 'کاهش مصرف برق تا ۷۰٪ و خنک‌کنندگی ۴۰٪ سریع‌تر با تکنولوژی Dual Inverter و کنترل از راه دور از طریق Wi-Fi و اپلیکیشن ThinQ.',
    attributes: { color: 'مشکی آینه‌ای', energyRating: 'A+++', inverter: true, installmentAvailable: true, readyToShip: true, warrantyMonths: 60 },
    specs: [{ label: 'ظرفیت', value: '۲۴۰۰۰ BTU/h' }, { label: 'نوع عملکرد', value: 'سرمایش و گرمایش' }, { label: 'نوع گاز', value: 'R410a دوستدار محیط‌زیست' }],
    highlights: ['پنل شیشه‌ای لوکس آرت‌کول', 'کمپرسور دوال اینورتر با ۱۰ سال گارانتی', 'فیلتر پلاسمایی استریل هوا'],
    rating: 4.9,
    reviewCount: 18,
  },
  {
    name: 'کولر گازی اینورتر ۱۸۰۰۰ سامسونگ مدل Wind-Free',
    slug: 'samsung-air-conditioner-windfree-18000',
    category: 'air-conditioner',
    brand: 'samsung',
    price: 58000000,
    compareAtPrice: 62000000,
    stock: 8,
    shortDescription: 'کولر گازی ۱۸۰۰۰ سامسونگ با فناوری خنک‌کنندگی بدون باد مستقیم WindFree از طریق ۲۳۰۰۰ میکرو حفره',
    description: 'جلوگیری از احساس ناخوشایند باد سرد مستقیم، سیستم فیلتر بهداشتی Tri-Care و کمپرسور دیجیتال اینورتر بیست و سه هزار میکرو هول.',
    attributes: { color: 'سفید مات', energyRating: 'A++', inverter: true, installmentAvailable: true, readyToShip: true, warrantyMonths: 60 },
    specs: [{ label: 'ظرفیت', value: '۱۸۰۰۰ BTU/h' }, { label: 'فناوری منحصربه‌فرد', value: 'WindFree بدون باد مستقیم' }, { label: 'کمپرسور', value: 'Digital Inverter Boost' }],
    highlights: ['هوای خنک بدون باد آزاردهنده', 'مصرف انرژی تا ۷۷٪ کمتر در حالت ویندفری', 'فیلتر تصفیه ذرات معلق'],
    rating: 4.8,
    reviewCount: 23,
  },
  {
    name: 'جاروبرقی کیسه‌ای فیلیپس مدل FC9174 با توان ۲۲۰۰ وات',
    slug: 'philips-vacuum-cleaner-fc9174',
    category: 'vacuum',
    brand: 'philips',
    price: 13900000,
    compareAtPrice: 15200000,
    stock: 25,
    shortDescription: 'پرفروش‌ترین جاروبرقی فیلیپس با قدرت مکش ۵۰۰ وات واقعی، فیلتر بهداشتی HEPA 13 و پارویی توربو براش',
    description: 'مجهز به لوله تلسکوپی آلومینیومی، کیسه ۴ لیتری s-bag با دوام طولانی و سیم‌جمع‌کن خودکار با شعاع عملکرد ۱۰ متر.',
    attributes: { color: 'زرشکی متالیک', energyRating: 'A', inverter: false, installmentAvailable: true, readyToShip: true, warrantyMonths: 24 },
    specs: [{ label: 'توان موتور', value: '۲۲۰۰ وات' }, { label: 'قدرت مکش', value: '۵۰۰ وات' }, { label: 'نوع فیلتر', value: 'HEPA 13 ضدآلرژی' }],
    highlights: ['پارویی ویژه TriActive و توربو برای فرش و موی حیوانات', 'کیسه با گنجایش ۴ لیتر', 'فیلتراسیون ۹۹.۹۵٪ گرد و غبار'],
    rating: 4.9,
    reviewCount: 78,
  },
  {
    name: 'جاروبرقی کیسه‌ای بوش آلمان مدل BGL8GOLDIR سری طلایی',
    slug: 'bosch-vacuum-cleaner-bgl8goldir',
    category: 'vacuum',
    brand: 'bosch',
    price: 18400000,
    compareAtPrice: 19800000,
    stock: 20,
    shortDescription: 'جاروبرقی ۲۲۰۰ وات بوش ساخت آلمان با کیسه ۵ لیتری XXL و فناوری QuattroPower برای حداکثر مکش با کمترین مصرف',
    description: 'بدنه مشکی طلایی مات با پوشش ضدخش، سیم بلند ۱۵ متری با شعاع عمل گسترده و فیلتر بهداشتی قابل شستشوی اولترا هپا.',
    attributes: { color: 'مشکی طلایی', energyRating: 'A', inverter: false, installmentAvailable: true, readyToShip: true, warrantyMonths: 36 },
    specs: [{ label: 'توان', value: '۲۲۰۰ وات' }, { label: 'شعاع کارکرد', value: '۱۵ متر' }, { label: 'کشور سازنده', value: 'آلمان' }],
    highlights: ['کیسه فوق‌العاده جادار ۵ لیتری', 'سیستم PowerProtect با مکش پایدار در کیسه پر', 'ساخت کشور آلمان'],
    rating: 4.9,
    reviewCount: 64,
  },
  {
    name: 'سرخ‌کن بدون روغن فیلیپس مدل HD9270 ظرفیت ۶.۲ لیتر',
    slug: 'philips-airfryer-hd9270-xl',
    category: 'small-appliance',
    brand: 'philips',
    price: 8900000,
    compareAtPrice: 9700000,
    stock: 30,
    thumbnail: '/src/assets/images/showcase_espresso_airfryer_1794039284756.jpg',
    shortDescription: 'هواپز و سرخ‌کن بدون روغن فیلیپس سایز XL با تکنولوژی Rapid Air و صفحه نمایش لمسی با ۷ برنامه پخت آماده',
    description: 'کاهش ۹۰ درصدی مصرف روغن با پخت یکنواخت و ترد. سبد نچسب قابل شستشو در ماشین ظرفشویی و قابلیت گرم‌نگه‌دارنده خودکار.',
    attributes: { color: 'مشکی براق', energyRating: 'A', inverter: false, installmentAvailable: true, readyToShip: true, warrantyMonths: 24 },
    specs: [{ label: 'ظرفیت سبد', value: '۶.۲ لیتر (۱.۲ کیلوگرم سیب‌زمینی)' }, { label: 'توان مصرفی', value: '۲۰۰۰ وات' }, { label: 'تعداد برنامه‌های پیش‌فرض', value: '۷ برنامه لمسی' }],
    highlights: ['فناوری گردش هوای داغ Rapid Air', 'پخت سریع مرغ کامل و سبزیجات', 'شستشوی آسان قطعات'],
    rating: 4.9,
    reviewCount: 91,
  },
  {
    name: 'اسپرسوساز دلونگی مدل ددیکا EC685 پمپ ۱۵ بار',
    slug: 'delonghi-espresso-machine-dedica-ec685',
    category: 'small-appliance',
    brand: 'philips',
    price: 10400000,
    compareAtPrice: 11200000,
    stock: 22,
    thumbnail: '/src/assets/images/showcase_espresso_airfryer_1794039284756.jpg',
    shortDescription: 'اسپرسوساز نیمه‌صنعتی باریک دلونگی با پمپ ۱۵ بار ایتالیایی، نازل بخار حرفه‌ای کاپوچینو و سیستم حرارتی ترموبلاک',
    description: 'بدنه استیل ضدزنگ با عرض کم ۱۵ سانتی‌متر برای هر نوع آشپزخانه، امکان تهیه اسپرسو تک و دبل، لاته و کاپوچینوی خامه‌ای.',
    attributes: { color: 'استیل مات', energyRating: 'A', inverter: false, installmentAvailable: true, readyToShip: true, warrantyMonths: 24 },
    specs: [{ label: 'فشار بخار', value: '۱۵ بار ایتالیایی' }, { label: 'سیستم گرمایشی', value: 'Thermblock سریع ۴۰ ثانیه‌ای' }, { label: 'عرض دستگاه', value: '۱۵ سانتی‌متر فوق‌باریک' }],
    highlights: ['نازل بخار قابل تنظیم برای فوم شیر غلیظ', 'قابلیت استفاده از پودر قهوه و پد ESE', 'سینی دو طبقه برای ماگ بلند'],
    rating: 4.8,
    reviewCount: 84,
  },
];

function escapeXmlStr(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function normalizeSitemapDate(input, fallback) {
  if (!input) return fallback;
  const str = String(input).trim();
  const m = /^(\d{4}-\d{2}-\d{2})/.exec(str);
  if (m) return m[1];
  const d = new Date(str);
  if (!isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  return fallback;
}

export function buildSitemapPayload(products = [], categories = [], articles = [], baseUrl = 'https://nodehi.ir', brands = []) {
  const cleanBase = (baseUrl || 'https://nodehi.ir').replace(/\/+$/, '');
  const today = new Date().toISOString().slice(0, 10);

  const activeProducts = (products || []).filter((p) => p && p.slug && p.is_active !== false);
  const publishedArticles = (articles || []).filter((a) => a && a.slug && a.is_published !== false);
  const validCategories = (categories || []).filter((c) => c && c.slug);
  const validBrands = (brands || []).filter((b) => b && b.slug);

  const allDates = [
    today,
    ...activeProducts.map((p) => normalizeSitemapDate(p.updated_at || p.created_at, today)),
    ...publishedArticles.map((a) => normalizeSitemapDate(a.updated_at || a.created_at, today)),
  ].sort();
  const latestMod = allDates[allDates.length - 1] || today;

  const staticUrls = [
    { loc: '/', priority: '1.0', changefreq: 'daily', title: 'صفحه اصلی فروشگاه' },
    { loc: '/shop', priority: '0.9', changefreq: 'daily', title: 'فروشگاه محصولات' },
    { loc: '/blog', priority: '0.8', changefreq: 'daily', title: 'مجله تخصصی نودهی' },
    { loc: '/guides', priority: '0.8', changefreq: 'weekly', title: 'راهنمای خرید هوشمند' },
    { loc: '/loyalty', priority: '0.8', changefreq: 'weekly', title: 'خرید اقساطی و باشگاه مشتریان' },
    { loc: '/faq', priority: '0.7', changefreq: 'monthly', title: 'سوالات متداول' },
    { loc: '/track', priority: '0.6', changefreq: 'monthly', title: 'پیگیری سفارش' },
    { loc: '/about', priority: '0.6', changefreq: 'monthly', title: 'درباره نودهی' },
    { loc: '/contact', priority: '0.6', changefreq: 'monthly', title: 'تماس با ما' },
    { loc: '/legal/terms', priority: '0.4', changefreq: 'yearly', title: 'قوانین و مقررات' },
    { loc: '/legal/privacy', priority: '0.4', changefreq: 'yearly', title: 'حریم خصوصی' },
    { loc: '/legal/warranty', priority: '0.5', changefreq: 'yearly', title: 'شرایط گارانتی و اصالت' },
  ];

  const items = [];

  for (const u of staticUrls) {
    items.push({
      loc: `${cleanBase}${u.loc}`,
      lastmod: latestMod,
      changefreq: u.changefreq,
      priority: u.priority,
      type: 'static',
      title: u.title,
    });
  }

  for (const c of validCategories) {
    items.push({
      loc: `${cleanBase}/shop?category=${encodeURIComponent(c.slug)}`,
      lastmod: normalizeSitemapDate(c.updated_at, latestMod),
      changefreq: 'weekly',
      priority: '0.8',
      type: 'category',
      title: c.name_fa || c.name || c.slug,
    });
  }

  for (const b of validBrands) {
    items.push({
      loc: `${cleanBase}/shop?brand=${encodeURIComponent(b.slug)}`,
      lastmod: normalizeSitemapDate(b.updated_at, latestMod),
      changefreq: 'weekly',
      priority: '0.7',
      type: 'brand',
      title: b.name || b.slug,
    });
  }

  const sortedProducts = [...activeProducts].sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
  for (const p of sortedProducts) {
    const rawImg = p.thumbnail || (Array.isArray(p.images) && p.images[0]) || '';
    const imgLoc = rawImg
      ? /^https?:\/\//i.test(rawImg)
        ? rawImg
        : `${cleanBase}${rawImg.startsWith('/') ? '' : '/'}${rawImg}`
      : '';
    items.push({
      loc: `${cleanBase}/product/${encodeURIComponent(p.slug)}`,
      lastmod: normalizeSitemapDate(p.updated_at || p.created_at, today),
      changefreq: 'daily',
      priority: '0.9',
      type: 'product',
      title: p.name || p.slug,
      imageLoc: imgLoc,
      imageTitle: p.name || p.slug,
    });
  }

  const sortedArticles = [...publishedArticles].sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
  for (const a of sortedArticles) {
    const rawImg = a.cover_image || '';
    const imgLoc = rawImg
      ? /^https?:\/\//i.test(rawImg)
        ? rawImg
        : `${cleanBase}${rawImg.startsWith('/') ? '' : '/'}${rawImg}`
      : '';
    items.push({
      loc: `${cleanBase}/blog/${encodeURIComponent(a.slug)}`,
      lastmod: normalizeSitemapDate(a.updated_at || a.created_at, today),
      changefreq: 'weekly',
      priority: '0.8',
      type: 'article',
      title: a.title || a.slug,
      imageLoc: imgLoc,
      imageTitle: a.title || a.slug,
    });
  }

  const xmlUrls = items.map((item) => {
    const imgXml =
      item.imageLoc && item.imageTitle
        ? `\n    <image:image>\n      <image:loc>${escapeXmlStr(item.imageLoc)}</image:loc>\n      <image:title>${escapeXmlStr(item.imageTitle)}</image:title>\n    </image:image>`
        : '';
    return `  <url>\n    <loc>${escapeXmlStr(item.loc)}</loc>\n    <lastmod>${escapeXmlStr(item.lastmod)}</lastmod>\n    <changefreq>${item.changefreq}</changefreq>\n    <priority>${item.priority}</priority>${imgXml}\n  </url>`;
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${xmlUrls.join('\n')}\n</urlset>\n`;

  return {
    xml,
    stats: {
      totalUrls: items.length,
      staticCount: staticUrls.length,
      categoriesCount: validCategories.length,
      brandsCount: validBrands.length,
      productsCount: sortedProducts.length,
      articlesCount: sortedArticles.length,
      lastModified: new Date().toISOString().replace('T', ' ').slice(0, 19),
    },
    urls: items,
  };
}

export function generateSitemapXml(products, categories, articles, baseUrl = 'https://nodehi.ir', brands = []) {
  return buildSitemapPayload(products, categories, articles, baseUrl, brands).xml;
}

export function seedMongoCollections({ forceReset = false } = {}) {
  const mongoDir = join(root, 'backend', 'database', 'mongodb');
  const seedDataDir = join(root, 'backend', 'database', 'seeders', 'data');
  mkdirSync(mongoDir, { recursive: true });
  mkdirSync(seedDataDir, { recursive: true });

  // Always keep seeders/data sync so any PHP/Laravel script also has them
  writeFileSync(join(seedDataDir, 'categories.json'), JSON.stringify(EMBEDDED_CATEGORIES, null, 2), 'utf8');
  writeFileSync(join(seedDataDir, 'brands.json'), JSON.stringify(EMBEDDED_BRANDS, null, 2), 'utf8');
  writeFileSync(join(seedDataDir, 'products.json'), JSON.stringify(EMBEDDED_PRODUCTS, null, 2), 'utf8');

  // Ensure SVG product illustrations & slide banners exist in public/ and frontend/public/
  const imgDirs = [
    join(root, 'public', 'images', 'products'),
    join(root, 'backend', 'public', 'images', 'products'),
    join(root, 'frontend', 'public', 'images', 'products'),
  ];
  for (const dir of imgDirs) {
    mkdirSync(dir, { recursive: true });
    for (const slug of Object.keys(CATEGORY_SVG_CONFIG)) {
      writeFileSync(join(dir, `${slug}.svg`), generateCategorySvg(slug), 'utf8');
    }
  }

  // Copy generated studio photography into public/src/assets/images so both dev and production serve them
  const studioSrc = join(root, 'src', 'assets', 'images');
  if (existsSync(studioSrc)) {
    for (const targetStudio of [
      join(root, 'public', 'src', 'assets', 'images'),
      join(root, 'backend', 'public', 'src', 'assets', 'images'),
      join(root, 'frontend', 'public', 'src', 'assets', 'images'),
    ]) {
      mkdirSync(targetStudio, { recursive: true });
      cpSync(studioSrc, targetStudio, { recursive: true });
    }
  }

  const slideSrcDir = join(root, 'public', 'images', 'slides');
  if (existsSync(slideSrcDir)) {
    for (const sDir of [
      join(root, 'backend', 'public', 'images', 'slides'),
      join(root, 'frontend', 'public', 'images', 'slides'),
    ]) {
      mkdirSync(sDir, { recursive: true });
      cpSync(slideSrcDir, sDir, { recursive: true });
    }
  }

  // Generate robots.txt & sitemap.xml in public/, backend/public/, and root
  const robotsTxt = [
    'User-agent: *',
    'Allow: /',
    'Allow: /faq',
    'Allow: /guides',
    'Allow: /contact',
    'Allow: /legal/terms',
    'Allow: /legal/warranty',
    'Allow: /legal/privacy',
    'Disallow: /admin',
    'Disallow: /install',
    'Disallow: /api/',
    'Sitemap: https://noudalife.ir/sitemap.xml',
    'Sitemap: https://nodehi.ir/sitemap.xml',
    '',
  ].join('\n');
  const sitemapXml = generateSitemapXml(
    EMBEDDED_PRODUCTS,
    EMBEDDED_CATEGORIES,
    [
      { slug: 'refrigerator-buying-guide' },
      { slug: 'washing-machine-inverter-benefits' },
      { slug: 'smart-tv-4k-oled-vs-qled' },
      { slug: 'dishwasher-zeolith-technology' },
    ],
    'https://noudalife.ir',
    EMBEDDED_BRANDS
  );
  for (const pubRoot of [root, join(root, 'public'), join(root, 'backend', 'public')]) {
    mkdirSync(pubRoot, { recursive: true });
    writeFileSync(join(pubRoot, 'robots.txt'), robotsTxt, 'utf8');
    writeFileSync(join(pubRoot, 'sitemap.xml'), sitemapXml, 'utf8');
  }

  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

  const writeCol = (name, docs) => {
    writeFileSync(join(mongoDir, `${name}.json`), JSON.stringify(docs, null, 2), 'utf8');
  };

  // Always keep FAQ & Legal collections updated with the complete production content
  writeCol('faq_categories', [
    { _id: makeObjectId(821), id: 1, name: 'اصالت کالا، گارانتی و نصب', slug: 'warranty', icon: 'shield-check', order: 1 },
    { _id: makeObjectId(822), id: 2, name: 'ارسال، تحویل و پیگیری سفارش', slug: 'shipping', icon: 'truck', order: 2 },
    { _id: makeObjectId(823), id: 3, name: 'خرید اقساطی و روش‌های پرداخت', slug: 'installment', icon: 'credit-card', order: 3 },
    { _id: makeObjectId(824), id: 4, name: 'تعویض، مرجوعی و انتخاب محصول', slug: 'returns', icon: 'rotate-ccw', order: 4 },
  ]);

  writeCol('faqs', [
    {
      _id: makeObjectId(831),
      id: 101,
      category_id: 1,
      question: 'آیا کالاها اصل و دارای گارانتی هستند؟',
      answer:
        'بله، تمامی لوازم خانگی عرضه‌شده در فروشگاه صددرصد اصل، آکبند و دارای کد رهگیری سامانه جامع تجارت (شناسه اصالت کالا) هستند. کلیه محصولات بزرگ و کوچک با گارانتی معتبر شرکتی ۱۸ تا ۳۶ ماهه و ضمانت ۱۰ ساله موتور یا کمپرسور به همراه فاکتور رسمی ممهور ارائه می‌شوند.',
      order: 1,
    },
    {
      _id: makeObjectId(832),
      id: 102,
      category_id: 1,
      question: 'نصب و خدمات پس از فروش چگونه انجام می‌شود؟',
      answer:
        'پس از تحویل کالا، شما با شماره مرکز خدمات مجاز درج‌شده روی کارت گارانتی یا از طریق پشتیبانی فروشگاه تماس می‌گیرید تا تکنسین رسمی شرکت در محل حاضر شود. بازگشایی کارتن پلمپ، تراز دستگاه، تست اولیه و مهر کردن برگ ضمانت‌نامه منحصراً توسط نماینده مجاز شرکت گارانتی‌کننده انجام می‌شود تا گارانتی دستگاه فعال گردد.',
      order: 2,
    },
    {
      _id: makeObjectId(833),
      id: 201,
      category_id: 2,
      question: 'شرایط ارسال سفارش چیست؟',
      answer:
        'سفارش‌های ثبت‌شده در تهران و البرز در صورت ثبت تا ساعت ۱۴، در همان روز توسط ناوگان حمل تخصصی لوازم خانگی تحویل می‌شوند. برای سایر شهرها و استان‌ها، ارسال از طریق باربری‌های مجاز و پست ویژه به همراه بیمه کامل سلامت فیزیکی مرسوله طی ۴۸ تا ۷۲ ساعت کاری انجام می‌گیرد. همچنین سفارش‌های بالای سقف تعیین‌شده در سایت شامل ارسال رایگان هستند.',
      order: 1,
    },
    {
      _id: makeObjectId(834),
      id: 202,
      category_id: 2,
      question: 'چگونه سفارش را پیگیری کنم؟',
      answer:
        'بلافاصله پس از ثبت سفارش، یک کد رهگیری اختصاصی (مانند ORD-1403-XXXXX) از طریق پیامک برای شما ارسال می‌شود. با مراجعه به صفحه «پیگیری سفارش» در منوی بالای سایت و وارد کردن کد سفارش و شماره موبایل، می‌توانید وضعیت لحظه‌ای پردازش، بسته‌بندی، تحویل به باربری و کد مرسوله را مشاهده کنید.',
      order: 2,
    },
    {
      _id: makeObjectId(835),
      id: 301,
      category_id: 3,
      question: 'امکان خرید اقساطی وجود دارد؟',
      answer:
        'بله، دو روش خرید اقساطی فعال است: ۱) خرید اقساطی ۴ ماهه از طریق سرویس اعتباری اسنپ‌پی بدون نیاز به چک، ضامن یا سفته و بدون یک ریال کارمزد (پرداخت ۲۵٪ در لحظه خرید و ۳ قسط ماهانه مساوی). ۲) طرح اقساطی بلندمدت ۶ تا ۲۴ ماهه ویژه خرید جهیزیه و لوازم خانگی بزرگ با چک صیادی بنفش و تحویل فوری کالا.',
      order: 1,
    },
    {
      _id: makeObjectId(836),
      id: 302,
      category_id: 3,
      question: 'روش‌های پرداخت چیست؟',
      answer:
        'شما می‌توانید وجه سفارش را به یکی از روش‌های زیر پرداخت نمایید: ۱) پرداخت اینترنتی امن با کلیه کارت‌های بانکی عضو شبکه شتاب از طریق درگاه‌های شاپرک (زرین‌پال و بهپرداخت ملت)، ۲) پرداخت اعتباری ۴ قسطه اسنپ‌پی، و ۳) تسویه حساب از طریق حواله بانکی پایا یا ساتنا ویژه سفارش‌های سازمانی و مبالغ بالای سقف تراکنش روزانه کارت.',
      order: 2,
    },
    {
      _id: makeObjectId(837),
      id: 401,
      category_id: 4,
      question: 'شرایط تعویض یا مرجوعی چیست؟',
      answer:
        'تمامی کالاها دارای ضمانت ۷ روزه بازگشت و تعویض هستند. در صورتی که کالای تحویل‌شده با مشخصات فنی درج‌شده در فاکتور مغایرت داشته باشد، یا در زمان نصب اولیه توسط تکنسین مجاز شرکت دارای نقص فنی ذاتی تشخیص داده شود، کالا بدون هیچ هزینه‌ای با دستگاه نو تعویض شده یا کل مبلغ پرداختی به حساب خریدار مسترد می‌گردد. لازم است کارتن اصلی و اقلام همراه کالا تا پایان مهلت تست حفظ شوند.',
      order: 1,
    },
    {
      _id: makeObjectId(838),
      id: 402,
      category_id: 4,
      question: 'چگونه محصول مناسب انتخاب کنم؟',
      answer:
        'برای انتخاب دقیق، ابتدا ابعاد محل نصب و عرض درب‌های ورودی را اندازه‌گیری کنید. سپس بر اساس جمعیت خانواده (مثلاً یخچال ۲۸ تا ۳۴ فوت و لباسشویی ۸ یا ۹ کیلویی برای خانواده ۳ تا ۵ نفره)، رده مصرف انرژی A+++ و نوع موتور اینورتر، مدل‌ها را در صفحه فروشگاه فیلتر و با ابزار «مقایسه تخصصی» کنار هم بررسی نمایید. همچنین صفحه «راهنمای خرید لوازم خانگی» و مشاوران تلفنی فروشگاه به صورت رایگان آماده راهنمایی شما هستند.',
      order: 2,
    },
  ]);

  writeCol('legal_pages', [
    {
      _id: makeObjectId(841),
      id: 1,
      slug: 'terms',
      title: 'قوانین و مقررات خرید از فروشگاه اینترنتی',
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
            'تحویل لوازم خانگی بزرگ درب ورودی ساختمان انجام شده و خریدار موظف است هنگام تحویل، سلامت ظاهری کارتن و پلمپ را بررسی و رسید تحویل را امضا نماید.',
          ],
        },
        {
          id: 'order-cancellation',
          title: '۴. شرایط لغو سفارش',
          body: 'مشتریان می‌توانند پیش از خروج مرسوله از انبار و تحویل به واحد باربری، درخواست لغو سفارش خود را ثبت نمایند.',
          bullets: [
            'برای لغو سفارش پیش از ارسال، کافی است با شماره پشتیبانی فروشگاه تماس گرفته و کد سفارش خود را اعلام فرمایید.',
            'در صورت لغو سفارش پیش از ارسال، ۱۰۰٪ مبلغ پرداختی بدون کسر هیچ‌گونه جریمه‌ای ظرف حداکثر ۲۴ الی ۴۸ ساعت کاری به شماره شبای حساب واریزکننده مسترد می‌شود.',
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
    {
      _id: makeObjectId(842),
      id: 2,
      slug: 'warranty',
      title: 'شرایط گارانتی اصالت و خدمات پس از فروش',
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
    {
      _id: makeObjectId(843),
      id: 3,
      slug: 'privacy',
      title: 'سیاست حفظ حریم خصوصی و امنیت اطلاعات کاربران',
      effective_date: '۱۴۰۳/۰۸/۱۵',
      summary:
        'حفاظت از اطلاعات شخصی، نشانی و حریم خصوصی خریداران یکی از اصول بنیادین فروشگاه است و تمامی داده‌ها تحت پروتکل‌های امن نگهداری می‌شوند.',
      sections: [
        {
          id: 'data-protection',
          title: '۱. حفاظت از اطلاعات شخصی و نشانی مشتریان',
          body: 'فروشگاه اینترنتی متعهد می‌شود که اطلاعات ثبت‌شده کاربران (شامل نام، شماره تلفن همراه، کد پستی و نشانی محل تحویل) را با پروتکل‌های امنیتی محافظت نموده و صرفاً جهت پردازش و ارسال سفارش استفاده نماید.',
        },
        {
          id: 'payment-security',
          title: '۲. امنیت تراکنش‌های بانکی و اقساطی',
          body: 'کلیه پرداخت‌های آنلاین در بستر شاپرک و درگاه‌های رسمی بانکی انجام شده و فروشگاه هیچ‌گونه دسترسی به اطلاعات کارت بانکی یا رمز دوم مشتریان ندارد.',
        },
        {
          id: 'sms-notifications',
          title: '۳. ارتباطات پیامکی و اطلاع‌رسانی سفارش',
          body: 'کدهای یکبارمصرف ورود (OTP) و وضعیت مرحله‌به‌مرحله پردازش و ارسال سفارش تنها از طریق سرشماره خدماتی رسمی فروشگاه به شماره همراه ثبت‌شده مشتری ارسال می‌گردد.',
        },
      ],
    },
  ]);

  // If products.json already exists and not forceReset, return existing
  if (!forceReset && existsSync(join(mongoDir, 'products.json')) && existsSync(join(mongoDir, 'settings.json'))) {
    return mongoDir;
  }

  // 1. Users Collection
  writeCol('users', [
    {
      _id: makeObjectId(1),
      id: 1,
      name: 'مهندس کاوه نودهی (مدیر کل)',
      phone: '09120000000',
      email: 'admin@nodehi.ir',
      role: 'SUPER_ADMIN',
      phone_verified_at: now,
      created_at: now,
      updated_at: now,
    },
    {
      _id: makeObjectId(2),
      id: 2,
      name: 'سارا محمدی (مدیر فروش)',
      phone: '09121112233',
      email: 'sales@nodehi.ir',
      role: 'ADMIN',
      phone_verified_at: now,
      created_at: now,
      updated_at: now,
    },
    {
      _id: makeObjectId(3),
      id: 3,
      name: 'امیرحسین کریمی (پشتیبانی و لجستیک)',
      phone: '09123334455',
      email: 'support@nodehi.ir',
      role: 'SUPPORT',
      phone_verified_at: now,
      created_at: now,
      updated_at: now,
    },
    {
      _id: makeObjectId(4),
      id: 4,
      name: 'مریم احمدی (مشتری وفادار)',
      phone: '09351234567',
      email: 'maryam@example.com',
      role: 'USER',
      phone_verified_at: now,
      created_at: now,
      updated_at: now,
    },
  ]);

  // 2. Categories Collection
  const catMap = new Map();
  const categories = EMBEDDED_CATEGORIES.map((c, idx) => {
    const id = idx + 1;
    catMap.set(c.slug, id);
    return {
      _id: makeObjectId(100 + id),
      id,
      name: c.nameEn || c.name,
      name_fa: c.name,
      slug: c.slug,
      description: c.description || '',
      icon: CATEGORY_ICONS[c.slug] || '📦',
      image: `/images/products/${c.slug}.svg`,
      order: idx,
      created_at: now,
      updated_at: now,
    };
  });
  writeCol('categories', categories);

  // 3. Brands Collection
  const brandMap = new Map();
  const brands = EMBEDDED_BRANDS.map((b, idx) => {
    const id = idx + 1;
    brandMap.set(b.slug, id);
    return {
      _id: makeObjectId(200 + id),
      id,
      name: b.nameEn || b.name,
      name_fa: b.name,
      slug: b.slug,
      logo: null,
      country: b.origin || '',
      description: b.description || '',
      order: idx,
      created_at: now,
      updated_at: now,
    };
  });
  writeCol('brands', brands);

  // 4. Products & Reviews Collections
  const reviews = [];
  const products = EMBEDDED_PRODUCTS.map((p, idx) => {
    const id = idx + 1;
    const catId = catMap.get(p.category) || 1;
    const brandId = brandMap.get(p.brand) || 1;
    const attrs = p.attributes || {};
    const specsObj = {};
    if (Array.isArray(p.specs)) {
      for (const s of p.specs) {
        if (s && s.label && s.value) specsObj[s.label] = s.value;
      }
    }
    const colors = attrs.color
      ? Array.from(new Set([attrs.color, 'سفید', 'نقره‌ای']))
      : ['نقره‌ای', 'سفید'];
    const svgThumb = `/images/products/${p.category}.svg`;
    const thumb = p.thumbnail || svgThumb;
    const imagesList = p.thumbnail ? [p.thumbnail, svgThumb] : [svgThumb];
    const warrantyMonths = attrs.warrantyMonths || 24;

    reviews.push({
      _id: makeObjectId(3000 + id),
      id,
      product_id: id,
      user_id: null,
      author_name: 'مریم احمدی',
      rating: 5,
      title: 'کیفیت ساخت عالی و اصالت کالا',
      comment:
        'محصول کاملاً اصل با برچسب اصالت و گارانتی رسمی تحویل شد. ارسال و بسته‌بندی نودهی عالی بود.',
      status: 'APPROVED',
      is_verified_purchase: true,
      created_at: now,
      updated_at: now,
    });

    return {
      _id: makeObjectId(1000 + id),
      id,
      name: p.name,
      name_en: p.slug.replace(/-/g, ' ').toUpperCase(),
      slug: p.slug,
      sku: `NDH-${1000 + id}`,
      dkp: `DKP-1420${String(id).padStart(2, '0')}`,
      dkpc: `8831${String(id).padStart(2, '0')}`,
      torob_enabled: true,
      digikala_synced_at: now,
      category_id: catId,
      category_slug: p.category,
      brand_id: brandId,
      brand_slug: p.brand,
      price: p.price,
      compare_price: p.compareAtPrice ?? null,
      stock: p.stock ?? 10,
      images: imagesList,
      thumbnail: thumb,
      short_description: p.shortDescription || '',
      description: p.description || '',
      specs: specsObj,
      features: p.highlights || [],
      colors,
      tags: p.tags || [],
      energy_grade: attrs.energyRating || 'A++',
      warranty: `${warrantyMonths} ماه گارانتی معتبر شرکتی`,
      is_inverter: Boolean(attrs.inverter),
      has_installment: attrs.installmentAvailable !== false,
      is_ready_to_ship: attrs.readyToShip !== false,
      is_active: true,
      views_count: 40 + idx * 7,
      sales_count: 12 + (idx % 9) * 3,
      rating_cache: p.rating || 4.8,
      reviews_count_cache: p.reviewCount || 12,
      created_at: now,
      updated_at: now,
    };
  });
  writeCol('products', products);
  writeCol('reviews', reviews);

  // 5. Coupons Collection
  const rawCoupons = [
    ['NODEHI10', 'PERCENT', 10, 5000000, 5000000],
    ['WELCOME15', 'PERCENT', 15, 10000000, 7500000],
    ['NOWRUZ20', 'PERCENT', 20, 20000000, 10000000],
    ['NODEHI1403', 'PERCENT', 10, 1000000, 5000000],
    ['FIRST50', 'FIXED', 200000, 2000000, null],
  ];
  writeCol(
    'coupons',
    rawCoupons.map((c, idx) => ({
      _id: makeObjectId(400 + idx + 1),
      id: idx + 1,
      code: c[0],
      type: c[1],
      value: c[2],
      min_order_amount: c[3],
      max_discount_amount: c[4],
      usage_limit: 1000,
      used_count: 0,
      is_active: true,
      created_at: now,
      updated_at: now,
    }))
  );

  // 6. Orders Collection
  writeCol('orders', [
    {
      _id: makeObjectId(501),
      id: 1,
      order_number: 'ORD-14030715-DEMO1',
      user_id: 1,
      customer_name: 'علی رضایی',
      phone: '09120000000',
      province: 'تهران',
      city: 'تهران',
      address: 'خیابان ولیعصر، بالاتر از میدان ونک، پلاک ۴۲',
      postal_code: '1968765432',
      subtotal: 89000000,
      discount: 0,
      shipping_cost: 0,
      total: 89000000,
      status: 'PROCESSING',
      payment_status: 'PAID',
      payment_method: 'zarinpal',
      tracking_code: 'POST-140398120',
      items: [
        {
          product_id: 1,
          product_name: 'یخچال ساید بای ساید ۳۰ فوت سامسونگ مدل RS68',
          product_slug: 'samsung-side-by-side-rs68-30ft',
          thumbnail: '/src/assets/images/hero_modern_kitchen_1794039281589.jpg',
          price: 89000000,
          quantity: 1,
          total: 89000000,
          color: 'استیل دودی',
        },
      ],
      created_at: now,
      updated_at: now,
    },
  ]);

  // 7. Settings Collection
  const defaultHeroSlides = [
    {
      id: 'side-by-side',
      eyebrow: 'کلکسیون ویژه آشپزخانه مدرن',
      title: 'یخچال‌های ساید بای ساید اینورتر با گارانتی ۱۰ ساله',
      description:
        'ترکیب مهندسی روز و طراحی مینیمال؛ ارسال اکسپرس همان‌روز در تهران و کرج به همراه نصب رایگان توسط تکنسین رسمی.',
      primary: { href: '/shop?category=refrigerator', label: 'مشاهده یخچال‌ها' },
      secondary: { href: '/loyalty', label: 'خرید اقساطی ۴ ماهه' },
      icon: 'refrigerator',
      background: 'from-primary via-primary-light to-primary-dark',
      bullets: ['ارسال همان‌روز', 'نصب رایگان شرکتی', 'گارانتی ۱۰ ساله کمپرسور'],
      image: '/src/assets/images/hero_modern_kitchen_1794039281589.jpg',
      imageMode: 'split',
    },
    {
      id: 'washer',
      eyebrow: 'فناوری شستشوی فوق‌کم‌صدا',
      title: 'ماشین لباسشویی دایرکت درایو با اقساط بدون ضامن',
      description:
        'ظرفیت‌های ۸ و ۹ کیلوگرمی با رده انرژی A+++، موتور بدون تسمه و سیستم بخارشوی ضدآلرژی با تسویه ۴ قسط اسنپ‌پی.',
      primary: { href: '/shop?category=washer', label: 'مشاهده لباسشویی‌ها' },
      secondary: { href: '/loyalty', label: 'محاسبه اقساط آنلاین' },
      icon: 'washer',
      background: 'from-secondary-dark via-secondary to-secondary-light',
      bullets: ['اقساط بدون چک و ضامن', 'رده انرژی A+++', 'بخارشوی ضدحساسیت'],
      image: '/src/assets/images/hero_laundry_suite_1794039282738.jpg',
      imageMode: 'split',
    },
    {
      id: 'ready',
      eyebrow: 'سینمای خانگی و صوتی',
      title: 'تلویزیون‌های هوشمند 4K 120Hz آماده ارسال فوری',
      description:
        'تجربه تصویر سینمایی با پنل‌های نسل جدید سونی و سامسونگ؛ تضمین سلامت فیزیکی کالا و پرداخت امن.',
      primary: { href: '/shop?category=tv', label: 'مشاهده تلویزیون‌ها' },
      secondary: { href: '/shop?ready=1', label: 'کالاهای آماده ارسال' },
      icon: 'tv',
      background: 'from-slate-900 via-primary to-primary-dark',
      bullets: ['نرخ نوسازی ۱۲۰ هرتز', 'گارانتی معتبر شرکتی', 'تحویل اکسپرس'],
      image: '/src/assets/images/showcase_smart_tv_1794039283603.jpg',
      imageMode: 'split',
    },
  ];

  const rawSettings = [
    ['store_name', 'فروشگاه لوازم خانگی نودهی', 'general'],
    ['brand_name', 'نودهی', 'general'],
    ['tagline', 'مرجع تخصصی لوازم خانگی اصیل', 'general'],
    ['logo_url', '', 'general'],
    ['primary_color', '#0F2A43', 'general'],
    ['secondary_color', '#12B5A5', 'general'],
    ['accent_color', '#FF6B35', 'general'],
    ['hero_slides', JSON.stringify(defaultHeroSlides), 'pages'],
    ['phone', '021-91000000', 'general'],
    ['mobile', '09120000000', 'general'],
    ['email', 'info@nodehi.ir', 'general'],
    ['address', 'تهران، خیابان ولیعصر، بالاتر از پارک ساعی، پلاک ۱۲۳، طبقه سوم', 'general'],
    ['free_shipping_threshold', '5000000', 'shipping'],
    ['working_hours', 'شنبه تا پنجشنبه، ۹ صبح تا ۹ شب', 'general'],
    ['seo_title', 'فروشگاه لوازم خانگی نودهی | خرید آنلاین با ضمانت اصالت و اقساط', 'seo'],
    [
      'seo_description',
      'فروشگاه اینترنتی لوازم خانگی نودهی؛ خرید آنلاین یخچال ساید بای ساید، ماشین لباسشویی، ظرفشویی، تلویزیون و کولر گازی با ضمانت اصالت، ارسال سریع و اقساط اسنپ‌پی.',
      'seo',
    ],
    [
      'seo_keywords',
      'فروشگاه لوازم خانگی نودهی، خرید یخچال ساید بای ساید، ماشین لباسشویی بوش، ظرفشویی ال جی، خرید اقساطی لوازم خانگی',
      'seo',
    ],
  ];
  writeCol(
    'settings',
    rawSettings.map((s, idx) => ({
      _id: makeObjectId(600 + idx + 1),
      id: idx + 1,
      key: s[0],
      value: s[1],
      group: s[2],
      is_public: true,
      created_at: now,
      updated_at: now,
    }))
  );

  // 8. Payment Gateways Collection
  writeCol('payment_gateways', [
    {
      _id: makeObjectId(701),
      id: 1,
      code: 'snappay',
      name: 'snappay',
      title: 'پرداخت اقساطی اسنپ‌پی (۴ قسط ماهانه بدون کارمزد و ضامن)',
      description: 'پرداخت ۲۵٪ در لحظه خرید و ۳ قسط مساوی ماهانه از طریق سرویس اعتباری اسنپ‌پی',
      driver: 'snappay',
      merchant_id: 'SNAPP-MERCHANT-NODEHI',
      base_url: 'https://api.snapppay.ir',
      client_id: 'nodehi_snappay_client',
      client_secret: 'snapp_sec_98a76b54c321',
      username: 'nodehi_merchant',
      min_amount: 1000000,
      max_amount: 100000000,
      installments_count: 4,
      is_active: true,
      order: 1,
    },
    {
      _id: makeObjectId(702),
      id: 2,
      code: 'zarinpal',
      name: 'zarinpal',
      title: 'درگاه پرداخت امن زرین‌پال (کلیه کارت‌های عضو شتاب)',
      description: 'اتصال مستقیم و امن به شاپرک با صدور آنی کد رهگیری و فاکتور رسمی',
      driver: 'zarinpal',
      merchant_id: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx',
      base_url: 'https://api.zarinpal.com/pg/v4/payment',
      is_active: true,
      order: 2,
    },
    {
      _id: makeObjectId(703),
      id: 3,
      code: 'mellat',
      name: 'mellat',
      title: 'درگاه مستقیم بانک ملت (بهپرداخت ملت)',
      description: 'پرداخت مستقیم اینترنتی از طریق ترمینال شاپرکی بانک ملت',
      driver: 'behpardakht',
      merchant_id: '7845129',
      base_url: 'https://bpm.shaparak.ir/pgwchannel/services/pgw',
      is_active: true,
      order: 3,
    },
    {
      _id: makeObjectId(704),
      id: 4,
      code: 'card_to_card',
      name: 'card_to_card',
      title: 'تسویه حساب پایا / ساتنا (ویژه سفارش‌های سازمانی و مبالغ بالا)',
      description: 'ثبت سفارش و هماهنگی با واحد مالی جهت صدور پیش‌فاکتور رسمی',
      driver: 'offline',
      merchant_id: 'IR820120000000009876543210',
      is_active: true,
      order: 4,
    },
  ]);

  // 8b. SMS Messages Log Collection
  writeCol('sms_messages', [
    {
      _id: makeObjectId(751),
      id: 1,
      provider: 'kavenegar',
      receptor: '09120000000',
      pattern_code: 'nodehi-otp-verify',
      type: 'OTP',
      message: 'کد تایید ورود به فروشگاه لوازم خانگی نودهی: 12345',
      status: 'DELIVERED',
      endpoint: 'https://api.kavenegar.com/v1/API_KEY/verify/lookup.json',
      created_at: now,
    },
    {
      _id: makeObjectId(752),
      id: 2,
      provider: 'kavenegar',
      receptor: '09351234567',
      pattern_code: 'nodehi-order-placed',
      type: 'ORDER_PLACED',
      message: 'مشتری گرامی، سفارش شما با کد ORD-14030715-DEMO1 ثبت شد و در حال آماده‌سازی است.',
      status: 'DELIVERED',
      endpoint: 'https://api.kavenegar.com/v1/API_KEY/verify/lookup.json',
      created_at: now,
    },
  ]);

  // 9. Content Collections (Articles, FAQs, Legal, Loyalty)
  writeCol('article_categories', [
    { _id: makeObjectId(801), id: 1, name: 'راهنمای خرید', slug: 'buying-guides', description: 'راهنماهای تخصصی انتخاب و خرید لوازم خانگی' },
    { _id: makeObjectId(802), id: 2, name: 'بررسی فناوری', slug: 'tech-reviews', description: 'بررسی مشخصات فنی و فناوری‌های روز لوازم خانگی' },
    { _id: makeObjectId(803), id: 3, name: 'نگهداری و بهینه‌سازی', slug: 'maintenance', description: 'اصول افزایش طول عمر و کاهش مصرف انرژی لوازم خانگی' },
  ]);

  writeCol('articles', [
    {
      _id: makeObjectId(811),
      id: 1,
      title: 'راهنمای جامع خرید یخچال فریزر و ساید بای ساید در سال ۱۴۰۳',
      slug: 'refrigerator-buying-guide',
      category_id: 1,
      category: { id: 1, name: 'راهنمای خرید', slug: 'buying-guides' },
      author: 'مهندس کاوه نودهی',
      read_time: '۸ دقیقه',
      date: '۱۴۰۳/۰۸/۱۲',
      excerpt: 'بررسی نکات کلیدی پیش از خرید یخچال: ظرفیت متناسب با خانواده، موتور اینورتر خطی، فناوری Twin Cooling و استاندارد مصرف انرژی.',
      content:
        'انتخاب یخچال مناسب تأثیر مستقیمی بر مصرف برق خانه و ماندگاری مواد غذایی دارد.\n\n۱. گنجایش و ابعاد استاندارد:\nپیش از هر چیز عرض و عمق محل قرارگیری یخچال و چارچوب درب‌های ورودی منزل را اندازه‌گیری کنید. برای خانواده‌های ۳ تا ۵ نفره، مدل‌های ساید بای ساید ۲۸ تا ۳۲ فوت بهترین توازن فضای یخچال و فریزر را فراهم می‌کنند.\n\n۲. کمپرسور اینورتر دیجیتال و خطی:\nبرخلاف موتورهای قدیمی که مدام خاموش و روشن می‌شدند، کمپرسورهای اینورتر دور موتور را متناسب با دمای محیط تنظیم کرده و تا ۴۰٪ مصرف انرژی و استهلاک را کاهش می‌دهند.\n\n۳. سیستم سرمایش دوگانه (Twin Cooling):\nاین فناوری رطوبت محفظه یخچال را تا ۷۰ درصد حفظ کرده و مانع از انتقال بوی مواد منجمد فریزر به داخل یخچال می‌شود.',
      cover_image: '/src/assets/images/hero_modern_kitchen_1794039281589.jpg',
      tags: ['یخچال', 'راهنمای خرید', 'ساید بای ساید', 'اینورتر'],
      is_published: true,
      views_count: 340,
    },
    {
      _id: makeObjectId(812),
      id: 2,
      title: 'تفاوت موتورهای Direct Drive و تسمه‌ای در ماشین لباسشویی',
      slug: 'washing-machine-inverter-benefits',
      category_id: 2,
      category: { id: 2, name: 'بررسی فناوری', slug: 'tech-reviews' },
      author: 'تیم فنی نودهی',
      read_time: '۶ دقیقه',
      date: '۱۴۰۳/۰۸/۰۵',
      excerpt: 'چرا لباسشویی‌های نسل جدید بدون تسمه صدای بسیار کمتری دارند و چگونه فناوری هوش مصنوعی AI DD از بافت لباس‌ها محافظت می‌کند؟',
      content:
        'در ماشین‌های لباسشویی نسل جدید، تسمه و پولی حذف شده و موتور مستقیماً به مرکز دیگ شستشو متصل است.\n\nمزایای کلیدی موتور دایرکت درایو:\n• حذف کامل لرزش‌های عرضی در دورهای بالای ۱۴۰۰ و ۱۶۰۰ دور در دقیقه\n• کاهش چشمگیر صدای دستگاه به زیر ۴۸ دسی‌بل (مناسب آپارتمان)\n• کاهش قطعات متحرک و افزایش طول عمر مفید موتور به بیش از ۱۰ سال\n• برنامه‌های حرکتی ۶ گانه (6 Motion) برای شستشوی مشابه دست و حفظ تار و پود پارچه‌های حساس.',
      cover_image: '/src/assets/images/hero_laundry_suite_1794039282738.jpg',
      tags: ['ماشین لباسشویی', 'اینورتر', 'مصرف انرژی'],
      is_published: true,
      views_count: 215,
    },
    {
      _id: makeObjectId(813),
      id: 3,
      title: 'مقایسه تلویزیون‌های 4K ۱۲۰ هرتز برای فیلم و کنسول‌های نسل نهم',
      slug: 'smart-tv-4k-oled-vs-qled',
      category_id: 1,
      category: { id: 1, name: 'راهنمای خرید', slug: 'buying-guides' },
      author: 'تحریریه تخصصی تصویر',
      read_time: '۷ دقیقه',
      date: '۱۴۰۳/۰۷/۲۸',
      excerpt: 'بررسی تفاوت پنل‌های Full Array LED، QLED و OLED، اهمیت درگاه HDMI 2.1 و انتخاب سایز مناسب بر اساس فاصله نشیمن.',
      content:
        'برای تماشای سینمایی فیلم‌ها و تجربه روان بازی‌های پلی‌استیشن ۵ و ایکس‌باکس سری ایکس، نرخ نوسازی تصویر ۱۲۰ هرتز واقعی و درگاه HDMI 2.1 اهمیت کلیدی دارند.\n\nچگونه سایز مناسب تلویزیون را انتخاب کنیم؟\n• فاصله ۲ تا ۲.۵ متر: تلویزیون ۵۵ اینچ\n• فاصله ۲.۵ تا ۳.۵ متر: تلویزیون ۶۵ اینچ\n• فاصله بالای ۳.۵ متر: تلویزیون ۷۵ اینچ و بالاتر.',
      cover_image: '/src/assets/images/showcase_smart_tv_1794039283603.jpg',
      tags: ['تلویزیون', '4K', 'سونی', 'سامسونگ'],
      is_published: true,
      views_count: 189,
    },
    {
      _id: makeObjectId(814),
      id: 4,
      title: 'فناوری خشک‌کن سنگ زئولیت (Zeolith) در ماشین ظرفشویی بوش چیست؟',
      slug: 'dishwasher-zeolith-technology',
      category_id: 3,
      category: { id: 3, name: 'نگهداری و بهینه‌سازی', slug: 'maintenance' },
      author: 'تیم فنی نودهی',
      read_time: '۵ دقیقه',
      date: '۱۴۰۳/۰۷/۱۸',
      excerpt: 'نحوه عملکرد کانی طبیعی زئولیت در جذب رطوبت و تولید گرمای خشک بدون مصرف برق اضافی در ظرفشویی‌های سری ۸ بوش.',
      content:
        'زئولیت یک ماده معدنی طبیعی است که رطوبت را جذب کرده و آن را به انرژی گرمایی تبدیل می‌کند. در پایان چرخه شستشوی ماشین ظرفشویی بوش سری ۸، هوای مرطوب داخل کابین از محفظه سنگ‌های زئولیت عبور کرده و به هوای گرم و خشک تبدیل می‌شود.\n\nنتیجه این فرآیند درخشش فوق‌العاده ظروف شیشه‌ای و خشک شدن کامل ظروف پلاستیکی با مصرف برق تا ۲۰ درصد کمتر از مدل‌های المنت‌دار معمولی است.',
      cover_image: '/images/products/dishwasher.svg',
      tags: ['ماشین ظرفشویی', 'بوش', 'زئولیت'],
      is_published: true,
      views_count: 164,
    },
  ]);

  writeCol('faq_categories', [
    { _id: makeObjectId(821), id: 1, name: 'گارانتی و اصالت', slug: 'warranty', icon: 'shield-check', order: 1 },
    { _id: makeObjectId(822), id: 2, name: 'ارسال و تحویل', slug: 'shipping', icon: 'truck', order: 2 },
    { _id: makeObjectId(823), id: 3, name: 'خرید اقساطی و پرداخت', slug: 'installment', icon: 'credit-card', order: 3 },
  ]);

  writeCol('faqs', [
    {
      _id: makeObjectId(831),
      id: 1,
      category_id: 1,
      question: 'آیا کالاهای نودهی دارای ضمانت اصالت و گارانتی معتبر شرکتی هستند؟',
      answer: 'بله، تمامی محصولات عرضه شده در فروشگاه اینترنتی نودهی دارای شناسه رسمی اصالت کالا (کد رهگیری سامانه جامع تجارت) و گارانتی ۱۸ تا ۳۶ ماهه شرکتی به همراه ۱۰ سال ضمانت کمپرسور هستند.',
      order: 1,
    },
    {
      _id: makeObjectId(832),
      id: 2,
      category_id: 2,
      question: 'ارسال سفارش‌ها به چه صورت و در چه بازه زمانی انجام می‌شود؟',
      answer: 'در شهر تهران و البرز سفارش‌های ثبت‌شده تا ساعت ۱۴ در همان روز توسط ناوگان اختصاصی نودهی ارسال و تحویل می‌گردند. برای سایر استان‌ها ارسال از طریق باربری بیمه شده ظرف ۴۸ الی ۷۲ ساعت کاری انجام می‌شود.',
      order: 1,
    },
    {
      _id: makeObjectId(833),
      id: 3,
      category_id: 3,
      question: 'شرایط خرید اقساطی بدون چک و ضامن اسنپ‌پی چگونه است؟',
      answer: 'شما می‌توانید بدون نیاز به چک صیادی یا ضامن، مبلغ سبد خرید را در ۴ قسط مساوی ماهانه و بدون ۱ ریال کارمزد یا بهره پرداخت کنید. ۲۵٪ مبلغ در لحظه ثبت سفارش و مابقی طی ۳ ماه متوالی تسویه می‌شود.',
      order: 1,
    },
    {
      _id: makeObjectId(834),
      id: 4,
      category_id: 1,
      question: 'شرایط ضمانت ۷ روزه بازگشت کالا به چه صورت است؟',
      answer: 'در صورت مشاهده هرگونه مغایرت فنی با مشخصات درج‌شده در سایت یا ایراد ظاهری در زمان تحویل اولیه توسط تکنسین، کالا تا ۷ روز بدون قید و شرط تعویض شده یا کل وجه عودت داده می‌شود.',
      order: 2,
    },
  ]);

  writeCol('legal_pages', [
    {
      _id: makeObjectId(841),
      id: 1,
      slug: 'terms',
      title: 'قوانین و شرایط استفاده از خدمات نودهی',
      effective_date: '۱۴۰۳/۰۸/۰۱',
      sections: [
        { title: 'ماده ۱: شرایط عمومی و تعاریف قانونی', body: 'ورود کاربران به وب‌سایت فروشگاه لوازم خانگی نودهی و ثبت سفارش به منزله آگاهی کامل و پذیرش ضوابط قانون تجارت الکترونیک جمهوری اسلامی ایران و قانون حمایت از حقوق مصرف‌کنندگان است.' },
        { title: 'ماده ۲: ثبت، پردازش و تحویل اکسپرس سفارش', body: 'روزهای کاری شنبه تا پنج‌شنبه هر هفته به استثنای تعطیلات رسمی است. کلیه سفارش‌های ثبت‌شده دارای کد رهگیری اختصاصی بوده و تا لحظه تحویل فیزیکی به خریدار تحت پوشش بیمه کامل حمل قرار دارند.' },
        { title: 'ماده ۳: نصب اولیه توسط سرویس‌کار مجاز', body: 'برای حفظ اعتبار برگ گارانتی لوازم خانگی بزرگ (یخچال، لباسشویی، ظرفشویی، تلویزیون و کولر گازی)، بازگشایی کارتن پلمپ و نصب اولیه باید منحصراً توسط نماینده مجاز شرکت گارانتی‌کننده انجام پذیرد.' },
        { title: 'ماده ۴: ضمانت ۷ روزه تعویض و بازگشت', body: 'چنانچه کالای ارسالی دارای مغایرت مشخصات با فاکتور صادرشده یا نقص فنی اولیه باشد، مشتری تا ۷ روز پس از تحویل حق درخواست تعویض رایگان یا استرداد کامل وجه را خواهد داشت.' },
      ],
    },
    {
      _id: makeObjectId(842),
      id: 2,
      slug: 'privacy',
      title: 'سیاست حریم خصوصی و امنیت اطلاعات کاربران',
      effective_date: '۱۴۰۳/۰۸/۰۱',
      sections: [
        { title: '۱. حفاظت از اطلاعات شخصی و نشانی مشتریان', body: 'فروشگاه اینترنتی نودهی متعهد می‌شود که اطلاعات ثبت‌شده کاربران (شامل نام، شماره تلفن همراه، کد پستی و نشانی محل تحویل) را با پروتکل‌های امنیتی محافظت نموده و صرفاً جهت پردازش و ارسال سفارش استفاده نماید.' },
        { title: '۲. امنیت تراکنش‌های بانکی و اقساطی', body: 'کلیه پرداخت‌های آنلاین در بستر شاپرک و درگاه‌های رسمی بانکی انجام شده و فروشگاه نودهی هیچ‌گونه دسترسی به اطلاعات کارت بانکی یا رمز دوم مشتریان ندارد.' },
        { title: '۳. ارتباطات پیامکی و اطلاع‌رسانی سفارش', body: 'کدهای یکبارمصرف ورود (OTP) و وضعیت مرحله‌به‌مرحله پردازش و ارسال سفارش تنها از طریق سرشماره خدماتی رسمی فروشگاه نودهی به شماره همراه ثبت‌شده مشتری ارسال می‌گردد.' },
      ],
    },
  ]);

  writeCol('loyalty_tiers', [
    {
      _id: makeObjectId(851),
      id: 1,
      name: 'سطح برنزی',
      points: '۰ تا ۵۰۰ امتیاز',
      min_points: 0,
      cashback_percent: 1,
      cashback: '۱٪ بازگشت نقدی خرید',
      free_shipping: false,
      exclusive_discounts: false,
      priority_support: false,
      color: 'from-amber-700 to-amber-900',
      perks: ['بازگشت ۱٪ مبلغ فاکتور به کیف پول', 'پشتیبانی تخصصی آنلاین و تلفنی', 'اطلاع‌رسانی زودهنگام جشنواره‌ها'],
    },
    {
      _id: makeObjectId(852),
      id: 2,
      name: 'سطح نقره‌ای',
      points: '۵۰۰ تا ۲۰۰۰ امتیاز',
      min_points: 500,
      cashback_percent: 2,
      cashback: '۲٪ بازگشت نقدی خرید',
      free_shipping: true,
      exclusive_discounts: false,
      priority_support: true,
      color: 'from-slate-600 to-slate-800',
      perks: ['بازگشت ۲٪ مبلغ فاکتور به کیف پول', 'ارسال رایگان کلیه سفارش‌ها بدون سقف خرید', 'اولویت در زمان‌بندی ارسال اکسپرس'],
    },
    {
      _id: makeObjectId(853),
      id: 3,
      name: 'سطح طلایی VIP',
      points: 'بالای ۲۰۰۰ امتیاز',
      min_points: 2000,
      cashback_percent: 3,
      cashback: '۳٪ بازگشت نقدی خرید',
      free_shipping: true,
      exclusive_discounts: true,
      priority_support: true,
      color: 'from-amber-500 to-amber-700',
      perks: ['بازگشت ۳٪ مبلغ فاکتور به کیف پول', 'ارسال رایگان VIP همان‌روز', 'کدهای تخفیف اختصاصی جهیزیه', 'کارشناس فروش و پشتیبانی اختصاصی'],
    },
  ]);

  writeCol('loyalty_installments', [
    {
      _id: makeObjectId(861),
      id: 1,
      provider: 'اسنپ‌پی (SnappPay)',
      title: 'پرداخت اقساطی ۴ ماهه بدون چک، ضامن و کارمزد',
      months: 4,
      prepayment_percent: 25,
      interest_rate: 0,
      max_amount: 50000000,
      requirements: ['اعتبارسنجی آنی با شماره موبایل', 'بدون نیاز به چک صیادی یا ضامن', 'پرداخت قسط اول در لحظه خرید'],
      is_active: true,
      order: 1,
    },
    {
      _id: makeObjectId(862),
      id: 2,
      provider: 'طرح اعتباری نودهی (چک صیادی)',
      title: 'خرید اقساطی ۱۲ ماهه ویژه جهیزیه و لوازم بزرگ',
      months: 12,
      prepayment_percent: 30,
      interest_rate: 12,
      max_amount: 200000000,
      requirements: ['چک صیادی بنفش به نام خریدار', 'تحویل فوری کالا پس از تأیید اعتبار', 'امکان تسویه زودتر از موعد با کسر سود'],
      is_active: true,
      order: 2,
    },
  ]);

  writeCol('loyalty_steps', [
    { _id: makeObjectId(871), id: 1, step_number: 1, title: 'انتخاب کالا و افزودن به سبد', description: 'محصولات دلخواه خود را از فروشگاه انتخاب کرده و وارد مرحله تسویه حساب شوید.' },
    { _id: makeObjectId(872), id: 2, step_number: 2, title: 'انتخاب درگاه اقساطی اسنپ‌پی', description: 'در صفحه پرداخت، گزینه پرداخت اقساطی ۴ ماهه اسنپ‌پی را انتخاب و قسط اول را پرداخت نمایید.' },
    { _id: makeObjectId(873), id: 3, step_number: 3, title: 'تحویل فوری و تسویه ماهانه', description: 'کالای شما همان‌روز ارسال می‌شود و ۳ قسط بعدی را در ماه‌های آینده بدون سود پرداخت می‌کنید.' },
  ]);

  // Empty operational collections if not existing
  for (const emptyCol of ['addresses', 'auth_sessions', 'otp_codes', 'contact_messages', 'stock_alerts']) {
    if (forceReset || !existsSync(join(mongoDir, `${emptyCol}.json`))) {
      writeCol(emptyCol, []);
    }
  }

  return mongoDir;
}

// Run directly if invoked from CLI
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const forceReset = process.argv.includes('--reset') || !existsSync(join(root, 'backend', 'database', 'mongodb', 'products.json'));
  const target = seedMongoCollections({ forceReset });
  console.log(`✓ کالکشن‌های دیتابیس MongoDB / NoSQL در مسیر ${target} آماده شدند.`);
}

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
  refrigerator: { title: 'یخچال و ساید بای ساید', subtitle: 'Inverter Cooling Appliances', color1: '#0F2A43', color2: '#12B5A5' },
  washer: { title: 'ماشین لباسشویی هوشمند', subtitle: 'Front-Load Inverter Series', color1: '#1E293B', color2: '#0EA5E9' },
  dishwasher: { title: 'ماشین ظرفشویی ۱۴ نفره', subtitle: 'Multi-Rack Efficient Wash', color1: '#0F172A', color2: '#3B82F6' },
  tv: { title: 'تلویزیون هوشمند 4K', subtitle: '120Hz Smart Cinema Display', color1: '#111827', color2: '#6366F1' },
  'air-conditioner': { title: 'کولر گازی دوال اینورتر', subtitle: 'Ultra Quiet Cooling', color1: '#064E3B', color2: '#10B981' },
  vacuum: { title: 'جاروبرقی فوق‌کم‌صدا', subtitle: 'HEPA 13 Pro Filtration', color1: '#31102F', color2: '#E11D48' },
  oven: { title: 'فر توکار و اجاق صفحه‌ای', subtitle: 'Kitchen Built-In Series', color1: '#431407', color2: '#EA580C' },
  'small-appliance': { title: 'اسپرسوساز و هواپز دیجیتال', subtitle: 'Countertop Kitchen Series', color1: '#1C1917', color2: '#D97706' },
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
    subtitle: 'Home Appliances Catalog',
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
  { slug: 'refrigerator', name: 'یخچال و ساید بای ساید', nameEn: 'Refrigerator', description: 'انواع یخچال و ساید بای ساید اینورتر با مشخصات کاتالوگ' },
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
  { slug: 'delonghi', name: 'دلونگی', nameEn: "De'Longhi", origin: 'ایتالیا', description: 'تخصص ایتالیایی در اسپرسوساز و لوازم خرد آشپزخانه' },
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
    thumbnail: '/images/studio/kitchen-fridge.jpg',
    shortDescription: 'یخچال ساید بای ساید ۳۰ فوت با کمپرسور اینورتر دیجیتال و سیستم سرمایش دوگانه Twin Cooling',
    description: 'یخچال ساید بای ساید سامسونگ مدل RS68 با گنجایش ۶۶۸ لیتر، قابلیت اتصال به آب شهری، یخ‌ساز اتوماتیک باریک و فناوری SpaceMax برای حداکثر فضای داخلی.',
    attributes: { color: 'استیل دودی', energyRating: 'A++', inverter: true, installmentAvailable: false, readyToShip: true, warrantyMonths: 24 },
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
    attributes: { color: 'نقره‌ای پلاتینیوم', energyRating: 'A+++', inverter: true, installmentAvailable: false, readyToShip: true, warrantyMonths: 24 },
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
    attributes: { color: 'سفید متالیک', energyRating: 'A+', inverter: true, installmentAvailable: false, readyToShip: true, warrantyMonths: 24 },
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
    thumbnail: '/images/studio/laundry-washer.jpg',
    shortDescription: 'لباسشویی ۹ کیلویی بوش ساخت آلمان با موتور EcoSilence Drive و فناوری ضدلرزش AntiVibration',
    description: 'لباسشویی فوق‌کم‌صدا با چرخش ۱۶۰۰ دور در دقیقه، سنسور هوشمند تشخیص وزن ActiveWater Plus و برنامه شستشوی آلرژی‌پلاس.',
    attributes: { color: 'سفید', energyRating: 'A+++', inverter: true, installmentAvailable: false, readyToShip: true, warrantyMonths: 36 },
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
    attributes: { color: 'نقره‌ای', energyRating: 'A+++', inverter: true, installmentAvailable: false, readyToShip: true, warrantyMonths: 24 },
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
    attributes: { color: 'سفید', energyRating: 'A+++', inverter: true, installmentAvailable: false, readyToShip: true, warrantyMonths: 24 },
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
    attributes: { color: 'استیل ضدلک', energyRating: 'A+++', inverter: true, installmentAvailable: false, readyToShip: true, warrantyMonths: 36 },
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
    attributes: { color: 'نقره‌ای تیتانیوم', energyRating: 'A+++', inverter: true, installmentAvailable: false, readyToShip: true, warrantyMonths: 24 },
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
    thumbnail: '/images/studio/living-smart-tv.jpg',
    shortDescription: 'تلویزیون ۶۵ اینچ سونی با پنل Full Array LED، پردازنده X1 4K HDR و رفرش‌ریت ۱۲۰ هرتز مخصوص بازی و فیلم',
    description: 'مجهز به سیستم صوتی دالبی اتموس، سیستم‌عامل گوگل تی‌وی Google TV و سازگاری کامل با کنسول‌های بازی پلی‌استیشن ۵.',
    attributes: { color: 'مشکی کرومی', energyRating: 'A', inverter: false, installmentAvailable: false, readyToShip: true, warrantyMonths: 18 },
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
    attributes: { color: 'مشکی باریک', energyRating: 'A+', inverter: false, installmentAvailable: false, readyToShip: true, warrantyMonths: 18 },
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
    attributes: { color: 'مشکی آینه‌ای', energyRating: 'A+++', inverter: true, installmentAvailable: false, readyToShip: true, warrantyMonths: 60 },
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
    attributes: { color: 'سفید مات', energyRating: 'A++', inverter: true, installmentAvailable: false, readyToShip: true, warrantyMonths: 60 },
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
    attributes: { color: 'زرشکی متالیک', energyRating: 'A', inverter: false, installmentAvailable: false, readyToShip: true, warrantyMonths: 24 },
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
    attributes: { color: 'مشکی طلایی', energyRating: 'A', inverter: false, installmentAvailable: false, readyToShip: true, warrantyMonths: 36 },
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
    thumbnail: '/images/studio/kitchen-airfryer.jpg',
    shortDescription: 'هواپز و سرخ‌کن بدون روغن فیلیپس سایز XL با تکنولوژی Rapid Air و صفحه نمایش لمسی با ۷ برنامه پخت آماده',
    description: 'کاهش ۹۰ درصدی مصرف روغن با پخت یکنواخت و ترد. سبد نچسب قابل شستشو در ماشین ظرفشویی و قابلیت گرم‌نگه‌دارنده خودکار.',
    attributes: { color: 'مشکی براق', energyRating: 'A', inverter: false, installmentAvailable: false, readyToShip: true, warrantyMonths: 24 },
    specs: [{ label: 'ظرفیت سبد', value: '۶.۲ لیتر (۱.۲ کیلوگرم سیب‌زمینی)' }, { label: 'توان مصرفی', value: '۲۰۰۰ وات' }, { label: 'تعداد برنامه‌های پیش‌فرض', value: '۷ برنامه لمسی' }],
    highlights: ['فناوری گردش هوای داغ Rapid Air', 'پخت سریع مرغ کامل و سبزیجات', 'شستشوی آسان قطعات'],
    rating: 4.9,
    reviewCount: 91,
  },
  {
    name: 'اسپرسوساز دلونگی مدل ددیکا EC685 پمپ ۱۵ بار',
    slug: 'delonghi-espresso-machine-dedica-ec685',
    category: 'small-appliance',
    brand: 'delonghi',
    price: 10400000,
    compareAtPrice: 11200000,
    stock: 22,
    thumbnail: '',
    shortDescription: 'اسپرسوساز نیمه‌صنعتی باریک دلونگی با پمپ ۱۵ بار ایتالیایی، نازل بخار حرفه‌ای کاپوچینو و سیستم حرارتی ترموبلاک',
    description: 'بدنه استیل ضدزنگ با عرض کم ۱۵ سانتی‌متر برای هر نوع آشپزخانه، امکان تهیه اسپرسو تک و دبل، لاته و کاپوچینوی خامه‌ای.',
    attributes: { color: 'استیل مات', energyRating: 'A', inverter: false, installmentAvailable: false, readyToShip: true, warrantyMonths: 24 },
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

const LEGACY_STUDIO_MAP = {
  '/src/assets/images/hero_modern_kitchen_1794039281589.jpg': '/images/studio/kitchen-fridge.jpg',
  '/src/assets/images/hero_laundry_suite_1794039282738.jpg': '/images/studio/laundry-washer.jpg',
  '/src/assets/images/showcase_smart_tv_1794039283603.jpg': '/images/studio/living-smart-tv.jpg',
  '/src/assets/images/showcase_espresso_airfryer_1794039284756.jpg': '/images/studio/kitchen-airfryer.jpg',
};

function normalizePublicMediaPath(raw) {
  const val = String(raw || '').trim();
  if (!val) return '';
  if (LEGACY_STUDIO_MAP[val]) return LEGACY_STUDIO_MAP[val];
  if (val.includes('/src/assets/images/')) return '';
  return val;
}

function isRealStudioPhoto(raw) {
  const val = normalizePublicMediaPath(raw);
  if (!val) return false;
  if (val.startsWith('/images/products/') && val.endsWith('.svg')) return false;
  if (val === '/icon.svg' || val === '/og-default.svg') return false;
  return true;
}

export function buildSitemapPayload(products = [], categories = [], articles = [], baseUrl = 'https://noudalife.ir', brands = []) {
  const cleanBase = (baseUrl || 'https://noudalife.ir').replace(/\/+$/, '');
  const today = new Date().toISOString().slice(0, 10);

  const activeProducts = (products || []).filter((p) => p && p.slug && p.is_active !== false);
  const publishedArticles = (articles || []).filter((a) => a && a.slug && a.is_published !== false);

  const productCategorySlugs = new Set(
    activeProducts.map((p) => p.category_slug || p.category?.slug || p.category).filter(Boolean)
  );
  const productBrandSlugs = new Set(
    activeProducts.map((p) => p.brand_slug || p.brand?.slug || p.brand).filter(Boolean)
  );

  const validCategories = (categories || []).filter((c) => {
    if (!c || !c.slug) return false;
    if (typeof c.products_count === 'number') return c.products_count > 0;
    return activeProducts.length === 0 || productCategorySlugs.has(c.slug);
  });
  const validBrands = (brands || []).filter((b) => {
    if (!b || !b.slug) return false;
    if (typeof b.products_count === 'number') return b.products_count > 0;
    return activeProducts.length === 0 || productBrandSlugs.has(b.slug);
  });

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
    { loc: '/loyalty', priority: '0.5', changefreq: 'monthly', title: 'خرید اقساطی (به‌زودی)' },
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

  const usedProductImages = new Set();
  const sortedProducts = [...activeProducts].sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
  for (const p of sortedProducts) {
    const rawImg = p.thumbnail || (Array.isArray(p.images) && p.images[0]) || '';
    const normalizedImg = normalizePublicMediaPath(rawImg);
    let imgLoc = '';
    if (isRealStudioPhoto(normalizedImg)) {
      const candidate = /^https?:\/\//i.test(normalizedImg)
        ? normalizedImg
        : `${cleanBase}${normalizedImg.startsWith('/') ? '' : '/'}${normalizedImg}`;
      if (!usedProductImages.has(candidate)) {
        usedProductImages.add(candidate);
        imgLoc = candidate;
      }
    }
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
    const rawImg = normalizePublicMediaPath(a.cover_image || '');
    const imgLoc = isRealStudioPhoto(rawImg)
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

export function generateSitemapXml(products, categories, articles, baseUrl = 'https://noudalife.ir', brands = []) {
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

  // Copy studio photography into public/images/studio so both dev and production serve clean public paths
  const studioPublicSrc = join(root, 'public', 'images', 'studio');
  if (existsSync(studioPublicSrc)) {
    for (const targetStudio of [
      join(root, 'backend', 'public', 'images', 'studio'),
      join(root, 'frontend', 'public', 'images', 'studio'),
    ]) {
      mkdirSync(targetStudio, { recursive: true });
      cpSync(studioPublicSrc, targetStudio, { recursive: true });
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
    '',
  ].join('\n');
  const sitemapXml = generateSitemapXml(
    EMBEDDED_PRODUCTS,
    EMBEDDED_CATEGORIES,
    [
      { slug: 'refrigerator-buying-guide', cover_image: '/images/studio/kitchen-fridge.jpg' },
      { slug: 'washing-machine-inverter-benefits', cover_image: '/images/studio/laundry-washer.jpg' },
      { slug: 'smart-tv-4k-oled-vs-qled', cover_image: '/images/studio/living-smart-tv.jpg' },
      { slug: 'dishwasher-zeolith-technology', cover_image: '' },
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

  // Always keep FAQ & Legal collections updated with the audited corroborated content
  writeCol('faq_categories', [
    { _id: makeObjectId(821), id: 1, name: 'اصالت کالا، گارانتی و نصب', slug: 'warranty', icon: 'shield-check', order: 1 },
    { _id: makeObjectId(822), id: 2, name: 'ارسال، تحویل و پیگیری سفارش', slug: 'shipping', icon: 'truck', order: 2 },
    { _id: makeObjectId(823), id: 3, name: 'روش‌های پرداخت و خرید اقساطی', slug: 'payment-methods', icon: 'credit-card', order: 3 },
    { _id: makeObjectId(824), id: 4, name: 'پیگیری مغایرت، گارانتی و انتخاب محصول', slug: 'returns', icon: 'rotate-ccw', order: 4 },
  ]);

  writeCol('faqs', [
    {
      _id: makeObjectId(831),
      id: 101,
      category_id: 1,
      question: 'آیا کالاها اصل و دارای گارانتی هستند؟',
      answer:
        'بله، تمامی لوازم خانگی عرضه‌شده در فروشگاه صددرصد اصل، آکبند و دارای گارانتی معتبر شرکتی هستند. مدت گارانتی عمومی (معمولاً ۱۸ تا ۳۶ ماه) و ضمانت بلندمدت موتور یا کمپرسور در مدل‌های اینورتر، مطابق مشخصات هر محصول و کارت گارانتی همراه آن ارائه می‌شود.',
      order: 1,
    },
    {
      _id: makeObjectId(832),
      id: 102,
      category_id: 1,
      question: 'نصب و خدمات پس از فروش چگونه انجام می‌شود؟',
      answer:
        'پس از تحویل کالا، با شماره مرکز خدمات مجاز درج‌شده روی کارت گارانتی یا از طریق پشتیبانی فروشگاه تماس می‌گیرید تا تکنسین رسمی شرکت در محل حاضر شود. بازگشایی کارتن پلمپ لوازم بزرگ، تراز دستگاه، تست اولیه و فعال‌سازی برگ ضمانت‌نامه توسط نماینده مجاز شرکت گارانتی‌کننده انجام می‌شود.',
      order: 2,
    },
    {
      _id: makeObjectId(839),
      id: 103,
      category_id: 1,
      question: 'آیا برای سفارش‌ها فاکتور خرید ارائه می‌شود؟',
      answer:
        'بله، برای تمامی سفارش‌ها فاکتور فروشگاهی معتبر همراه با مشخصات کالا و کد سفارش صادر شده و در حساب کاربری نیز قابل مشاهده است.',
      order: 3,
    },
    {
      _id: makeObjectId(833),
      id: 201,
      category_id: 2,
      question: 'شرایط ارسال سفارش چیست؟',
      answer:
        'سفارش‌های آماده ارسال در تهران و کرج توسط ناوگان حمل تخصصی لوازم خانگی و برای سایر شهرها از طریق باربری‌های مجاز ویژه لوازم خانگی همراه با بیمه کامل سلامت فیزیکی مرسوله ارسال می‌شوند. سفارش‌های بالای ۵ میلیون تومان شامل ارسال رایگان هستند.',
      order: 1,
    },
    {
      _id: makeObjectId(834),
      id: 202,
      category_id: 2,
      question: 'چگونه سفارش را پیگیری کنم؟',
      answer:
        'پس از ثبت سفارش، کد رهگیری اختصاصی برای شما نمایش داده و پیامک می‌شود. با مراجعه به صفحه «پیگیری سفارش» در منوی بالای سایت و وارد کردن کد سفارش و شماره موبایل، می‌توانید وضعیت پردازش و ارسال سفارش خود را مشاهده کنید.',
      order: 2,
    },
    {
      _id: makeObjectId(840),
      id: 203,
      category_id: 2,
      question: 'آیا در زمان تحویل کالا، سلامت ظاهری دستگاه بررسی می‌شود؟',
      answer:
        'بله، کلیه مرسولات پیش از خروج از انبار کنترل کیفی می‌شوند و تا لحظه تحویل به خریدار تحت پوشش بیمه حوادث حمل‌ونقل هستند. هنگام تحویل گرفتن بسته از مامور ارسال، سلامت ظاهری کارتن و پلمپ شرکتی بررسی و تایید می‌گردد.',
      order: 3,
    },
    {
      _id: makeObjectId(835),
      id: 301,
      category_id: 3,
      question: 'امکان خرید اقساطی وجود دارد؟',
      answer:
        'در حال حاضر خرید اقساطی در فروشگاه فعال نیست و تمامی سفارش‌ها به‌صورت پرداخت نقدی و آنلاین با کارت‌های بانکی عضو شبکه شتاب ثبت می‌شوند. امکان خرید اقساطی تنها پس از اتصال رسمی فروشگاه به سرویس‌های اسنپ‌پی یا دیجی‌پی فعال خواهد شد و پس از راه‌اندازی در صفحه «خرید اقساطی (به‌زودی)» اطلاع‌رسانی می‌گردد.',
      order: 1,
    },
    {
      _id: makeObjectId(836),
      id: 302,
      category_id: 3,
      question: 'روش‌های پرداخت چیست؟',
      answer:
        'در حال حاضر تسویه سفارش‌ها صرفاً به‌صورت پرداخت نقدی و آنلاین از طریق درگاه‌های امن بانکی عضو شبکه شتاب (شاپرک) با کلیه کارت‌های بانکی انجام می‌شود.',
      order: 2,
    },
    {
      _id: makeObjectId(837),
      id: 401,
      category_id: 4,
      question: 'در صورت مغایرت کالا یا نقص فنی در زمان نصب چه باید کرد؟',
      answer:
        'در صورتی که کالای تحویل‌شده با مشخصات ثبت‌شده در سفارش مغایرت داشته باشد، یا هنگام بازگشایی و نصب اولیه توسط تکنسین مجاز شرکت گارانتی‌کننده نقص فنی مشاهده شود، بلافاصله با واحد پشتیبانی فروشگاه تماس بگیرید تا طبق ضوابط گارانتی شرکتی و با حفظ کارتن و اقلام همراه، پیگیری لازم برای رفع مشکل یا تعویض انجام شود.',
      order: 1,
    },
    {
      _id: makeObjectId(838),
      id: 402,
      category_id: 4,
      question: 'چگونه محصول مناسب انتخاب کنم؟',
      answer:
        'برای انتخاب دقیق، ابتدا ابعاد محل نصب و عرض درب‌های ورودی را اندازه‌گیری کنید. سپس بر اساس جمعیت خانواده (مثلاً یخچال ۲۸ تا ۳۴ فوت و لباسشویی ۸ یا ۹ کیلویی برای خانواده ۳ تا ۵ نفره)، رده مصرف انرژی A+++ و نوع موتور اینورتر، مدل‌ها را در صفحه فروشگاه فیلتر و با ابزار «مقایسه تخصصی» کنار هم بررسی نمایید. همچنین صفحه «راهنمای خرید لوازم خانگی» و مشاوران تلفنی فروشگاه به‌صورت رایگان آماده راهنمایی شما هستند.',
      order: 2,
    },
  ]);

  writeCol('legal_pages', [
    {
      _id: makeObjectId(841),
      id: 1,
      slug: 'terms',
      title: 'قوانین و مقررات خرید از فروشگاه اینترنتی',
      effective_date: '۱۴۰۴/۰۱/۱۵',
      summary:
        'ثبت سفارش در فروشگاه به منزله آگاهی از ضوابط زیر است. تعهدات فروشگاه شامل ضمانت اصالت کالا، ارائه گارانتی معتبر شرکتی، ارسال بیمه‌شده و هماهنگی نصب توسط نماینده مجاز شرکت گارانتی‌کننده است.',
      sections: [
        {
          id: 'purchase-rules',
          title: '۱. قوانین خرید و ثبت سفارش',
          body: 'تمامی کالاهای عرضه‌شده در وب‌سایت، آکبند و دارای ضمانت اصالت کالا و گارانتی معتبر شرکتی هستند. ثبت سفارش آنلاین در تمام ساعات شبانه‌روز امکان‌پذیر بوده و پردازش و هماهنگی ارسال در ساعات کاری فروشگاه انجام می‌گیرد.',
          bullets: [
            'درج دقیق مشخصات خریدار شامل نام کامل، شماره تلفن همراه فعال و نشانی کامل پستی برای صدور فاکتور، ارسال و هماهنگی گارانتی الزامی است.',
            'پس از تکمیل فرآیند خرید، کد رهگیری سفارش نمایش داده شده و از بخش «پیگیری سفارش» در سایت قابل مشاهده است.',
            'قیمت‌های درج‌شده در سایت به تومان بوده و نهایی شدن سفارش منوط به تکمیل پرداخت اینترنتی با کارت بانکی عضو شبکه شتاب است.',
          ],
        },
        {
          id: 'payment-terms',
          title: '۲. شرایط پرداخت (نقدی و با کارت بانکی)',
          body: 'در حال حاضر تسویه‌حساب سفارش‌ها تنها به‌صورت نقدی و آنلاین از طریق درگاه پرداخت اینترنتی امن عضو شبکه شتاب انجام می‌شود.',
          bullets: [
            'پرداخت آنلاین سفارش با کلیه کارت‌های بانکی عضو شبکه شتاب از طریق درگاه‌های امن متصل به شاپرک انجام می‌گیرد.',
            'امکان خرید اقساطی در حال حاضر فعال نیست و صرفاً در صورت اتصال رسمی فروشگاه به سرویس‌های اسنپ‌پی یا دیجی‌پی در آینده راه‌اندازی و اطلاع‌رسانی خواهد شد.',
          ],
        },
        {
          id: 'shipping-delivery',
          title: '۳. شرایط ارسال و تحویل کالا',
          body: 'کلیه مرسولات پیش از خروج از انبار از نظر سلامت فیزیکی بسته‌بندی بررسی شده و همراه با بیمه کامل حوادث حمل‌ونقل ارسال می‌شوند.',
          bullets: [
            'برای سفارش‌های بالای ۵ میلیون تومان، ارسال رایگان مطابق شرایط اعلام‌شده در فروشگاه اعمال می‌گردد.',
            'ارسال در تهران و کرج برای کالاهای آماده ارسال با ناوگان اختصاصی انجام می‌شود و برای سایر شهرها از طریق باربری‌های مجاز ویژه لوازم خانگی و با هماهنگی زمان تحویل صورت می‌گیرد.',
            'خریدار هنگام تحویل کالا سلامت ظاهری کارتن و پلمپ شرکتی را بررسی کرده و تحویل سالم بسته را تایید می‌نماید.',
          ],
        },
        {
          id: 'order-cancellation',
          title: '۴. هماهنگی تغییر یا لغو سفارش',
          body: 'در صورت نیاز به تغییر مشخصات تحویل یا درخواست لغو سفارش پیش از ارسال، مشتری می‌تواند با واحد پشتیبانی فروشگاه تماس گرفته و کد سفارش خود را اعلام نماید.',
          bullets: [
            'درخواست لغو سفارش پیش از خروج کالا از انبار از طریق پشتیبانی تلفنی یا فرم تماس بررسی و هماهنگ می‌شود.',
            'چنانچه مرسوله تحویل باربری شده باشد، شرایط بازگرداندن بسته و نحوه تسویه با هماهنگی واحد پشتیبانی و بر اساس وضعیت مرسوله اطلاع‌رسانی می‌گردد.',
          ],
        },
        {
          id: 'returns-exchange',
          title: '۵. بررسی سلامت کالا، مغایرت و پیگیری نقص فنی',
          body: 'در صورت مشاهده هرگونه مغایرت مشخصات کالا با سفارش ثبت‌شده یا بروز مشکل فنی در زمان نصب اولیه توسط تکنسین مجاز شرکت گارانتی‌کننده، موضوع از طریق واحد پشتیبانی فروشگاه و شبکه خدمات پس از فروش شرکت مربوطه پیگیری می‌شود.',
          bullets: [
            'برای لوازم خانگی بزرگ (یخچال، لباسشویی، ظرفشویی، تلویزیون و کولر گازی)، بازگشایی کارتن پلمپ باید صرفاً توسط نصاب مجاز شرکت گارانتی‌کننده انجام شود تا پوشش گارانتی معتبر باقی بماند.',
            'نگهداری کارتن اصلی، اقلام همراه و فاکتور خرید تا پایان فرآیند نصب و تایید سلامت دستگاه ضروری است.',
            'ضوابط دقیق تعویض یا بازگشت کالا در موارد خاص پیش از اقدام توسط کارشناسان پشتیبانی و مطابق شرایط شرکت گارانتی‌کننده اعلام می‌شود.',
          ],
        },
        {
          id: 'responsibilities',
          title: '۶. مسئولیت خریدار و فروشگاه',
          body: 'شفافیت وظایف متقابل خریدار و فروشگاه ضامن حفظ اعتبار گارانتی شرکتی و تجربه خرید ایمن است.',
          bullets: [
            'مسئولیت فروشگاه: تامین کالای ۱۰۰٪ اصل و آکبند، کنترل سلامت ظاهری پیش از ارسال، ارسال بیمه‌شده، ارائه گارانتی معتبر شرکتی و پشتیبانی قبل و بعد از خرید.',
            'مسئولیت خریدار: اندازه‌گیری دقیق ابعاد محل نصب و مسیر عبور پیش از خرید، خودداری از بازگشایی کارتن پلمپ لوازم بزرگ پیش از حضور نصاب مجاز، و استفاده از محافظ برق استاندارد.',
          ],
        },
        {
          id: 'privacy-policy',
          title: '۷. حریم خصوصی و امنیت اطلاعات کاربران',
          body: 'فروشگاه متعهد به حفاظت از اطلاعات شخصی ثبت‌شده توسط کاربران است.',
          bullets: [
            'اطلاعات تماس و نشانی مشتریان صرفاً برای پردازش سفارش، ارسال مرسوله و هماهنگی خدمات گارانتی استفاده می‌شود.',
            'پرداخت‌های آنلاین از طریق درگاه‌های بانکی عضو شاپرک انجام شده و اطلاعات کارت بانکی در سرورهای فروشگاه ذخیره نمی‌شود.',
          ],
        },
      ],
    },
    {
      _id: makeObjectId(842),
      id: 2,
      slug: 'warranty',
      title: 'شرایط گارانتی اصالت و خدمات پس از فروش',
      effective_date: '۱۴۰۴/۰۱/۱۵',
      summary:
        'تمامی لوازم خانگی عرضه‌شده در فروشگاه دارای ضمانت ۱۰۰٪ اصالت کالا و گارانتی معتبر شرکتی هستند. مدت گارانتی عمومی و ضمانت کمپرسور یا موتور برای هر محصول در صفحه مشخصات همان کالا و روی کارت گارانتی درج شده است.',
      sections: [
        {
          id: 'warranty-conditions',
          title: '۱. شرایط گارانتی اصالت و ضمانت‌نامه شرکتی',
          body: 'کلیه کالاها به‌صورت آکبند همراه با کارت گارانتی شرکتی عرضه می‌شوند و خدمات فنی در چارچوب ضوابط شرکت گارانتی‌کننده ارائه می‌گردد.',
          bullets: [
            'مدت پوشش گارانتی (به‌طور معمول ۱۸ تا ۳۶ ماه گارانتی شرکتی و در مدل‌های اینورتر منتخب، ضمانت بلندمدت کمپرسور یا موتور تا ۱۰ سال) مطابق مشخصات درج‌شده در صفحه محصول و کارت ضمانت هر کالا است.',
            'شروع اعتبار گارانتی بر اساس تاریخ نصب اولیه توسط نماینده مجاز شرکت گارانتی‌کننده یا تاریخ فاکتور خرید محاسبه می‌شود.',
            'بهره‌مندی از خدمات گارانتی در دوره اعتبار، مطابق مفاد و شرایط مندرج در برگ ضمانت‌نامه رسمی هر شرکت انجام می‌گیرد.',
          ],
        },
        {
          id: 'after-sales-services',
          title: '۲. خدمات پس از فروش و نصب تخصصی در محل',
          body: 'نصب و راه‌اندازی لوازم خانگی بزرگ و ارائه خدمات فنی پس از فروش بر عهده شبکه نمایندگی‌های مجاز شرکت گارانتی‌کننده بوده و واحد پشتیبانی فروشگاه نیز در هماهنگی آن همراه خریداران است.',
          bullets: [
            'نصب، تراز کردن دستگاه، اتصال اولیه و آموزش نحوه استفاده در محل خریدار توسط تکنسین مجاز شرکت گارانتی‌کننده انجام می‌شود.',
            'پشتیبانی فروشگاه پیش و پس از خرید، خریداران را در هماهنگی با مرکز خدمات رسمی و پیگیری درخواست‌ها راهنمایی می‌کند.',
            'تامین قطعات و تعمیرات تخصصی در دوره ضمانت و پس از آن مطابق ضوابط شبکه خدمات پس از فروش شرکت گارانتی‌کننده صورت می‌گیرد.',
          ],
        },
        {
          id: 'warranty-exclusions',
          title: '۳. موارد خارج از پوشش گارانتی',
          body: 'مطابق ضوابط رایج شرکت‌های گارانتی‌کننده لوازم خانگی، موارد زیر معمولاً خارج از پوشش ضمانت‌نامه محسوب می‌شوند:',
          bullets: [
            'بازگشایی کارتن پلمپ و نصب یا راه‌اندازی دستگاه‌های بزرگ (یخچال، لباسشویی، ظرفشویی، تلویزیون و کولر گازی) توسط افراد غیرمجاز خارج از شبکه نمایندگی رسمی.',
            'آسیب‌های ناشی از نوسانات برق شهری در صورت عدم استفاده از محافظ برق استاندارد.',
            'صدمات فیزیکی، ضربه‌خوردگی، شکستگی پنل یا شیشه، نفوذ مایعات به برد الکترونیکی و استفاده غیرخانگی از دستگاه.',
            'مخدوش شدن یا کنده شدن برچسب شماره سریال بدنه یا دستکاری و تعمیر توسط افراد غیرمجاز.',
          ],
        },
        {
          id: 'warranty-documents',
          title: '۴. مدارک لازم برای استفاده از گارانتی',
          body: 'هنگام مراجعه تکنسین مجاز برای نصب اولیه یا دریافت خدمات پس از فروش، همراه داشتن مدارک زیر لازم است:',
          bullets: [
            'اصل کارت یا برگه ضمانت‌نامه شرکتی موجود در بسته‌بندی محصول.',
            'فاکتور خرید فروشگاه یا کد سفارش ثبت‌شده در حساب کاربری.',
            'برچسب سالم شماره سریال (S/N) ثبت‌شده روی بدنه دستگاه.',
          ],
        },
        {
          id: 'service-request-steps',
          title: '۵. روش ثبت درخواست نصب و خدمات پس از فروش',
          body: 'برای هماهنگی نصب اولیه یا استفاده از خدمات پس از فروش، مراحل زیر را انجام دهید:',
          bullets: [
            'گام اول: پس از تحویل کارتن پلمپ لوازم بزرگ در محل، پیش از حضور نصاب مجاز از باز کردن بسته‌بندی خودداری فرمایید.',
            'گام دوم: با شماره مرکز خدمات درج‌شده روی کارتن و کارت گارانتی (یا واحد پشتیبانی فروشگاه برای راهنمایی) تماس بگیرید.',
            'گام سوم: مدل دستگاه، شماره سریال و نشانی دقیق محل نصب را اعلام کنید تا زمان حضور تکنسین مجاز هماهنگ شود.',
            'گام چهارم: پس از نصب و تست اولیه دستگاه، کارت گارانتی تاییدشده توسط تکنسین را نزد خود نگهداری کنید.',
          ],
        },
      ],
    },
    {
      _id: makeObjectId(843),
      id: 3,
      slug: 'privacy',
      title: 'سیاست حفظ حریم خصوصی و امنیت اطلاعات کاربران',
      effective_date: '۱۴۰۴/۰۱/۱۵',
      summary:
        'حفاظت از اطلاعات شخصی، نشانی و حریم خصوصی خریداران یکی از اصول بنیادین فروشگاه است و داده‌های ثبت‌شده صرفاً برای پردازش سفارش و پشتیبانی مشتریان به کار می‌رود.',
      sections: [
        {
          id: 'data-protection',
          title: '۱. جمع‌آوری و حفاظت از اطلاعات شخصی',
          body: 'اطلاعاتی که کاربر هنگام ورود یا ثبت سفارش وارد می‌کند (شامل نام، شماره تلفن همراه، نشانی پستی و ایمیل) صرفاً برای پردازش سفارش، صدور فاکتور و هماهنگی ارسال و نصب استفاده می‌شود.',
        },
        {
          id: 'payment-security',
          title: '۲. امنیت درگاه‌های پرداخت و تراکنش‌های بانکی',
          body: 'تمامی پرداخت‌های آنلاین از طریق درگاه‌های بانکی عضو شاپرک انجام می‌پذیرد و هیچ‌گونه اطلاعات محرمانه کارت بانکی در سرورهای فروشگاه ذخیره نمی‌شود.',
        },
        {
          id: 'sms-notifications',
          title: '۳. ارتباطات پیامکی و کدهای تایید (OTP)',
          body: 'ارسال کد یک‌بارمصرف ورود و پیامک‌های اطلاع‌رسانی وضعیت سفارش تنها برای احراز هویت و پیگیری سفارش‌های مشتری استفاده می‌شود.',
        },
      ],
    },
  ]);

  writeCol('loyalty_tiers', []);
  writeCol('loyalty_installments', []);
  writeCol('loyalty_steps', []);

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
    const thumb = normalizePublicMediaPath(p.thumbnail || '');
    const imagesList = thumb ? [thumb] : [];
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
      has_installment: false,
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
          thumbnail: '/images/studio/kitchen-fridge.jpg',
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
      eyebrow: 'کلکسیون آشپزخانه',
      title: 'بررسی و انتخاب یخچال و ساید بای ساید اینورتر',
      description:
        'بررسی مشخصات فنی، گنجایش، ابعاد و رده مصرف انرژی انواع ساید بای ساید با استعلام پیش از خرید.',
      primary: { href: '/shop?category=refrigerator', label: 'مشاهده یخچال‌ها' },
      secondary: { href: '/guides', label: 'راهنمای انتخاب کالا' },
      icon: 'refrigerator',
      background: 'from-primary via-primary-light to-primary-dark',
      bullets: ['کمپرسور اینورتر', 'سیستم سرمایش دوگانه', 'فناوری نوفراست'],
      image: '/images/studio/kitchen-fridge.jpg',
      imageMode: 'split',
    },
    {
      id: 'washer',
      eyebrow: 'فناوری شستشوی مدرن',
      title: 'ماشین لباسشویی دایرکت درایو با رده انرژی A+++',
      description:
        'بررسی ظرفیت ۸ تا ۱۰ کیلوگرمی با موتور کم‌صدا، شستشوی بخار و برنامه‌های متنوع شستشو.',
      primary: { href: '/shop?category=washer', label: 'مشاهده لباسشویی‌ها' },
      secondary: { href: '/guides', label: 'راهنمای خرید لباسشویی' },
      icon: 'washer',
      background: 'from-primary-dark via-secondary-dark to-secondary',
      bullets: ['موتور دایرکت درایو', 'رده انرژی A+++', 'برنامه‌های متنوع شستشو'],
      image: '/images/studio/laundry-washer.jpg',
      imageMode: 'split',
    },
    {
      id: 'smart-tv',
      eyebrow: 'صوتی و تصویری',
      title: 'تلویزیون‌های هوشمند 4K QLED',
      description:
        'بررسی کیفیت تصویر سینمایی با پنل‌های بدون فریم و سیستم‌عامل هوشمند با امکان استعلام مشخصات.',
      primary: { href: '/shop?category=tv', label: 'مشاهده تلویزیون‌ها' },
      secondary: { href: '/shop', label: 'کاتالوگ محصولات' },
      icon: 'tv',
      background: 'from-primary-dark via-accent-dark to-accent',
      bullets: ['پنل 4K UHD', 'سیستم‌عامل هوشمند', 'پورت‌های متنوع'],
      image: '/images/studio/living-smart-tv.jpg',
      imageMode: 'split',
    },
  ];

  const rawSettings = [
    ['store_name', 'فروشگاه لوازم خانگی نودهی', 'general'],
    ['brand_name', 'نودهی', 'general'],
    ['tagline', 'مرجع بررسی و مقایسه مشخصات لوازم خانگی', 'general'],
    ['logo_url', '', 'general'],
    ['primary_color', '#0F2A43', 'general'],
    ['secondary_color', '#12B5A5', 'general'],
    ['accent_color', '#FF6B35', 'general'],
    ['hero_slides', JSON.stringify(defaultHeroSlides), 'pages'],
    ['phone', '021-91000000', 'general'],
    ['mobile', '09120000000', 'general'],
    ['email', 'info@nodehi.ir', 'general'],
    ['address', 'تهران، خیابان ولیعصر، بالاتر از پارک ساعی، پلاک ۱۲۳، طبقه سوم', 'general'],
    ['free_shipping_threshold', '0', 'shipping'],
    ['working_hours', 'استعلام تلفنی پیش از ثبت سفارش', 'general'],
    ['hero_stats', JSON.stringify([{ value: '۸', label: 'دسته‌بندی اصلی' }, { value: '۱۶', label: 'مدل کاتالوگ' }, { value: '۹', label: 'برند کاتالوگ' }]), 'pages'],
    ['trust_items', JSON.stringify([{ title: 'مشخصات فنی کالا', subtitle: 'بررسی دقیق ابعاد و مصرف انرژی' }, { title: 'استعلام پیش از خرید', subtitle: 'تایید موجودی و شرایط ارسال' }, { title: 'انتخاب آگاهانه', subtitle: 'مقایسه مستقیم برندها و مدل‌ها' }, { title: 'استعلام و هماهنگی', subtitle: 'ارتباط جهت استعلام مشخصات و شرایط' }]), 'pages'],
    ['seo_title', 'فروشگاه لوازم خانگی نودهی | مرجع بررسی و مقایسه مشخصات لوازم خانگی', 'seo'],
    [
      'seo_description',
      'مرجع بررسی و مقایسه مشخصات لوازم خانگی؛ کاتالوگ جامع یخچال، ماشین لباسشویی، ظرفشویی و تلویزیون با استعلام مستقیم پیش از خرید.',
      'seo',
    ],
    [
      'seo_keywords',
      'فروشگاه لوازم خانگی نودهی، بررسی مشخصات یخچال، لباسشویی، ظرفشویی، تلویزیون',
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
      code: 'inquiry',
      name: 'inquiry',
      title: 'هماهنگی و استعلام پرداخت پیش از ثبت نهایی',
      description: 'روش پرداخت هنوز نهایی نشده است و پیش از ثبت نهایی سفارش تأیید می‌شود',
      driver: 'offline',
      merchant_id: '',
      is_active: true,
      order: 1,
    },
    {
      _id: makeObjectId(702),
      id: 2,
      code: 'snappay',
      name: 'snappay',
      title: 'اسنپ‌پی (به‌زودی)',
      description: 'امکان خرید اقساطی پس از اتصال رسمی به اسنپ‌پی یا دیجی‌پی فعال خواهد شد',
      driver: 'snappay',
      merchant_id: '',
      is_active: false,
      order: 2,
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
      read_time: '۱ دقیقه',
      date: '۱۴۰۳/۰۸/۱۲',
      excerpt: 'بررسی نکات کلیدی پیش از خرید یخچال: ظرفیت متناسب با خانواده، موتور اینورتر خطی، فناوری Twin Cooling و استاندارد مصرف انرژی.',
      content:
        'انتخاب یخچال مناسب تأثیر مستقیمی بر مصرف برق خانه و ماندگاری مواد غذایی دارد.\n\n۱. گنجایش و ابعاد استاندارد:\nپیش از هر چیز عرض و عمق محل قرارگیری یخچال و چارچوب درب‌های ورودی منزل را اندازه‌گیری کنید. برای خانواده‌های ۳ تا ۵ نفره، مدل‌های ساید بای ساید ۲۸ تا ۳۲ فوت بهترین توازن فضای یخچال و فریزر را فراهم می‌کنند.\n\n۲. کمپرسور اینورتر دیجیتال و خطی:\nبرخلاف موتورهای قدیمی که مدام خاموش و روشن می‌شدند، کمپرسورهای اینورتر دور موتور را متناسب با دمای محیط تنظیم کرده و تا ۴۰٪ مصرف انرژی و استهلاک را کاهش می‌دهند.\n\n۳. سیستم سرمایش دوگانه (Twin Cooling):\nاین فناوری رطوبت محفظه یخچال را تا ۷۰ درصد حفظ کرده و مانع از انتقال بوی مواد منجمد فریزر به داخل یخچال می‌شود.',
      cover_image: '/images/studio/kitchen-fridge.jpg',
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
      read_time: '۱ دقیقه',
      date: '۱۴۰۳/۰۸/۰۵',
      excerpt: 'چرا لباسشویی‌های نسل جدید بدون تسمه صدای بسیار کمتری دارند و چگونه فناوری هوش مصنوعی AI DD از بافت لباس‌ها محافظت می‌کند؟',
      content:
        'در ماشین‌های لباسشویی نسل جدید، تسمه و پولی حذف شده و موتور مستقیماً به مرکز دیگ شستشو متصل است.\n\nمزایای کلیدی موتور دایرکت درایو:\n• حذف کامل لرزش‌های عرضی در دورهای بالای ۱۴۰۰ و ۱۶۰۰ دور در دقیقه\n• کاهش چشمگیر صدای دستگاه به زیر ۴۸ دسی‌بل (مناسب آپارتمان)\n• کاهش قطعات متحرک و افزایش طول عمر مفید موتور به بیش از ۱۰ سال\n• برنامه‌های حرکتی ۶ گانه (6 Motion) برای شستشوی مشابه دست و حفظ تار و پود پارچه‌های حساس.',
      cover_image: '/images/studio/laundry-washer.jpg',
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
      read_time: '۱ دقیقه',
      date: '۱۴۰۳/۰۷/۲۸',
      excerpt: 'بررسی تفاوت پنل‌های Full Array LED، QLED و OLED، اهمیت درگاه HDMI 2.1 و انتخاب سایز مناسب بر اساس فاصله نشیمن.',
      content:
        'برای تماشای سینمایی فیلم‌ها و تجربه روان بازی‌های پلی‌استیشن ۵ و ایکس‌باکس سری ایکس، نرخ نوسازی تصویر ۱۲۰ هرتز واقعی و درگاه HDMI 2.1 اهمیت کلیدی دارند.\n\nچگونه سایز مناسب تلویزیون را انتخاب کنیم؟\n• فاصله ۲ تا ۲.۵ متر: تلویزیون ۵۵ اینچ\n• فاصله ۲.۵ تا ۳.۵ متر: تلویزیون ۶۵ اینچ\n• فاصله بالای ۳.۵ متر: تلویزیون ۷۵ اینچ و بالاتر.',
      cover_image: '/images/studio/living-smart-tv.jpg',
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
      read_time: '۱ دقیقه',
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

  writeCol('loyalty_tiers', []);

  writeCol('loyalty_installments', []);

  writeCol('loyalty_steps', []);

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

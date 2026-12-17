/**
 * Single deterministic source of truth for store identity, contact details, and public media paths.
 * Used across BrandingContext, Header, Footer, Contact, About, Legal, FAQ, Guides, and JSON-LD schemas
 * so contact and branding values never flip between initial render, API success, or fallback mode.
 */

export const SITE_CONTACT = {
  storeName: 'فروشگاه لوازم خانگی نودهی',
  brandName: 'نودهی',
  tagline: 'مرجع بررسی و مقایسه مشخصات لوازم خانگی',
  phone: '021-91000000',
  mobile: '09120000000',
  email: 'info@nodehi.ir',
  address: 'تهران، خیابان ولیعصر، بالاتر از پارک ساعی، پلاک ۱۲۳، طبقه سوم',
  workingHours: 'پاسخ‌گویی تلفنی و استعلام در روزهای کاری',
  freeShippingThreshold: 0,
  shippingNotice: 'شرایط ارسال پیش از ثبت سفارش اعلام می‌شود',
  primaryColor: '#0F2A43',
  secondaryColor: '#12B5A5',
  accentColor: '#FF6B35',
  siteBaseUrl: 'https://noudalife.ir',
} as const;

export const STUDIO_MEDIA = {
  kitchenFridge: '/images/studio/kitchen-fridge.jpg',
  laundryWasher: '/images/studio/laundry-washer.jpg',
  livingSmartTv: '/images/studio/living-smart-tv.jpg',
  kitchenAirfryer: '/images/studio/kitchen-airfryer.jpg',
} as const;

const LEGACY_MEDIA_MAP: Record<string, string> = {
  '/src/assets/images/hero_modern_kitchen_1794039281589.jpg': STUDIO_MEDIA.kitchenFridge,
  '/src/assets/images/hero_laundry_suite_1794039282738.jpg': STUDIO_MEDIA.laundryWasher,
  '/src/assets/images/showcase_smart_tv_1794039283603.jpg': STUDIO_MEDIA.livingSmartTv,
  '/src/assets/images/showcase_espresso_airfryer_1794039284756.jpg': STUDIO_MEDIA.kitchenAirfryer,
};

/**
 * Normalizes any legacy `/src/assets/images/...` path to its clean public `/images/studio/...` URL.
 */
export function normalizePublicMediaUrl(url?: string | null): string {
  if (!url) return '';
  const trimmed = String(url).trim();
  if (!trimmed) return '';
  return LEGACY_MEDIA_MAP[trimmed] || trimmed;
}

/**
 * Returns true if the URL is a real dedicated studio/product photo (not a generic category placeholder SVG).
 */
export function isRealProductPhoto(url?: string | null): boolean {
  if (!url) return false;
  const clean = normalizePublicMediaUrl(url);
  if (!clean) return false;
  if (clean.startsWith('/images/products/') && clean.endsWith('.svg')) return false;
  if (clean === '/icon.svg' || clean === '/og-default.svg') return false;
  return true;
}

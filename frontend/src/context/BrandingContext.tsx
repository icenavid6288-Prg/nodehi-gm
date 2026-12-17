import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../lib/api';
import { SITE_CONTACT, STUDIO_MEDIA, normalizePublicMediaUrl } from '../lib/siteConfig';

export interface HeroSlideItem {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  primary: { href: string; label: string };
  secondary: { href: string; label: string };
  icon?: string;
  background: string;
  bullets: string[];
  image?: string;
  imageMode?: 'split' | 'cover' | 'icon';
}

export interface PromoBannerItem {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  href: string;
  image: string;
}

export interface HeroStatItem {
  value: string;
  label: string;
}

export interface TrustFeatureItem {
  title: string;
  subtitle: string;
}

export const DEFAULT_HERO_SLIDES_SPA: HeroSlideItem[] = [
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
    image: STUDIO_MEDIA.kitchenFridge,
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
    image: STUDIO_MEDIA.laundryWasher,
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
    image: STUDIO_MEDIA.livingSmartTv,
    imageMode: 'split',
  },
];

export const DEFAULT_PROMO_BANNERS_SPA: PromoBannerItem[] = [
  {
    id: 'promo-tv',
    eyebrow: 'سینمای خانگی',
    title: 'تلویزیون‌های هوشمند 4K QLED',
    subtitle: 'بررسی مشخصات فنی و ابعاد پنل',
    ctaLabel: 'مشاهده مدل‌ها',
    href: '/shop?category=tv',
    image: STUDIO_MEDIA.livingSmartTv,
  },
  {
    id: 'promo-small',
    eyebrow: 'لوازم خرد آشپزخانه',
    title: 'اسپرسوساز و سرخ‌کن بدون روغن',
    subtitle: 'مناسب استفاده روزمره در منزل',
    ctaLabel: 'بررسی مشخصات',
    href: '/shop?category=small-appliance',
    image: STUDIO_MEDIA.kitchenAirfryer,
  },
];

export const DEFAULT_HERO_STATS_SPA: HeroStatItem[] = [
  { value: '۸', label: 'دسته‌بندی اصلی' },
  { value: '۱۶', label: 'مدل کاتالوگ' },
  { value: '۹', label: 'برند کاتالوگ' },
];

export const DEFAULT_TRUST_ITEMS_SPA: TrustFeatureItem[] = [
  { title: 'مشخصات فنی کالا', subtitle: 'بررسی دقیق ابعاد و مصرف انرژی' },
  { title: 'استعلام پیش از خرید', subtitle: 'تایید موجودی و شرایط ارسال' },
  { title: 'انتخاب آگاهانه', subtitle: 'مقایسه مستقیم برندها و مدل‌ها' },
  { title: 'استعلام و هماهنگی', subtitle: 'ارتباط جهت استعلام مشخصات و شرایط' },
];

export const COLOR_PRESETS_SPA = [
  {
    id: 'nodehi-navy',
    label: 'سرمه‌ای و فیروزه‌ای (پیش‌فرض)',
    primary: '#0F2A43',
    secondary: '#12B5A5',
    accent: '#FF6B35',
  },
  {
    id: 'ruby-crimson',
    label: 'یاقوتی و طلایی',
    primary: '#7F1D1D',
    secondary: '#D97706',
    accent: '#E11D48',
  },
  {
    id: 'emerald-luxury',
    label: 'زمردی و کهربایی',
    primary: '#064E3B',
    secondary: '#10B981',
    accent: '#F59E0B',
  },
  {
    id: 'royal-cobalt',
    label: 'آبی لاجوردی و نارنجی',
    primary: '#1E3A8A',
    secondary: '#0EA5E9',
    accent: '#F97316',
  },
  {
    id: 'amethyst-modern',
    label: 'بنفش مدرن و مرجانی',
    primary: '#3B0764',
    secondary: '#8B5CF6',
    accent: '#EC4899',
  },
  {
    id: 'obsidian-gold',
    label: 'ذغالی لوکس و طلایی',
    primary: '#18181B',
    secondary: '#CA8A04',
    accent: '#EA580C',
  },
];

export const LOGO_PRESETS_SPA = [
  {
    id: 'default-text',
    label: 'نشان متنی پیش‌فرض (حرف اول برند)',
    url: '',
  },
  {
    id: 'icon-svg',
    label: 'نشان رسمی فروشگاه (/icon.svg)',
    url: '/icon.svg',
  },
  {
    id: 'appliance-shield',
    label: 'لوگوی سپر اصالت (آبی و فیروزه‌ای)',
    url: `data:image/svg+xml;utf8,${encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" rx="20" fill="#0F2A43"/><path d="M40 14L62 24v16c0 14.5-9.4 25.4-22 30-12.6-4.6-22-15.5-22-30V24l22-10z" fill="#12B5A5"/><path d="M34 41l5 5 11-12" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>'
    )}`,
  },
  {
    id: 'modern-home',
    label: 'لوگوی خانه مدرن (نارنجی و سرمه‌ای)',
    url: `data:image/svg+xml;utf8,${encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" rx="20" fill="#FF6B35"/><path d="M18 40L40 20l22 20v22a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V40z" fill="#0F2A43"/><rect x="33" y="44" width="14" height="22" rx="3" fill="#ffffff"/></svg>'
    )}`,
  },
];

function hexToRgbTriplet(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function adjustRgb([r, g, b]: [number, number, number], delta: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `${clamp(r + delta)} ${clamp(g + delta)} ${clamp(b + delta)}`;
}

export function applyThemeCssVars(
  primary: string,
  secondary: string,
  accent: string,
  faviconUrl?: string
) {
  if (typeof document === 'undefined') return;
  const p = hexToRgbTriplet(primary) ?? [15, 42, 67];
  const s = hexToRgbTriplet(secondary) ?? [18, 181, 165];
  const a = hexToRgbTriplet(accent) ?? [255, 107, 53];

  const root = document.documentElement;
  root.style.setProperty('--color-primary', `${p[0]} ${p[1]} ${p[2]}`);
  root.style.setProperty('--color-primary-light', adjustRgb(p, 28));
  root.style.setProperty('--color-primary-dark', adjustRgb(p, -18));
  root.style.setProperty('--color-secondary', `${s[0]} ${s[1]} ${s[2]}`);
  root.style.setProperty('--color-secondary-light', adjustRgb(s, 32));
  root.style.setProperty('--color-secondary-dark', adjustRgb(s, -26));
  root.style.setProperty('--color-accent', `${a[0]} ${a[1]} ${a[2]}`);
  root.style.setProperty('--color-accent-light', adjustRgb(a, 28));
  root.style.setProperty('--color-accent-dark', adjustRgb(a, -24));

  if (faviconUrl !== undefined) {
    let iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!iconLink) {
      iconLink = document.createElement('link');
      iconLink.rel = 'icon';
      document.head.appendChild(iconLink);
    }
    iconLink.href = faviconUrl || '/icon.svg';
  }
}

export interface BrandingState {
  storeName: string;
  brandName: string;
  tagline: string;
  logoUrl: string;
  footerLogoUrl: string;
  faviconUrl: string;
  announcementText: string;
  announcementEnabled: boolean;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  heroSlides: HeroSlideItem[];
  promoBanners: PromoBannerItem[];
  heroStats: HeroStatItem[];
  trustItems: TrustFeatureItem[];
  whyUsSubtitle: string;
  whyUsTitle: string;
  whyUsDescription: string;
  footerDescription: string;
  copyrightText: string;
  aboutStory: string;
  seoEditorialTitle: string;
  seoEditorialText: string;
  supportPhone: string;
  mobilePhone: string;
  email: string;
  address: string;
  workingHours: string;
  freeShippingThreshold: number;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
}

interface BrandingContextValue extends BrandingState {
  refreshBranding: () => Promise<void>;
  previewBranding: (patch: Partial<BrandingState>) => void;
}

export const DEFAULT_BRANDING_STATE: BrandingState = {
  storeName: SITE_CONTACT.storeName,
  brandName: SITE_CONTACT.brandName,
  tagline: SITE_CONTACT.tagline,
  logoUrl: '',
  footerLogoUrl: '',
  faviconUrl: '/icon.svg',
  announcementText: 'جهت استعلام موجودی کالا، مشخصات فنی و هماهنگی شرایط ارسال پیش از خرید با ما در تماس باشید.',
  announcementEnabled: true,
  primaryColor: SITE_CONTACT.primaryColor,
  secondaryColor: SITE_CONTACT.secondaryColor,
  accentColor: SITE_CONTACT.accentColor,
  heroSlides: DEFAULT_HERO_SLIDES_SPA,
  promoBanners: DEFAULT_PROMO_BANNERS_SPA,
  heroStats: DEFAULT_HERO_STATS_SPA,
  trustItems: DEFAULT_TRUST_ITEMS_SPA,
  whyUsSubtitle: 'بررسی و مقایسه مشخصات لوازم خانگی',
  whyUsTitle: 'راهنمای انتخاب و مقایسه مشخصات در فروشگاه نودهی',
  whyUsDescription:
    'بررسی مشخصات فنی، ابعاد دقیق، مصرف انرژی و مقایسه مستقیم مدل‌های منتخب لوازم خانگی با امکان استعلام پیش از خرید.',
  footerDescription:
    'مرجع بررسی و مقایسه مشخصات انواع لوازم خانگی در ایران. کلیه شرایط گارانتی و نحوه ارسال پیش از ثبت نهایی سفارش استعلام و هماهنگ می‌شود.',
  copyrightText: '© تمامی حقوق برای فروشگاه لوازم خانگی نودهی محفوظ است.',
  aboutStory:
    'فروشگاه لوازم خانگی نودهی با هدف ارائه مشخصات فنی دقیق، بررسی تخصصی و شفافیت اطلاعات به خریداران راه‌اندازی شده است.',
  seoEditorialTitle: 'بررسی و مقایسه مشخصات انواع لوازم خانگی در فروشگاه نودهی',
  seoEditorialText:
    'فروشگاه لوازم خانگی نودهی مرجع بررسی مشخصات فنی، گنجایش، ابعاد و رده مصرف انرژی انواع یخچال و فریزر، ماشین لباسشویی، ظرفشویی، تلویزیون و لوازم خرد آشپزخانه است. امکان استعلام موجودی، مشخصات و شرایط ارسال پیش از ثبت سفارش برای خریداران فراهم است.',
  supportPhone: SITE_CONTACT.phone,
  mobilePhone: SITE_CONTACT.mobile,
  email: SITE_CONTACT.email,
  address: SITE_CONTACT.address,
  workingHours: SITE_CONTACT.workingHours,
  freeShippingThreshold: 0,
  seoTitle: 'فروشگاه لوازم خانگی نودهی | بررسی و انتخاب آنلاین',
  seoDescription:
    'مرجع بررسی و مقایسه مشخصات فنی لوازم خانگی، یخچال، ماشین لباسشویی، تلویزیون و کولر گازی با امکان استعلام پیش از خرید.',
  seoKeywords:
    'لوازم خانگی, بررسی مشخصات فنی, قیمت یخچال ساید بای ساید, ماشین لباسشویی, فروشگاه نودهی',
};

function parseJsonArray<T>(raw: any, fallback: T[]): T[] {
  if (!raw) return fallback;
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // ignore
  }
  return fallback;
}

function normalizeHeroSlides(slides: HeroSlideItem[]): HeroSlideItem[] {
  return slides.map((slide) => {
    let bg = slide.background || 'from-primary via-primary-light to-primary-dark';
    // Ensure high WCAG AA contrast on light teal/orange gradients
    if (bg.includes('via-secondary to-secondary-light')) {
      bg = 'from-primary-dark via-secondary-dark to-secondary';
    } else if (bg.includes('from-accent-dark via-accent to-accent-light')) {
      bg = 'from-primary-dark via-accent-dark to-accent';
    }
    return {
      ...slide,
      background: bg,
      image: slide.image ? normalizePublicMediaUrl(slide.image) : slide.image,
    };
  });
}

function normalizePromoBanners(banners: PromoBannerItem[]): PromoBannerItem[] {
  return banners.map((banner) => ({
    ...banner,
    image: normalizePublicMediaUrl(banner.image),
  }));
}

const BrandingContext = createContext<BrandingContextValue | null>(null);

export const BrandingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<BrandingState>(DEFAULT_BRANDING_STATE);

  const refreshBranding = useCallback(async () => {
    try {
      const res = await api.getPublicSettings();
      if (res.ok && res.settings) {
        const s = res.settings;
        const parsedSlides = normalizeHeroSlides(
          parseJsonArray<HeroSlideItem>(
            s.hero_slides || s['pages.hero.slides'],
            DEFAULT_HERO_SLIDES_SPA
          )
        );
        const parsedPromos = normalizePromoBanners(
          parseJsonArray<PromoBannerItem>(s.promo_banners, DEFAULT_PROMO_BANNERS_SPA)
        );
        const parsedStats = parseJsonArray<HeroStatItem>(s.hero_stats, DEFAULT_HERO_STATS_SPA);
        const parsedTrust = parseJsonArray<TrustFeatureItem>(
          s.trust_items,
          DEFAULT_TRUST_ITEMS_SPA
        );

        const next: BrandingState = {
          storeName: s.store_name || DEFAULT_BRANDING_STATE.storeName,
          brandName: s.brand_name || s['site.brandName'] || DEFAULT_BRANDING_STATE.brandName,
          tagline: s.tagline || s['site.tagline'] || DEFAULT_BRANDING_STATE.tagline,
          logoUrl: normalizePublicMediaUrl(s.logo_url ?? s['site.logoUrl'] ?? ''),
          footerLogoUrl: normalizePublicMediaUrl(s.footer_logo_url ?? ''),
          faviconUrl: s.favicon_url || DEFAULT_BRANDING_STATE.faviconUrl,
          announcementText: s.announcement_text || DEFAULT_BRANDING_STATE.announcementText,
          announcementEnabled:
            s.announcement_enabled === undefined
              ? true
              : String(s.announcement_enabled) !== 'false' && String(s.announcement_enabled) !== '0',
          primaryColor:
            s.primary_color || s['site.primaryColor'] || DEFAULT_BRANDING_STATE.primaryColor,
          secondaryColor:
            s.secondary_color || s['site.secondaryColor'] || DEFAULT_BRANDING_STATE.secondaryColor,
          accentColor:
            s.accent_color || s['site.accentColor'] || DEFAULT_BRANDING_STATE.accentColor,
          heroSlides: parsedSlides,
          promoBanners: parsedPromos,
          heroStats: parsedStats,
          trustItems: parsedTrust,
          whyUsSubtitle: s.why_us_subtitle || DEFAULT_BRANDING_STATE.whyUsSubtitle,
          whyUsTitle: s.why_us_title || DEFAULT_BRANDING_STATE.whyUsTitle,
          whyUsDescription: s.why_us_description || DEFAULT_BRANDING_STATE.whyUsDescription,
          footerDescription: s.footer_description || DEFAULT_BRANDING_STATE.footerDescription,
          copyrightText: s.copyright_text || DEFAULT_BRANDING_STATE.copyrightText,
          aboutStory: s.about_story || DEFAULT_BRANDING_STATE.aboutStory,
          seoEditorialTitle: s.seo_editorial_title || DEFAULT_BRANDING_STATE.seoEditorialTitle,
          seoEditorialText: s.seo_editorial_text || DEFAULT_BRANDING_STATE.seoEditorialText,
          supportPhone: s.phone || s['site.supportPhone'] || DEFAULT_BRANDING_STATE.supportPhone,
          mobilePhone: s.mobile || DEFAULT_BRANDING_STATE.mobilePhone,
          email: s.email || DEFAULT_BRANDING_STATE.email,
          address: s.address || DEFAULT_BRANDING_STATE.address,
          workingHours: s.working_hours || DEFAULT_BRANDING_STATE.workingHours,
          freeShippingThreshold: Number(
            s.free_shipping_threshold || DEFAULT_BRANDING_STATE.freeShippingThreshold
          ),
          seoTitle: s.seo_title || DEFAULT_BRANDING_STATE.seoTitle,
          seoDescription: s.seo_description || DEFAULT_BRANDING_STATE.seoDescription,
          seoKeywords: s.seo_keywords || DEFAULT_BRANDING_STATE.seoKeywords,
        };
        setState(next);
        applyThemeCssVars(next.primaryColor, next.secondaryColor, next.accentColor, next.faviconUrl);
      }
    } catch {
      // Keep deterministic SITE_CONTACT defaults
    }
  }, []);

  useEffect(() => {
    void refreshBranding();
  }, [refreshBranding]);

  const previewBranding = useCallback((patch: Partial<BrandingState>) => {
    setState((prev) => {
      const next = { ...prev, ...patch };
      applyThemeCssVars(next.primaryColor, next.secondaryColor, next.accentColor, next.faviconUrl);
      return next;
    });
  }, []);

  return (
    <BrandingContext.Provider value={{ ...state, refreshBranding, previewBranding }}>
      {children}
    </BrandingContext.Provider>
  );
};

export function useBranding(): BrandingContextValue {
  const ctx = useContext(BrandingContext);
  if (!ctx) {
    return {
      ...DEFAULT_BRANDING_STATE,
      refreshBranding: async () => {},
      previewBranding: () => {},
    };
  }
  return ctx;
}

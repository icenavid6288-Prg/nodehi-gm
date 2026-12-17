import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  AlertTriangle,
  Users,
  CheckCircle2,
  Palette,
  Image as ImageIcon,
  Save,
  Plus,
  Trash2,
  RotateCcw,
  Globe,
  Tag,
  MessageSquare,
  ExternalLink,
  Lock,
  KeyRound,
  Phone,
  Settings,
  Sparkles,
  FileText,
  Megaphone,
  Layers,
  Menu,
  CreditCard,
  Send,
  Store,
  ChevronDown,
  BookOpen,
} from 'lucide-react';
import { api } from '../lib/api';
import { formatPrice, formatDate, getOrderStatusLabel } from '../lib/format';
import {
  useBranding,
  COLOR_PRESETS_SPA,
  LOGO_PRESETS_SPA,
  DEFAULT_HERO_SLIDES_SPA,
  DEFAULT_PROMO_BANNERS_SPA,
  DEFAULT_HERO_STATS_SPA,
  DEFAULT_TRUST_ITEMS_SPA,
  HeroSlideItem,
  PromoBannerItem,
  HeroStatItem,
  TrustFeatureItem,
} from '../context/BrandingContext';
import { useAuth } from '../context/AuthContext';
import { SeoHead } from '../components/SeoHead';
import {
  AdminUsersView,
  AdminPaymentsView,
  AdminSmsView,
  AdminMarketplacesView,
} from '../components/AdminIntegrations';
import { AdminSitemapBlogView } from '../components/AdminSitemapBlog';

type AdminTab =
  | 'settings'
  | 'sitemap_blog'
  | 'users'
  | 'payments'
  | 'sms'
  | 'marketplaces'
  | 'products'
  | 'orders'
  | 'coupons'
  | 'engagement';
type SettingsSection = 'all' | 'identity' | 'colors' | 'banners' | 'content' | 'contact_seo';

export const Admin: React.FC = () => {
  // Dev-only admin shortcuts (one-click quick login + on-screen dev code) are disabled in production builds.
  const ENABLE_DEV_ADMIN_LOGIN = false;
  const branding = useBranding();
  const { user, isAdmin, loading: authLoading, setSession } = useAuth();

  // Admin Login Gate State
  const [authStep, setAuthStep] = useState<'phone' | 'otp'>('phone');
  const [adminPhone, setAdminPhone] = useState('');
  const [adminOtp, setAdminOtp] = useState('');
  const [adminDevCode, setAdminDevCode] = useState<string | null>(null);
  const [adminAuthError, setAdminAuthError] = useState<string | null>(null);
  const [adminAuthSubmitting, setAdminAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('settings');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDockHovered, setIsDockHovered] = useState(false);
  const [settingsSection, setSettingsSection] = useState<SettingsSection>('all');
  const [stats, setStats] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [adminUsers, setAdminUsers] = useState<any[]>([]);
  const [articles, setArticles] = useState<any[]>([]);
  const [articleCategories, setArticleCategories] = useState<any[]>([]);
  const [sitemapData, setSitemapData] = useState<any>(null);
  const [paymentGateways, setPaymentGateways] = useState<any[]>([]);
  const [snappayConfig, setSnappayConfig] = useState<any>({
    base_url: 'https://api.snapppay.ir',
    client_id: 'nodehi_snappay_client',
    client_secret: 'snapp_sec_98a76b54c321',
    username: 'nodehi_merchant',
    password: '••••••••••••',
    min_amount: 1000000,
    max_amount: 100000000,
    installments_count: 4,
    sandbox: false,
  });
  const [smsConfig, setSmsConfig] = useState<any>({
    sms_provider: 'kavenegar',
    sms_api_key: '6B4156454E454741525F4E4F444548495F415049',
    sms_sender_line: '10008663',
    sms_username: 'nodehi_store',
    sms_admin_mobile: '09120000000',
    sms_otp_pattern: 'nodehi-otp-verify',
    sms_order_pattern: 'nodehi-order-placed',
    sms_shipped_pattern: 'nodehi-order-shipped',
    sms_admin_alert_pattern: 'nodehi-admin-new-order',
    sms_enable_otp: true,
    sms_enable_order_confirm: true,
    sms_enable_shipping_tracking: true,
    sms_enable_admin_alert: true,
  });
  const [smsLogs, setSmsLogs] = useState<any[]>([]);
  const [marketplaceConfig, setMarketplaceConfig] = useState<{ torob: any; digikala: any }>({
    torob: {
      enabled: true,
      feed_url: '/api/torob/products',
      price_markup_percent: 0,
      guarantee_override: '۲۴ ماه گارانتی معتبر شرکتی',
    },
    digikala: {
      enabled: true,
      seller_id: 'DK-SELLER-49821',
      api_key: 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.nodehi_dk_seller_token',
      lead_time_days: 1,
      max_per_order: 2,
      last_sync: '۱۴۰۳/۰۸/۱۵ - ۱۴:۳۰',
    },
  });
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);

  // Full Dynamic Site Settings State
  const [storeName, setStoreName] = useState(branding.storeName);
  const [brandName, setBrandName] = useState(branding.brandName);
  const [tagline, setTagline] = useState(branding.tagline);
  const [logoUrl, setLogoUrl] = useState(branding.logoUrl);
  const [footerLogoUrl, setFooterLogoUrl] = useState(branding.footerLogoUrl);
  const [faviconUrl, setFaviconUrl] = useState(branding.faviconUrl);
  const [announcementText, setAnnouncementText] = useState(branding.announcementText);
  const [announcementEnabled, setAnnouncementEnabled] = useState(branding.announcementEnabled);
  const [primaryColor, setPrimaryColor] = useState(branding.primaryColor);
  const [secondaryColor, setSecondaryColor] = useState(branding.secondaryColor);
  const [accentColor, setAccentColor] = useState(branding.accentColor);
  const [slides, setSlides] = useState<HeroSlideItem[]>(branding.heroSlides);
  const [promoBanners, setPromoBanners] = useState<PromoBannerItem[]>(branding.promoBanners);
  const [heroStats, setHeroStats] = useState<HeroStatItem[]>(branding.heroStats);
  const [trustItems, setTrustItems] = useState<TrustFeatureItem[]>(branding.trustItems);
  const [whyUsSubtitle, setWhyUsSubtitle] = useState(branding.whyUsSubtitle);
  const [whyUsTitle, setWhyUsTitle] = useState(branding.whyUsTitle);
  const [whyUsDescription, setWhyUsDescription] = useState(branding.whyUsDescription);
  const [footerDescription, setFooterDescription] = useState(branding.footerDescription);
  const [copyrightText, setCopyrightText] = useState(branding.copyrightText);
  const [aboutStory, setAboutStory] = useState(branding.aboutStory);
  const [seoEditorialTitle, setSeoEditorialTitle] = useState(branding.seoEditorialTitle);
  const [seoEditorialText, setSeoEditorialText] = useState(branding.seoEditorialText);
  const [supportPhone, setSupportPhone] = useState(branding.supportPhone);
  const [mobilePhone, setMobilePhone] = useState(branding.mobilePhone);
  const [email, setEmail] = useState(branding.email);
  const [address, setAddress] = useState(branding.address);
  const [workingHours, setWorkingHours] = useState(branding.workingHours);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(branding.freeShippingThreshold);
  const [seoTitle, setSeoTitle] = useState(branding.seoTitle);
  const [seoDescription, setSeoDescription] = useState(branding.seoDescription);
  const [seoKeywords, setSeoKeywords] = useState(branding.seoKeywords);

  const [savingSettings, setSavingSettings] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  // New Product Modal State
  const [showNewProduct, setShowNewProduct] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdSlug, setNewProdSlug] = useState('');
  const [newProdPrice, setNewProdPrice] = useState(25000000);
  const [newProdComparePrice, setNewProdComparePrice] = useState(27500000);
  const [newProdStock, setNewProdStock] = useState(10);
  const [newProdCatId, setNewProdCatId] = useState(1);
  const [newProdBrandId, setNewProdBrandId] = useState(1);
  const [newProdThumb, setNewProdThumb] = useState('/images/products/refrigerator.svg');
  const [newProdShortDesc, setNewProdShortDesc] = useState('');

  // New Coupon State
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponTitle, setNewCouponTitle] = useState('');
  const [newCouponType, setNewCouponType] = useState<'PERCENT' | 'FIXED'>('PERCENT');
  const [newCouponValue, setNewCouponValue] = useState(10);
  const [newCouponMinOrder, setNewCouponMinOrder] = useState(5000000);

  useEffect(() => {
    setStoreName(branding.storeName);
    setBrandName(branding.brandName);
    setTagline(branding.tagline);
    setLogoUrl(branding.logoUrl);
    setFooterLogoUrl(branding.footerLogoUrl);
    setFaviconUrl(branding.faviconUrl);
    setAnnouncementText(branding.announcementText);
    setAnnouncementEnabled(branding.announcementEnabled);
    setPrimaryColor(branding.primaryColor);
    setSecondaryColor(branding.secondaryColor);
    setAccentColor(branding.accentColor);
    setSlides(branding.heroSlides);
    setPromoBanners(branding.promoBanners);
    setHeroStats(branding.heroStats);
    setTrustItems(branding.trustItems);
    setWhyUsSubtitle(branding.whyUsSubtitle);
    setWhyUsTitle(branding.whyUsTitle);
    setWhyUsDescription(branding.whyUsDescription);
    setFooterDescription(branding.footerDescription);
    setCopyrightText(branding.copyrightText);
    setAboutStory(branding.aboutStory);
    setSeoEditorialTitle(branding.seoEditorialTitle);
    setSeoEditorialText(branding.seoEditorialText);
    setSupportPhone(branding.supportPhone);
    setMobilePhone(branding.mobilePhone);
    setEmail(branding.email);
    setAddress(branding.address);
    setWorkingHours(branding.workingHours);
    setFreeShippingThreshold(branding.freeShippingThreshold);
    setSeoTitle(branding.seoTitle);
    setSeoDescription(branding.seoDescription);
    setSeoKeywords(branding.seoKeywords);
  }, [branding]);

  const loadAllAdminData = () => {
    setLoading(true);
    Promise.all([
      api.getAdminDashboard(),
      api.getAdminOrders(),
      api.getAdminProducts(),
      api.getCategories(),
      api.getBrands(),
      api.getAdminCoupons(),
      api.getAdminContacts(),
      api.getAdminReviews(),
      api.getAdminUsers(),
      api.getAdminPaymentGateways(),
      api.getAdminSms(),
      api.getAdminMarketplaces(),
      api.getAdminArticles(),
      api.getAdminSitemap(),
    ])
      .then(
        ([
          dashRes,
          ordRes,
          prodRes,
          catRes,
          brandRes,
          coupRes,
          contRes,
          revRes,
          usersRes,
          gwRes,
          smsRes,
          mpRes,
          artRes,
          smRes,
        ]) => {
          if (dashRes.ok) setStats(dashRes.stats);
          if (ordRes.ok) setOrders(ordRes.orders || []);
          if (prodRes.ok) setProducts(prodRes.products || []);
          if (catRes.ok) setCategories(catRes.categories || []);
          if (brandRes.ok) setBrands(brandRes.brands || []);
          if (coupRes.ok) setCoupons(coupRes.coupons || []);
          if (contRes.ok) setContacts(contRes.contacts || []);
          if (revRes.ok) setReviews(revRes.reviews || []);
          if (usersRes.ok) setAdminUsers(usersRes.users || []);
          if (gwRes.ok) {
            setPaymentGateways(gwRes.gateways || []);
            if (gwRes.snappayConfig) setSnappayConfig(gwRes.snappayConfig);
          }
          if (smsRes.ok) {
            if (smsRes.config) setSmsConfig(smsRes.config);
            setSmsLogs(smsRes.logs || []);
          }
          if (mpRes.ok) {
            setMarketplaceConfig({
              torob: mpRes.torob || {},
              digikala: mpRes.digikala || {},
            });
          }
          if (artRes?.ok) {
            setArticles(artRes.articles || []);
            setArticleCategories(artRes.categories || []);
          }
          if (smRes?.ok) {
            setSitemapData({
              xml: smRes.xml,
              stats: smRes.stats,
              urls: smRes.urls || [],
            });
          }
        }
      )
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (isAdmin) {
      loadAllAdminData();
    } else {
      setLoading(false);
    }
  }, [isAdmin]);

  const handleRequestAdminOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminAuthSubmitting(true);
    setAdminAuthError(null);
    try {
      const res = await api.requestOtp(adminPhone.trim());
      if (res.ok) {
        setAuthStep('otp');
        if (res.devCode) {
          setAdminDevCode(String(res.devCode));
        }
      }
    } catch (err: any) {
      setAdminAuthError(err.message || 'خطا در ارسال کد تأیید مدیریت');
    } finally {
      setAdminAuthSubmitting(false);
    }
  };

  const handleVerifyAdminOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminAuthSubmitting(true);
    setAdminAuthError(null);
    try {
      const res = await api.verifyOtp(adminPhone.trim(), adminOtp.trim());
      if (res.ok) {
        if (res.user?.role !== 'ADMIN' && res.user?.role !== 'SUPER_ADMIN') {
          setAdminAuthError('این شماره موبایل دارای سطح دسترسی مدیریت فروشگاه نیست.');
          return;
        }
        setSession(res.token, res.user);
      }
    } catch (err: any) {
      setAdminAuthError(err.message || 'کد تأیید نامعتبر است');
    } finally {
      setAdminAuthSubmitting(false);
    }
  };

  const handleQuickAdminLogin = async () => {
    setAdminAuthSubmitting(true);
    setAdminAuthError(null);
    try {
      await api.requestOtp('09120000000');
      const res = await api.verifyOtp('09120000000', '12345');
      if (res.ok) {
        setSession(res.token, res.user);
      }
    } catch (err: any) {
      setAdminAuthError(err.message || 'خطا در ورود سریع مدیر');
    } finally {
      setAdminAuthSubmitting(false);
    }
  };

  const showToast = (msg: string) => {
    setSaveSuccess(msg);
    setTimeout(() => setSaveSuccess(null), 4000);
  };

  const handleSelectColorPreset = (preset: (typeof COLOR_PRESETS_SPA)[number]) => {
    setPrimaryColor(preset.primary);
    setSecondaryColor(preset.secondary);
    setAccentColor(preset.accent);
    branding.previewBranding({
      primaryColor: preset.primary,
      secondaryColor: preset.secondary,
      accentColor: preset.accent,
    });
  };

  const handleSaveSettings = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSavingSettings(true);
    try {
      await api.saveAdminSettings({
        store_name: storeName,
        brand_name: brandName,
        tagline,
        logo_url: logoUrl,
        footer_logo_url: footerLogoUrl,
        favicon_url: faviconUrl,
        announcement_text: announcementText,
        announcement_enabled: String(announcementEnabled),
        primary_color: primaryColor,
        secondary_color: secondaryColor,
        accent_color: accentColor,
        hero_slides: slides,
        promo_banners: promoBanners,
        hero_stats: heroStats,
        trust_items: trustItems,
        why_us_subtitle: whyUsSubtitle,
        why_us_title: whyUsTitle,
        why_us_description: whyUsDescription,
        footer_description: footerDescription,
        copyright_text: copyrightText,
        about_story: aboutStory,
        seo_editorial_title: seoEditorialTitle,
        seo_editorial_text: seoEditorialText,
        phone: supportPhone,
        mobile: mobilePhone,
        email,
        address,
        working_hours: workingHours,
        free_shipping_threshold: String(freeShippingThreshold),
        seo_title: seoTitle,
        seo_description: seoDescription,
        seo_keywords: seoKeywords,
      });
      await branding.refreshBranding();
      showToast('تمامی تنظیمات سایت، رنگ‌ها، لوگوها و متون با موفقیت در دیتابیس ذخیره و در کل سایت اعمال شد.');
    } catch (err: any) {
      showToast(err.message || 'خطا در ذخیره تنظیمات');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleImageFileUpload = (
    file: File | null,
    onResult: (dataUrl: string) => void
  ) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onResult(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const updateSlideField = (idx: number, patch: Partial<HeroSlideItem>) => {
    setSlides((prev) => {
      const next = prev.map((s, i) => (i === idx ? { ...s, ...patch } : s));
      branding.previewBranding({ heroSlides: next });
      return next;
    });
  };

  const addNewSlide = () => {
    setSlides((prev) => {
      const next: HeroSlideItem[] = [
        ...prev,
        {
          id: `slide-${Date.now()}`,
          eyebrow: 'جشنواره فروش ویژه',
          title: 'عنوان اسلاید جدید',
          description: 'توضیحات اسلاید جدید را در این بخش وارد کنید.',
          primary: { href: '/shop', label: 'مشاهده محصولات' },
          secondary: { href: '/guides', label: 'راهنمای خرید' },
          icon: 'refrigerator',
          background: 'from-primary via-primary-light to-primary-dark',
          bullets: ['ارسال سریع', 'گارانتی معتبر'],
          image: '/images/studio/kitchen-fridge.jpg',
          imageMode: 'split',
        },
      ];
      branding.previewBranding({ heroSlides: next });
      return next;
    });
  };

  const removeSlide = (idx: number) => {
    if (slides.length <= 1) return;
    setSlides((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      branding.previewBranding({ heroSlides: next });
      return next;
    });
  };

  const updatePromoBannerField = (idx: number, patch: Partial<PromoBannerItem>) => {
    setPromoBanners((prev) => {
      const next = prev.map((b, i) => (i === idx ? { ...b, ...patch } : b));
      branding.previewBranding({ promoBanners: next });
      return next;
    });
  };

  const updateHeroStatField = (idx: number, patch: Partial<HeroStatItem>) => {
    setHeroStats((prev) => {
      const next = prev.map((st, i) => (i === idx ? { ...st, ...patch } : st));
      branding.previewBranding({ heroStats: next });
      return next;
    });
  };

  const updateTrustItemField = (idx: number, patch: Partial<TrustFeatureItem>) => {
    setTrustItems((prev) => {
      const next = prev.map((t, i) => (i === idx ? { ...t, ...patch } : t));
      branding.previewBranding({ trustItems: next });
      return next;
    });
  };

  // Order Update
  const handleStatusChange = async (orderId: number, status: string, trackingCode?: string) => {
    setSavingId(orderId);
    try {
      const res = await api.updateAdminOrder(orderId, { status, tracking_code: trackingCode });
      if (res.ok) {
        setOrders(
          orders.map((o) =>
            o.id === orderId
              ? { ...o, status, tracking_code: trackingCode ?? o.tracking_code }
              : o
          )
        );
        showToast('وضعیت سفارش بروزرسانی شد.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingId(null);
    }
  };

  // Product CRUD
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.createAdminProduct({
        name: newProdName,
        slug: newProdSlug || `product-${Date.now()}`,
        price: newProdPrice,
        compare_price: newProdComparePrice || null,
        stock: newProdStock,
        category_id: newProdCatId,
        brand_id: newProdBrandId,
        thumbnail: newProdThumb,
        short_description:
          newProdShortDesc || `خرید آنلاین ${newProdName} با مشخصات کاتالوگ`,
      });
      if (res.ok) {
        setShowNewProduct(false);
        setNewProdName('');
        setNewProdSlug('');
        setNewProdShortDesc('');
        loadAllAdminData();
        showToast('محصول جدید با موفقیت به فروشگاه اضافه شد.');
      }
    } catch (err: any) {
      showToast(err.message || 'خطا در ثبت محصول');
    }
  };

  const handleUpdateProductInline = async (prod: any, patch: Record<string, any>) => {
    setSavingId(prod.id);
    try {
      const res = await api.updateAdminProduct(prod.id, patch);
      if (res.ok) {
        setProducts((prev) => prev.map((p) => (p.id === prod.id ? { ...p, ...patch } : p)));
        showToast(`محصول «${prod.name}» بروزرسانی شد.`);
      }
    } catch (err: any) {
      showToast(err.message || 'خطا در بروزرسانی محصول');
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteProduct = async (id: number) => {
    try {
      const res = await api.deleteAdminProduct(id);
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
        showToast('محصول از دیتابیس حذف شد.');
      }
    } catch (err: any) {
      showToast(err.message || 'خطا در حذف محصول');
    }
  };

  // Coupon CRUD
  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode.trim()) return;
    try {
      const res = await api.createAdminCoupon({
        code: newCouponCode.trim().toUpperCase(),
        title: newCouponTitle || 'کد تخفیف ویژه',
        type: newCouponType,
        value: newCouponValue,
        min_order_amount: newCouponMinOrder,
      });
      if (res.ok) {
        setCoupons((prev) => [res.coupon, ...prev]);
        setNewCouponCode('');
        setNewCouponTitle('');
        showToast('کد تخفیف جدید ایجاد شد.');
      }
    } catch (err: any) {
      showToast(err.message || 'خطا در ایجاد کد تخفیف');
    }
  };

  const handleDeleteCoupon = async (id: number) => {
    await api.deleteAdminCoupon(id);
    setCoupons((prev) => prev.filter((c) => c.id !== id));
    showToast('کد تخفیف حذف شد.');
  };

  const handleDeleteReview = async (id: number) => {
    await api.deleteAdminReview(id);
    setReviews((prev) => prev.filter((r) => r.id !== id));
    showToast('دیدگاه حذف شد.');
  };

  if (authLoading) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3 animate-pulse">
          <Lock className="w-6 h-6" />
        </div>
        <p className="text-xs font-bold text-slate-500">در حال بررسی سطح دسترسی مدیریت...</p>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <SeoHead
          title="ورود مدیر سیستم"
          description="بخش خصوصی مدیریت فروشگاه لوازم خانگی نودهی."
          canonicalPath="/admin"
          noindex={true}
        />

        <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-xl space-y-6">
          <div className="text-center">
            <div className="w-14 h-14 rounded-2xl bg-primary text-white flex items-center justify-center mx-auto mb-4 shadow-md">
              <Lock className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-black text-slate-900">ورود اختصاصی مدیر فروشگاه</h1>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              این بخش فقط مخصوص مدیران احراز هویت‌شده فروشگاه {brandName} است و در منوهای عمومی برای بازدیدکنندگان عادی نمایش داده نمی‌شود.
            </p>
          </div>

          {user && !isAdmin && (
            <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold p-3.5 rounded-2xl text-center">
              حساب کاربری فعلی شما ({user.phone}) دسترسی مدیریت ندارد. لطفاً با حساب مدیر وارد شوید.
            </div>
          )}

          {authStep === 'phone' ? (
            <form onSubmit={handleRequestAdminOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  شماره موبایل مدیر سیستم
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={adminPhone}
                    onChange={(e) => setAdminPhone(e.target.value)}
                    placeholder="0912..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pr-10 pl-4 text-sm font-mono text-left tabular-nums"
                    dir="ltr"
                    required
                  />
                  <Phone className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {adminAuthError && (
                <div className="bg-rose-50 text-rose-600 text-xs font-bold p-3 rounded-xl">
                  {adminAuthError}
                </div>
              )}

              <button
                type="submit"
                disabled={adminAuthSubmitting}
                className="w-full bg-primary hover:bg-primary-light text-white font-bold py-3.5 rounded-xl text-sm transition-colors"
              >
                {adminAuthSubmitting ? 'در حال بررسی...' : 'ارسال کد امنیتی مدیر'}
              </button>

              {ENABLE_DEV_ADMIN_LOGIN && (
<button
  type="button"
  disabled={adminAuthSubmitting}
  onClick={handleQuickAdminLogin}
  className="w-full bg-secondary/10 hover:bg-secondary/20 text-primary border border-secondary/30 font-bold py-3 rounded-xl text-xs transition-colors"
>
  <Sparkles className="w-4 h-4 text-secondary" />
  <span>ورود سریع به پنل مدیریت (حساب مدیر کل)</span>
</button>
)}
            </form>
          ) : (
            <form onSubmit={handleVerifyAdminOtp} className="space-y-4">
              {ENABLE_DEV_ADMIN_LOGIN && adminDevCode && (
                <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs p-3 rounded-xl text-center">
                  کد یک‌بارمصرف محیط توسعه: <strong className="font-mono text-sm">{adminDevCode}</strong>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">کد تأیید ۵ رقمی</label>
                <div className="relative">
                  <input
                    type="text"
                    value={adminOtp}
                    onChange={(e) => setAdminOtp(e.target.value)}
                    maxLength={5}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-center text-lg font-mono tracking-widest tabular-nums"
                    dir="ltr"
                    required
                  />
                  <KeyRound className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {adminAuthError && (
                <div className="bg-rose-50 text-rose-600 text-xs font-bold p-3 rounded-xl">
                  {adminAuthError}
                </div>
              )}

              <button
                type="submit"
                disabled={adminAuthSubmitting}
                className="w-full bg-secondary hover:bg-secondary-dark text-white font-bold py-3.5 rounded-xl text-sm transition-colors"
              >
                {adminAuthSubmitting ? 'در حال احراز هویت...' : 'ورود به پنل مدیریت'}
              </button>

              <button
                type="button"
                onClick={() => setAuthStep('phone')}
                className="w-full text-xs text-slate-500 hover:text-primary font-bold py-1"
              >
                تغییر شماره موبایل
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-slate-100 text-center">
            <Link to="/" className="text-xs font-bold text-slate-500 hover:text-primary">
              بازگشت به صفحه اصلی فروشگاه
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const showSection = (sec: SettingsSection) =>
    settingsSection === 'all' || settingsSection === sec;

  const adminMenuItems: Array<{
    id: AdminTab;
    label: string;
    subtitle: string;
    icon: React.FC<{ className?: string }>;
    badge?: string | number;
  }> = [
    {
      id: 'settings',
      label: 'تنظیمات کل سایت (لوگو، رنگ و محتوا)',
      subtitle: 'تغییر زنده رنگ‌ها، لوگوها، اسلایدشو، متون و سئو',
      icon: Settings,
    },
    {
      id: 'sitemap_blog',
      label: 'وبلاگ و نقشه سایت پویا (Sitemap.xml)',
      subtitle: 'تولید خودکار Sitemap.xml هنگام افزودن محصول یا مقاله جدید',
      icon: BookOpen,
      badge: sitemapData?.stats?.totalUrls || products.length + articles.length + 26,
    },
    {
      id: 'users',
      label: 'کاربران و تغییر نقش‌ها',
      subtitle: 'مدیریت اعضا و سطوح دسترسی (مدیر کل، مدیر، پشتیبان، مشتری)',
      icon: Users,
      badge: adminUsers.length,
    },
    {
      id: 'payments',
      label: 'درگاه‌های پرداخت بانکی',
      subtitle: 'تنظیمات زرین‌پال، بهپرداخت ملت و پیکربندی آتی اسنپ‌پی (غیرفعال در تسویه‌حساب)',
      icon: CreditCard,
      badge: paymentGateways.filter((g) => g.is_active).length,
    },
    {
      id: 'sms',
      label: 'تنظیمات سامانه پیامکی (SMS)',
      subtitle: 'کاوه‌نگار، SMS.ir، فراز اس‌ام‌اس، ملی‌پیامک و پترن‌های OTP',
      icon: Send,
      badge: smsLogs.length,
    },
    {
      id: 'marketplaces',
      label: 'اتصال به ترب و دیجی‌کالا',
      subtitle: 'فید رسمی محصولات ترب و وب‌سرویس فروشندگان دیجی‌کالا (DKPC)',
      icon: Store,
    },
    {
      id: 'products',
      label: 'مدیریت کاتالوگ محصولات',
      subtitle: 'ویرایش آنی قیمت، موجودی انبار و افزودن کالای جدید',
      icon: Package,
      badge: products.length,
    },
    {
      id: 'orders',
      label: 'سفارش‌ها و وضعیت ارسال',
      subtitle: 'بررسی سفارش‌های مشتریان و ثبت کد رهگیری مرسوله',
      icon: ShoppingCart,
      badge: orders.length,
    },
    {
      id: 'coupons',
      label: 'کدهای تخفیف جشنواره',
      subtitle: 'ساخت و مدیریت کدهای تخفیف درصدی و مبلغ ثابت',
      icon: Tag,
      badge: coupons.length,
    },
    {
      id: 'engagement',
      label: 'پیام‌ها و دیدگاه‌های کاربران',
      subtitle: 'بررسی نظرات محصولات و پیام‌های فرم تماس با ما',
      icon: MessageSquare,
      badge: reviews.length + contacts.length,
    },
  ];

  const activeMenuObj =
    adminMenuItems.find((item) => item.id === activeTab) || adminMenuItems[0];
  const ActiveMenuIcon = activeMenuObj.icon;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6 relative">
      <SeoHead
        title="پنل مدیریت و تنظیمات داینامیک فروشگاه"
        description="پنل مدیریت یکپارچه تنظیمات کل سایت، کاربران، درگاه‌های پرداخت بانکی، پنل پیامکی، ترب و دیجی‌کالا."
        canonicalPath="/admin"
        noindex={true}
      />

      {/* Floating Right-Edge Hover-Expandable Icon Dock (Desktop) */}
      <aside
        onMouseEnter={() => setIsDockHovered(true)}
        onMouseLeave={() => setIsDockHovered(false)}
        aria-label="داک منوی شناور مدیریت"
        className="hidden xl:flex fixed right-3 top-1/2 -translate-y-1/2 z-40 flex-col bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-xl rounded-2xl p-2 transition-all duration-150"
      >
        <div className="flex items-center gap-2.5 px-2.5 py-2 border-b border-slate-100 mb-1">
          <div className="w-8 h-8 rounded-xl bg-primary text-white flex items-center justify-center shrink-0">
            <Menu className="w-4 h-4" />
          </div>
          {isDockHovered && (
            <span className="text-xs font-black text-slate-900 whitespace-nowrap">
              دسترسی سریع پنل مدیریت
            </span>
          )}
        </div>
        <div className="space-y-1">
          {adminMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                title={item.label}
                aria-label={`بخش ${item.label}`}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                  isActive
                    ? 'bg-primary text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {isDockHovered && (
                  <span className="whitespace-nowrap flex-1 text-right">{item.label}</span>
                )}
                {isDockHovered && item.badge !== undefined && (
                  <span
                    className={`text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded-md ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </aside>

      {/* Header with Hover-Expandable Icon Menu */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs relative z-40">
        <div className="flex items-center gap-3 sm:gap-3.5">
          {/* HOVER-EXPANDABLE MENU ICON TRIGGER */}
          <div
            id="admin-hover-menu-wrapper"
            className="relative"
            onMouseEnter={() => setIsMenuOpen(true)}
            onMouseLeave={() => setIsMenuOpen(false)}
          >
            <button
              type="button"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-expanded={isMenuOpen}
              aria-label="منوی مدیریت (هاور یا کلیک کنید)"
              title="منوی بخش‌های مدیریت (هاور کنید)"
              className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center transition-all cursor-pointer shadow-md shrink-0 relative ${
                isMenuOpen
                  ? 'bg-gradient-to-br from-secondary to-teal-600 text-white ring-4 ring-secondary/20'
                  : 'bg-gradient-to-br from-primary to-primary-light hover:from-primary-light hover:to-primary text-white'
              }`}
            >
              <div className="flex flex-col items-end justify-center gap-1.25 w-5">
                <span
                  className={`h-0.5 bg-white rounded-full transition-all duration-200 ${
                    isMenuOpen ? 'w-5 -rotate-45 translate-y-1.5' : 'w-5'
                  }`}
                />
                <span
                  className={`h-0.5 bg-secondary-light rounded-full transition-all duration-200 ${
                    isMenuOpen ? 'w-0 opacity-0' : 'w-3.5'
                  }`}
                />
                <span
                  className={`h-0.5 bg-white rounded-full transition-all duration-200 ${
                    isMenuOpen ? 'w-5 rotate-45 -translate-y-1.5' : 'w-4.5'
                  }`}
                />
              </div>
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-secondary-light ring-2 ring-white" />
            </button>

            {/* HOVER-EXPANDED FLYOUT MENU */}
            <div
              className={`absolute right-0 top-full pt-2.5 w-[calc(100vw-2.5rem)] max-w-sm sm:w-96 z-50 transition-all duration-150 origin-top-right ${
                isMenuOpen
                  ? 'opacity-100 scale-100 pointer-events-auto'
                  : 'opacity-0 scale-95 pointer-events-none'
              }`}
            >
              <div className="bg-white/98 backdrop-blur-xl rounded-3xl border border-slate-200/90 shadow-2xl overflow-hidden max-h-[78vh] flex flex-col">
                <div className="bg-gradient-to-l from-primary to-slate-900 text-white px-4 py-3.5 flex items-center justify-between shrink-0">
                  <div>
                    <span className="text-xs font-black block">فرماندهی پنل مدیریت</span>
                    <span className="text-[10px] text-secondary-light block mt-0.5">
                      ۱۰ ماژول تخصصی یکپارچه
                    </span>
                  </div>
                  <span className="text-[10px] font-bold bg-white/15 px-2.5 py-1 rounded-full border border-white/10">
                    دسترسی سریع
                  </span>
                </div>
                <div className="p-2.5 space-y-1 overflow-y-auto">
                  {adminMenuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(item.id);
                          setIsMenuOpen(false);
                        }}
                        className={`w-full flex items-start gap-2.5 sm:gap-3 p-2.5 rounded-2xl text-right transition-all ${
                          isActive
                            ? 'bg-gradient-to-l from-primary to-primary-light text-white shadow-sm'
                            : 'hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <div
                          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                            isActive
                              ? 'bg-white/15 text-secondary-light'
                              : 'bg-secondary/10 text-secondary'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-black truncate">{item.label}</span>
                            {item.badge !== undefined && (
                              <span
                                className={`text-[10px] font-mono font-bold tabular-nums px-2 py-0.5 rounded-lg shrink-0 ${
                                  isActive
                                    ? 'bg-white/20 text-white'
                                    : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <p
                            className={`text-[11px] mt-0.5 line-clamp-1 ${
                              isActive ? 'text-white/80' : 'text-slate-500'
                            }`}
                          >
                            {item.subtitle}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="min-w-0">
            <h1 className="text-sm sm:text-xl font-black text-slate-900 truncate">
              پنل مدیریت یکپارچه {storeName}
            </h1>
            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 truncate">
              بخش فعال:{' '}
              <strong className="text-primary">{activeMenuObj.label}</strong>
            </p>
          </div>
        </div>

        {/* Active Section Indicator & Quick Switcher */}
        <div className="hidden md:flex items-center gap-2 bg-slate-50 border border-slate-200/80 px-4 py-2.5 rounded-2xl shrink-0">
          <ActiveMenuIcon className="w-4 h-4 text-secondary shrink-0" />
          <div className="text-xs">
            <span className="text-slate-400 ml-1.5">ماژول فعلی:</span>
            <span className="font-black text-slate-800">{activeMenuObj.label}</span>
          </div>
        </div>
      </div>

      {/* Horizontal Scrollable Mobile/Tablet Admin Tabs */}
      <div className="xl:hidden flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {adminMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={`mob-tab-${item.id}`}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap shrink-0 transition-all border ${
                isActive
                  ? 'bg-primary text-white border-primary shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200/80 hover:border-secondary'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-secondary-light' : 'text-secondary'}`} />
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span
                  className={`text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded-md ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {saveSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-5 py-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{saveSuccess}</span>
        </div>
      )}

      {/* KPI Summary Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <div className="bg-white rounded-2xl border border-slate-200 p-3.5">
            <div className="text-[11px] text-slate-400 mb-1 flex items-center justify-between">
              <span>کل سفارش‌ها</span>
              <ShoppingCart className="w-3.5 h-3.5 text-secondary" />
            </div>
            <div className="text-lg font-black text-slate-800 tabular-nums">{stats.totalOrders}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-3.5">
            <div className="text-[11px] text-slate-400 mb-1 flex items-center justify-between">
              <span>درآمد کل (تومان)</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            </div>
            <div className="text-sm font-black text-primary tabular-nums">
              {formatPrice(stats.totalRevenue)}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-3.5">
            <div className="text-[11px] text-slate-400 mb-1 flex items-center justify-between">
              <span>در انتظار پردازش</span>
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
            </div>
            <div className="text-lg font-black text-amber-600 tabular-nums">{stats.pendingOrders}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-3.5">
            <div className="text-[11px] text-slate-400 mb-1 flex items-center justify-between">
              <span>کل محصولات</span>
              <Package className="w-3.5 h-3.5 text-primary" />
            </div>
            <div className="text-lg font-black text-slate-800 tabular-nums">{stats.totalProducts}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-3.5">
            <div className="text-[11px] text-slate-400 mb-1 flex items-center justify-between">
              <span>کالاهای ناموجود</span>
              <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
            </div>
            <div className="text-lg font-black text-rose-600 tabular-nums">{stats.outOfStock}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-3.5">
            <div className="text-[11px] text-slate-400 mb-1 flex items-center justify-between">
              <span>کاربران عضو</span>
              <Users className="w-3.5 h-3.5 text-secondary" />
            </div>
            <div className="text-lg font-black text-slate-800 tabular-nums">{stats.totalUsers}</div>
          </div>
        </div>
      )}

      {/* TAB 1: UNIFIED DYNAMIC SITE SETTINGS */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="space-y-6">
          {/* Sub-navigation & Quick Save Bar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sticky top-16 sm:top-20 z-10 shadow-sm">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
              {[
                { id: 'all', label: 'نمایش همه تنظیمات', icon: Layers },
                { id: 'identity', label: 'لوگوها و هویت بصری', icon: ImageIcon },
                { id: 'colors', label: 'رنگ‌بندی و تم سایت', icon: Palette },
                { id: 'banners', label: 'اسلایدشو و بنرها', icon: Megaphone },
                { id: 'content', label: 'متون صفحات و فوتر', icon: FileText },
                { id: 'contact_seo', label: 'اطلاعات تماس و سئو', icon: Globe },
              ].map((sec) => {
                const Icon = sec.icon;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setSettingsSection(sec.id as SettingsSection)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                      settingsSection === sec.id
                        ? 'bg-secondary text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{sec.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="w-full sm:w-auto justify-center px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-dark text-white font-black text-xs shadow-md flex items-center gap-2 transition-colors shrink-0"
            >
              <Save className="w-4 h-4 shrink-0" />
              <span>{savingSettings ? 'در حال ذخیره...' : 'ذخیره سراسری تنظیمات سایت'}</span>
            </button>
          </div>

          {/* SECTION 1: LOGOS, BRAND IDENTITY & ANNOUNCEMENT BAR */}
          {showSection('identity') && (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-secondary" />
                  <h2 className="font-black text-base text-slate-800">
                    ۱. هویت بصری، لوگوهای هدر و فوتر، آیکون تب (Favicon) و نوار اعلان
                  </h2>
                </div>
                <span className="text-[11px] bg-secondary/10 text-secondary px-2.5 py-1 rounded-full font-bold">
                  اعمال زنده در هدر و فوتر
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    نام کامل فروشگاه (در هدر، فوتر و عنوان صفحات)
                  </label>
                  <input
                    type="text"
                    value={storeName}
                    onChange={(e) => {
                      setStoreName(e.target.value);
                      branding.previewBranding({ storeName: e.target.value });
                    }}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-bold focus:border-secondary outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    نام کوتاه برند
                  </label>
                  <input
                    type="text"
                    value={brandName}
                    onChange={(e) => {
                      setBrandName(e.target.value);
                      branding.previewBranding({ brandName: e.target.value });
                    }}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-bold focus:border-secondary outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    شعار زیر لوگو در هدر (Tagline)
                  </label>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => {
                      setTagline(e.target.value);
                      branding.previewBranding({ tagline: e.target.value });
                    }}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs focus:border-secondary outline-none"
                  />
                </div>
              </div>

              {/* Logos Grid: Header Logo, Footer Logo, Favicon */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 pt-2">
                {/* Header Logo */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <label className="block text-xs font-black text-slate-800">
                    لوگوی اصلی هدر (Header Logo)
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl border border-slate-200 bg-white flex items-center justify-center overflow-hidden shrink-0 shadow-xs">
                      {logoUrl ? (
                        <img src={logoUrl} alt="Header Logo" className="w-full h-full object-contain p-1" />
                      ) : (
                        <span className="font-black text-lg text-primary">
                          {brandName.charAt(0) || 'ن'}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <input
                        type="text"
                        value={logoUrl}
                        onChange={(e) => {
                          setLogoUrl(e.target.value);
                          branding.previewBranding({ logoUrl: e.target.value });
                        }}
                        placeholder="آدرس تصویر یا انتخاب از پایین..."
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
                        dir="ltr"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="cursor-pointer bg-primary text-white hover:bg-primary-light text-[11px] font-bold px-3 py-1.5 rounded-lg">
                          آپلود فایل لوگو
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageFileUpload(e.target.files?.[0] ?? null, (dataUrl) => {
                                setLogoUrl(dataUrl);
                                branding.previewBranding({ logoUrl: dataUrl });
                              })
                            }
                          />
                        </label>
                        {logoUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              setLogoUrl('');
                              branding.previewBranding({ logoUrl: '' });
                            }}
                            className="text-[11px] text-rose-600 font-bold"
                          >
                            حذف لوگو
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  {/* Ready-made Logo Presets */}
                  <div className="pt-2 border-t border-slate-200/70">
                    <span className="block text-[10px] font-bold text-slate-500 mb-1.5">
                      یا انتخاب سریع از نمادهای آماده:
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {LOGO_PRESETS_SPA.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setLogoUrl(preset.url);
                            branding.previewBranding({ logoUrl: preset.url });
                          }}
                          className={`text-[10px] font-bold px-2 py-1.5 rounded-lg border text-right truncate ${
                            logoUrl === preset.url
                              ? 'border-secondary bg-secondary/10 text-primary'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer Logo */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <label className="block text-xs font-black text-slate-800">
                    لوگوی فوتر (Footer Logo)
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl border border-slate-200 bg-primary flex items-center justify-center overflow-hidden shrink-0 shadow-xs">
                      {footerLogoUrl || logoUrl ? (
                        <img
                          src={footerLogoUrl || logoUrl}
                          alt="Footer Logo"
                          className="w-full h-full object-contain p-1.5 bg-white"
                        />
                      ) : (
                        <span className="font-black text-lg text-white">
                          {brandName.charAt(0) || 'ن'}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <input
                        type="text"
                        value={footerLogoUrl}
                        onChange={(e) => {
                          setFooterLogoUrl(e.target.value);
                          branding.previewBranding({ footerLogoUrl: e.target.value });
                        }}
                        placeholder="خالی = استفاده از لوگوی هدر"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
                        dir="ltr"
                      />
                      <div className="flex items-center gap-2">
                        <label className="cursor-pointer bg-slate-200 hover:bg-slate-300 text-slate-800 text-[11px] font-bold px-3 py-1.5 rounded-lg">
                          آپلود لوگوی فوتر
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageFileUpload(e.target.files?.[0] ?? null, (dataUrl) => {
                                setFooterLogoUrl(dataUrl);
                                branding.previewBranding({ footerLogoUrl: dataUrl });
                              })
                            }
                          />
                        </label>
                        {footerLogoUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              setFooterLogoUrl('');
                              branding.previewBranding({ footerLogoUrl: '' });
                            }}
                            className="text-[11px] text-rose-600 font-bold"
                          >
                            پاک کردن
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    در صورتی که لوگوی جداگانه‌ای برای فوتر آپلود نکنید، لوگوی اصلی هدر به صورت خودکار در فوتر هم نمایش داده می‌شود.
                  </p>
                </div>

                {/* Browser Favicon */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <label className="block text-xs font-black text-slate-800">
                    آیکون تب مرورگر (Favicon)
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl border border-slate-200 bg-white flex items-center justify-center overflow-hidden shrink-0 shadow-xs">
                      <img
                        src={faviconUrl || '/icon.svg'}
                        alt="Favicon"
                        className="w-9 h-9 object-contain"
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <input
                        type="text"
                        value={faviconUrl}
                        onChange={(e) => {
                          setFaviconUrl(e.target.value);
                          branding.previewBranding({ faviconUrl: e.target.value });
                        }}
                        placeholder="/icon.svg"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
                        dir="ltr"
                      />
                      <div className="flex items-center gap-2">
                        <label className="cursor-pointer bg-slate-200 hover:bg-slate-300 text-slate-800 text-[11px] font-bold px-3 py-1.5 rounded-lg">
                          آپلود آیکون تب
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageFileUpload(e.target.files?.[0] ?? null, (dataUrl) => {
                                setFaviconUrl(dataUrl);
                                branding.previewBranding({ faviconUrl: dataUrl });
                              })
                            }
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setFaviconUrl('/icon.svg');
                            branding.previewBranding({ faviconUrl: '/icon.svg' });
                          }}
                          className="text-[11px] text-slate-500 hover:text-primary font-bold"
                        >
                          پیش‌فرض
                        </button>
                      </div>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    آیکون کوچک کنار عنوان سایت در تب مرورگر کاربران را به صورت زنده تغییر می‌دهد.
                  </p>
                </div>
              </div>

              {/* Top Announcement Bar Settings */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-9">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    متن نوار اعلان بالای سایت (Top Announcement Bar)
                  </label>
                  <input
                    type="text"
                    value={announcementText}
                    onChange={(e) => {
                      setAnnouncementText(e.target.value);
                      branding.previewBranding({ announcementText: e.target.value });
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs"
                  />
                </div>
                <div className="md:col-span-3 flex items-center justify-end">
                  <label className="flex items-center gap-2.5 cursor-pointer bg-white px-4 py-2.5 rounded-xl border border-slate-200">
                    <input
                      type="checkbox"
                      checked={announcementEnabled}
                      onChange={(e) => {
                        setAnnouncementEnabled(e.target.checked);
                        branding.previewBranding({ announcementEnabled: e.target.checked });
                      }}
                      className="w-4 h-4 accent-secondary rounded"
                    />
                    <span className="text-xs font-bold text-slate-700">نمایش نوار اعلان</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: COLORS & THEME PALETTE */}
          {showSection('colors') && (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Palette className="w-5 h-5 text-secondary" />
                  <h2 className="font-black text-base text-slate-800">
                    ۲. پالت رنگ و تم کل سایت (هدر، فوتر، دکمه‌ها و نشان‌ها)
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectColorPreset(COLOR_PRESETS_SPA[0])}
                  className="text-xs font-bold text-slate-500 hover:text-primary flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>بازنشانی رنگ پیش‌فرض</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                {COLOR_PRESETS_SPA.map((preset) => {
                  const isSelected =
                    primaryColor.toLowerCase() === preset.primary.toLowerCase() &&
                    secondaryColor.toLowerCase() === preset.secondary.toLowerCase();
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectColorPreset(preset)}
                      className={`p-3 rounded-2xl border text-right transition-all flex flex-col gap-2 ${
                        isSelected
                          ? 'border-secondary ring-2 ring-secondary/20 bg-secondary/5'
                          : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-5 h-5 rounded-full border border-white shadow-xs"
                          style={{ backgroundColor: preset.primary }}
                        />
                        <span
                          className="w-5 h-5 rounded-full border border-white shadow-xs"
                          style={{ backgroundColor: preset.secondary }}
                        />
                        <span
                          className="w-5 h-5 rounded-full border border-white shadow-xs"
                          style={{ backgroundColor: preset.accent }}
                        />
                      </div>
                      <span className="text-[11px] font-bold text-slate-800">{preset.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    رنگ اصلی برند (Primary - هدر، فوتر، دکمه‌ها)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => {
                        setPrimaryColor(e.target.value);
                        branding.previewBranding({ primaryColor: e.target.value });
                      }}
                      className="w-10 h-10 rounded-xl border border-slate-200 cursor-pointer shrink-0"
                    />
                    <input
                      type="text"
                      value={primaryColor}
                      onChange={(e) => {
                        setPrimaryColor(e.target.value);
                        branding.previewBranding({ primaryColor: e.target.value });
                      }}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono"
                      dir="ltr"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    رنگ مکمل (Secondary - لینک‌ها، آیکون‌ها، نشان‌ها)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={secondaryColor}
                      onChange={(e) => {
                        setSecondaryColor(e.target.value);
                        branding.previewBranding({ secondaryColor: e.target.value });
                      }}
                      className="w-10 h-10 rounded-xl border border-slate-200 cursor-pointer shrink-0"
                    />
                    <input
                      type="text"
                      value={secondaryColor}
                      onChange={(e) => {
                        setSecondaryColor(e.target.value);
                        branding.previewBranding({ secondaryColor: e.target.value });
                      }}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono"
                      dir="ltr"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    رنگ تاکید و خرید (Accent - سبد خرید و فراخوان‌ها)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={accentColor}
                      onChange={(e) => {
                        setAccentColor(e.target.value);
                        branding.previewBranding({ accentColor: e.target.value });
                      }}
                      className="w-10 h-10 rounded-xl border border-slate-200 cursor-pointer shrink-0"
                    />
                    <input
                      type="text"
                      value={accentColor}
                      onChange={(e) => {
                        setAccentColor(e.target.value);
                        branding.previewBranding({ accentColor: e.target.value });
                      }}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono"
                      dir="ltr"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 3: HERO SLIDESHOW, SIDE PROMO BANNERS & HERO STATS */}
          {showSection('banners') && (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="font-black text-base text-slate-800 flex items-center gap-2">
                    <Megaphone className="w-5 h-5 text-secondary" />
                    <span>۳. مدیریت اسلایدشو، بنرهای کناری و آمارهای اعتماد صفحه اصلی</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    تصاویر، عناوین، لینک‌ها و آمارهای بخش بالای صفحه اول را به صورت داینامیک تغییر دهید
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSlides(DEFAULT_HERO_SLIDES_SPA);
                      setPromoBanners(DEFAULT_PROMO_BANNERS_SPA);
                      setHeroStats(DEFAULT_HERO_STATS_SPA);
                      branding.previewBranding({
                        heroSlides: DEFAULT_HERO_SLIDES_SPA,
                        promoBanners: DEFAULT_PROMO_BANNERS_SPA,
                        heroStats: DEFAULT_HERO_STATS_SPA,
                      });
                    }}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>بازنشانی پیش‌فرض</span>
                  </button>
                  <button
                    type="button"
                    onClick={addNewSlide}
                    className="px-3.5 py-2 rounded-xl bg-secondary text-white hover:bg-secondary-dark text-xs font-bold flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>افزودن اسلاید جدید</span>
                  </button>
                </div>
              </div>

              {/* Main Slideshow */}
              <div className="space-y-4">
                {slides.map((slide, idx) => (
                  <div
                    key={slide.id || idx}
                    className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-primary bg-primary/10 px-3 py-1 rounded-full">
                        اسلاید اصلی شماره {idx + 1}
                      </span>
                      {slides.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeSlide(idx)}
                          className="text-xs text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>حذف اسلاید</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">روتیتر</label>
                          <input
                            type="text"
                            value={slide.eyebrow}
                            onChange={(e) => updateSlideField(idx, { eyebrow: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">عنوان اصلی</label>
                          <input
                            type="text"
                            value={slide.title}
                            onChange={(e) => updateSlideField(idx, { title: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">توضیحات</label>
                          <textarea
                            rows={2}
                            value={slide.description}
                            onChange={(e) => updateSlideField(idx, { description: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            متن دکمه اصلی
                          </label>
                          <input
                            type="text"
                            value={slide.primary?.label || ''}
                            onChange={(e) =>
                              updateSlideField(idx, {
                                primary: { ...slide.primary, label: e.target.value },
                              })
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            لینک دکمه اصلی
                          </label>
                          <input
                            type="text"
                            value={slide.primary?.href || ''}
                            onChange={(e) =>
                              updateSlideField(idx, {
                                primary: { ...slide.primary, href: e.target.value },
                              })
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono"
                            dir="ltr"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            رنگ پس‌زمینه اسلاید (گرادیانت یا رنگ ثابت)
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <select
                              value={
                                [
                                  'from-primary via-primary-light to-slate-900',
                                  'from-secondary-dark via-secondary to-secondary-light',
                                  'from-accent-dark via-accent to-accent-light',
                                  'from-slate-900 via-slate-800 to-slate-950',
                                  'from-indigo-900 via-purple-900 to-slate-900',
                                  'from-emerald-900 via-teal-900 to-slate-900',
                                  'bg-white text-slate-900',
                                  'bg-slate-100 text-slate-900',
                                  'bg-amber-50 text-slate-900',
                                ].includes(slide.background)
                                  ? slide.background
                                  : 'custom'
                              }
                              onChange={(e) => {
                                if (e.target.value !== 'custom') {
                                  updateSlideField(idx, { background: e.target.value });
                                }
                              }}
                              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold"
                            >
                              <option value="from-primary via-primary-light to-slate-900">سرمه‌ای کلاسیک (پیش‌فرض)</option>
                              <option value="from-secondary-dark via-secondary to-secondary-light">فیروزه‌ای مدرن</option>
                              <option value="from-accent-dark via-accent to-accent-light">کهربایی / نارنجی</option>
                              <option value="from-slate-900 via-slate-800 to-slate-950">ذغالی تیره لوکس</option>
                              <option value="from-indigo-900 via-purple-900 to-slate-900">بنفش کهکشانی</option>
                              <option value="from-emerald-900 via-teal-900 to-slate-900">زمردی عمیق</option>
                              <option value="bg-white text-slate-900">سفید روشن (با قابلیت تشخیص خودکار متن تیره)</option>
                              <option value="bg-slate-100 text-slate-900">خاکستری روشن</option>
                              <option value="bg-amber-50 text-slate-900">کرم / بژ ملایم</option>
                              <option value="custom">سفارشی (کلاس Tailwind)</option>
                            </select>
                            <input
                              type="text"
                              value={slide.background || ''}
                              onChange={(e) => updateSlideField(idx, { background: e.target.value })}
                              placeholder="مثلاً: from-primary via-primary-light to-slate-900 یا bg-white"
                              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono"
                              dir="ltr"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="md:col-span-4 flex flex-col justify-between bg-white p-3.5 rounded-2xl border border-slate-200">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-2">
                            تصویر اسلاید
                          </label>
                          <div className="h-24 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden mb-2">
                            {slide.image && (
                              <img
                                src={slide.image}
                                alt={slide.title}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <input
                            type="text"
                            value={slide.image || ''}
                            onChange={(e) => updateSlideField(idx, { image: e.target.value })}
                            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] mb-2"
                            dir="ltr"
                          />
                        </div>
                        <label className="cursor-pointer bg-primary/10 hover:bg-primary/20 text-primary text-[11px] font-bold px-3 py-1.5 rounded-lg text-center">
                          آپلود عکس اسلاید
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageFileUpload(e.target.files?.[0] ?? null, (dataUrl) =>
                                updateSlideField(idx, { image: dataUrl })
                              )
                            }
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* 2 Side Promo Banners */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <h3 className="text-sm font-black text-slate-800">
                  بنرهای تبلیغاتی کناری اسلایدشو (۲ کارت سمت چپ در صفحه اصلی)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {promoBanners.slice(0, 2).map((banner, idx) => (
                    <div
                      key={banner.id || idx}
                      className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-3"
                    >
                      <span className="text-xs font-black text-secondary">
                        بنر کناری شماره {idx + 1}
                      </span>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">روتیتر</label>
                          <input
                            type="text"
                            value={banner.eyebrow}
                            onChange={(e) => updatePromoBannerField(idx, { eyebrow: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">عنوان</label>
                          <input
                            type="text"
                            value={banner.title}
                            onChange={(e) => updatePromoBannerField(idx, { title: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold"
                          />
                        </div>
                        <div className="col-span-2">
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">توضیح کوتاه</label>
                          <input
                            type="text"
                            value={banner.subtitle}
                            onChange={(e) => updatePromoBannerField(idx, { subtitle: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">متن لینک</label>
                          <input
                            type="text"
                            value={banner.ctaLabel}
                            onChange={(e) => updatePromoBannerField(idx, { ctaLabel: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">آدرس لینک</label>
                          <input
                            type="text"
                            value={banner.href}
                            onChange={(e) => updatePromoBannerField(idx, { href: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono"
                            dir="ltr"
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={banner.image}
                          onChange={(e) => updatePromoBannerField(idx, { image: e.target.value })}
                          placeholder="آدرس تصویر بنر..."
                          className="flex-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px]"
                          dir="ltr"
                        />
                        <label className="cursor-pointer bg-primary/10 hover:bg-primary/20 text-primary text-[11px] font-bold px-3 py-1.5 rounded-lg shrink-0">
                          آپلود عکس
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageFileUpload(e.target.files?.[0] ?? null, (dataUrl) =>
                                updatePromoBannerField(idx, { image: dataUrl })
                              )
                            }
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3 Hero Trust Stats */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <h3 className="text-sm font-black text-slate-800">
                  آمارهای اعتماد زیر اسلایدشو (۳ شاخص آماری)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {heroStats.slice(0, 3).map((st, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-2 gap-2"
                    >
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">مقدار / عدد</label>
                        <input
                          type="text"
                          value={st.value}
                          onChange={(e) => updateHeroStatField(idx, { value: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-black"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">عنوان آمار</label>
                        <input
                          type="text"
                          value={st.label}
                          onChange={(e) => updateHeroStatField(idx, { label: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 4: DYNAMIC PAGE TEXTS, WHY US, TRUST BADGES & FOOTER */}
          {showSection('content') && (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h2 className="font-black text-base text-slate-800 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-secondary" />
                  <span>۴. مدیریت متون صفحات، بخش «چرا ما»، نوار ضمانت‌ها و فوتر</span>
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setTrustItems(DEFAULT_TRUST_ITEMS_SPA);
                    branding.previewBranding({ trustItems: DEFAULT_TRUST_ITEMS_SPA });
                  }}
                  className="text-xs font-bold text-slate-500 hover:text-primary"
                >
                  بازنشانی نوار ضمانت‌ها
                </button>
              </div>

              {/* 4 Trust Badges above Footer */}
              <div>
                <h3 className="text-xs font-black text-slate-700 mb-2.5">
                  ۴ آیتم نوار ضمانت و خدمات (بالای فوتر در تمام صفحات)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {trustItems.slice(0, 4).map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
                    >
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">
                          عنوان آیتم {idx + 1}
                        </label>
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => updateTrustItemField(idx, { title: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">زیرعنوان</label>
                        <input
                          type="text"
                          value={item.subtitle}
                          onChange={(e) => updateTrustItemField(idx, { subtitle: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Why Choose Us Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    روتیتر بخش «چرا ما» در صفحه اصلی
                  </label>
                  <input
                    type="text"
                    value={whyUsSubtitle}
                    onChange={(e) => {
                      setWhyUsSubtitle(e.target.value);
                      branding.previewBranding({ whyUsSubtitle: e.target.value });
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    عنوان اصلی بخش «چرا ما»
                  </label>
                  <input
                    type="text"
                    value={whyUsTitle}
                    onChange={(e) => {
                      setWhyUsTitle(e.target.value);
                      branding.previewBranding({ whyUsTitle: e.target.value });
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    متن توضیحات بخش «چرا ما»
                  </label>
                  <textarea
                    rows={2}
                    value={whyUsDescription}
                    onChange={(e) => {
                      setWhyUsDescription(e.target.value);
                      branding.previewBranding({ whyUsDescription: e.target.value });
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs"
                  />
                </div>
              </div>

              {/* Footer & About Story & SEO Editorial */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    متن معرفی فروشگاه در فوتر
                  </label>
                  <textarea
                    rows={2}
                    value={footerDescription}
                    onChange={(e) => {
                      setFooterDescription(e.target.value);
                      branding.previewBranding({ footerDescription: e.target.value });
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    داستان معرفی فروشگاه در صفحه «درباره ما»
                  </label>
                  <textarea
                    rows={2}
                    value={aboutStory}
                    onChange={(e) => {
                      setAboutStory(e.target.value);
                      branding.previewBranding({ aboutStory: e.target.value });
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    عنوان مقاله سئوی پایین صفحه اصلی
                  </label>
                  <input
                    type="text"
                    value={seoEditorialTitle}
                    onChange={(e) => {
                      setSeoEditorialTitle(e.target.value);
                      branding.previewBranding({ seoEditorialTitle: e.target.value });
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    متن کپی‌رایت پایین فوتر
                  </label>
                  <input
                    type="text"
                    value={copyrightText}
                    onChange={(e) => {
                      setCopyrightText(e.target.value);
                      branding.previewBranding({ copyrightText: e.target.value });
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    متن کامل مقاله سئوی پایین صفحه اصلی
                  </label>
                  <textarea
                    rows={3}
                    value={seoEditorialText}
                    onChange={(e) => {
                      setSeoEditorialText(e.target.value);
                      branding.previewBranding({ seoEditorialText: e.target.value });
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {/* SECTION 5: SEO & STORE CONTACT SETTINGS */}
          {showSection('contact_seo') && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h2 className="font-black text-base text-slate-800 flex items-center gap-2">
                    <Globe className="w-5 h-5 text-secondary" />
                    <span>۵. تنظیمات سئو (SEO) و متاتگ‌های اصلی گوگل</span>
                  </h2>
                  <div className="flex items-center gap-2 text-xs">
                    <a
                      href="/sitemap.xml"
                      target="_blank"
                      rel="noreferrer"
                      className="text-secondary font-bold flex items-center gap-1 hover:underline"
                    >
                      <span>Sitemap.xml</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <span>·</span>
                    <a
                      href="/robots.txt"
                      target="_blank"
                      rel="noreferrer"
                      className="text-secondary font-bold flex items-center gap-1 hover:underline"
                    >
                      <span>Robots.txt</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    عنوان سئو صفحه اصلی (Meta Title)
                  </label>
                  <input
                    type="text"
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    توضیحات متا سئو (Meta Description - پیشنهاد زیر ۱۶۰ کاراکتر)
                  </label>
                  <textarea
                    rows={3}
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    کلمات کلیدی هدف (با کاما جدا کنید)
                  </label>
                  <input
                    type="text"
                    value={seoKeywords}
                    onChange={(e) => setSeoKeywords(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs"
                  />
                </div>

                {/* Live Google SERP Preview */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-400 block">
                    پیش‌نمایش نتیجه در جستجوی گوگل (Google SERP Preview):
                  </span>
                  <div className="text-xs text-emerald-700 font-mono" dir="ltr">
                    https://nodehi.ir › {storeName.replace(/\s+/g, '-')}
                  </div>
                  <div className="text-base font-bold text-blue-700 line-clamp-1">{seoTitle}</div>
                  <div className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {seoDescription}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
                <h2 className="font-black text-base text-slate-800 pb-3 border-b border-slate-100">
                  اطلاعات تماس، آدرس و ارسال رایگان
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      تلفن ثابت پشتیبانی
                    </label>
                    <input
                      type="text"
                      value={supportPhone}
                      onChange={(e) => {
                        setSupportPhone(e.target.value);
                        branding.previewBranding({ supportPhone: e.target.value });
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs tabular-nums"
                      dir="ltr"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      موبایل پشتیبانی و فروش
                    </label>
                    <input
                      type="text"
                      value={mobilePhone}
                      onChange={(e) => {
                        setMobilePhone(e.target.value);
                        branding.previewBranding({ mobilePhone: e.target.value });
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs tabular-nums"
                      dir="ltr"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">ایمیل رسمی</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      branding.previewBranding({ email: e.target.value });
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    آدرس فروشگاه مرکزی
                  </label>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      branding.previewBranding({ address: e.target.value });
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">ساعات کاری</label>
                  <input
                    type="text"
                    value={workingHours}
                    onChange={(e) => {
                      setWorkingHours(e.target.value);
                      branding.previewBranding({ workingHours: e.target.value });
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    حداقل خرید برای ارسال رایگان (تومان)
                  </label>
                  <input
                    type="number"
                    value={freeShippingThreshold}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setFreeShippingThreshold(val);
                      branding.previewBranding({ freeShippingThreshold: val });
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs tabular-nums"
                    dir="ltr"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingSettings}
              className="px-8 py-4 rounded-2xl bg-accent hover:bg-accent-dark text-white font-black text-sm shadow-lg flex items-center gap-2 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{savingSettings ? 'در حال ذخیره...' : 'ذخیره سراسری تمام تنظیمات سایت'}</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: DYNAMIC PRODUCTS CRUD */}
      {activeTab === 'products' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-black text-lg text-slate-800">مدیریت کاتالوگ محصولات</h2>
              <p className="text-xs text-slate-500">
                ویرایش آنی قیمت، موجودی انبار، وضعیت نمایش و افزودن کالای جدید
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowNewProduct(!showNewProduct)}
              className="bg-primary hover:bg-primary-light text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>افزودن محصول جدید</span>
            </button>
          </div>

          {showNewProduct && (
            <form
              onSubmit={handleCreateProduct}
              className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4"
            >
              <h3 className="font-black text-sm text-primary">مشخصات محصول جدید</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">نام محصول *</label>
                  <input
                    type="text"
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    placeholder="مثلاً یخچال ساید بای ساید بوش"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">نامک (Slug)</label>
                  <input
                    type="text"
                    value={newProdSlug}
                    onChange={(e) => setNewProdSlug(e.target.value)}
                    placeholder="bosch-side-by-side"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    قیمت فروش (تومان) *
                  </label>
                  <input
                    type="number"
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs tabular-nums"
                    dir="ltr"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    قیمت قبل از تخفیف
                  </label>
                  <input
                    type="number"
                    value={newProdComparePrice}
                    onChange={(e) => setNewProdComparePrice(Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs tabular-nums"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">دسته‌بندی</label>
                  <select
                    value={newProdCatId}
                    onChange={(e) => setNewProdCatId(Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name_fa}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">برند</label>
                  <select
                    value={newProdBrandId}
                    onChange={(e) => setNewProdBrandId(Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name_fa}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">موجودی انبار</label>
                  <input
                    type="number"
                    value={newProdStock}
                    onChange={(e) => setNewProdStock(Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">تصویر محصول</label>
                  <div className="flex items-center gap-2">
  {newProdThumb && (
    <img src={newProdThumb} alt="تصویر محصول" className="w-12 h-12 object-contain rounded-lg border border-slate-200 bg-slate-50" />
  )}
  <label className="cursor-pointer bg-primary text-white hover:bg-primary-light text-xs font-bold px-3 py-2 rounded-xl">
    انتخاب فایل تصویر
    <input
      type="file"
      accept="image/*"
      className="hidden"
      onChange={(e) =>
        handleImageFileUpload(e.target.files?.[0] ?? null, (dataUrl) => {
          setNewProdThumb(dataUrl);
        })
      }
    />
  </label>
  {newProdThumb && newProdThumb.startsWith('data:') && (
    <button type="button" onClick={() => setNewProdThumb('/images/products/refrigerator.svg')} className="text-[11px] text-slate-500 underline">
      حذف تصویر
    </button>
  )}
</div>
<label className="block text-[11px] font-bold text-slate-500 mt-2 mb-1">یا انتخاب آیکن پیش‌فرض</label>
<select
  value={newProdThumb}
                    onChange={(e) => setNewProdThumb(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs"
                  >
                    <option value="/images/products/refrigerator.svg">یخچال و فریزر</option>
                    <option value="/images/products/washer.svg">ماشین لباسشویی</option>
                    <option value="/images/products/dishwasher.svg">ماشین ظرفشویی</option>
                    <option value="/images/products/tv.svg">تلویزیون هوشمند</option>
                    <option value="/images/products/air-conditioner.svg">کولر گازی</option>
                    <option value="/images/products/vacuum.svg">جاروبرقی</option>
                    <option value="/images/products/oven.svg">اجاق گاز و فر</option>
                    <option value="/images/products/small-appliance.svg">لوازم کوچک</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">توضیح کوتاه</label>
                  <input
                    type="text"
                    value={newProdShortDesc}
                    onChange={(e) => setNewProdShortDesc(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewProduct(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-secondary text-white text-xs font-bold"
                >
                  ثبت در دیتابیس
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400">
                  <th className="pb-3 pr-2">محصول</th>
                  <th className="pb-3">دسته / برند</th>
                  <th className="pb-3">قیمت فروش (تومان)</th>
                  <th className="pb-3">موجودی</th>
                  <th className="pb-3">وضعیت</th>
                  <th className="pb-3">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((prod) => (
                  <tr key={prod.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 pr-2">
                      <div className="flex items-center gap-3">
                        <img
                          src={prod.thumbnail || '/images/products/refrigerator.svg'}
                          alt={prod.name}
                          className="w-10 h-10 rounded-lg bg-slate-100 p-1 object-contain"
                        />
                        <div>
                          <div className="font-bold text-slate-800">{prod.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{prod.sku}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 text-slate-600">
                      {prod.category?.name_fa || '-'} · {prod.brand?.name_fa || '-'}
                    </td>
                    <td className="py-3.5">
                      <input
                        type="number"
                        defaultValue={prod.price}
                        onBlur={(e) => {
                          const val = Number(e.target.value);
                          if (val !== prod.price) {
                            handleUpdateProductInline(prod, { price: val });
                          }
                        }}
                        className="w-32 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-bold text-primary tabular-nums"
                        dir="ltr"
                      />
                    </td>
                    <td className="py-3.5">
                      <input
                        type="number"
                        defaultValue={prod.stock}
                        onBlur={(e) => {
                          const val = Number(e.target.value);
                          if (val !== prod.stock) {
                            handleUpdateProductInline(prod, { stock: val });
                          }
                        }}
                        className="w-20 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-bold tabular-nums"
                        dir="ltr"
                      />
                    </td>
                    <td className="py-3.5">
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateProductInline(prod, { is_active: !prod.is_active })
                        }
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          prod.is_active
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {prod.is_active ? 'فعال' : 'غیرفعال'}
                      </button>
                    </td>
                    <td className="py-3.5">
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(prod.id)}
                        className="text-slate-400 hover:text-rose-600 p-1.5"
                        title="حذف محصول"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ORDERS MANAGEMENT */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="font-black text-lg text-slate-800 pb-3 border-b border-slate-100">
            مدیریت سفارش‌های ثبت‌شده ({orders.length})
          </h2>

          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400">در حال بارگذاری...</div>
          ) : orders.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">هنوز سفارشی ثبت نشده است.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400">
                    <th className="pb-3 pr-2">شماره سفارش</th>
                    <th className="pb-3">مشتری</th>
                    <th className="pb-3">موبایل</th>
                    <th className="pb-3">شهر</th>
                    <th className="pb-3">مبلغ کل</th>
                    <th className="pb-3">تاریخ</th>
                    <th className="pb-3">وضعیت</th>
                    <th className="pb-3">تغییر وضعیت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((order) => {
                    const st = getOrderStatusLabel(order.status);
                    return (
                      <tr key={order.id} className="hover:bg-slate-50/80">
                        <td className="py-4 pr-2 font-mono font-black text-primary">
                          {order.order_number}
                        </td>
                        <td className="py-4 font-bold text-slate-800">{order.customer_name}</td>
                        <td className="py-4 font-mono text-slate-600 tabular-nums">{order.phone}</td>
                        <td className="py-4 text-slate-600">{order.city}</td>
                        <td className="py-4 font-black text-slate-800 tabular-nums">
                          {formatPrice(order.total)} ت
                        </td>
                        <td className="py-4 text-slate-400">{formatDate(order.created_at)}</td>
                        <td className="py-4">
                          <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${st.color}`}>
                            {st.label}
                          </span>
                        </td>
                        <td className="py-4">
                          <select
                            value={order.status}
                            disabled={savingId === order.id}
                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs font-bold"
                          >
                            <option value="PENDING">در انتظار پرداخت</option>
                            <option value="PROCESSING">در حال پردازش</option>
                            <option value="SHIPPED">ارسال شده</option>
                            <option value="DELIVERED">تحویل شده</option>
                            <option value="CANCELLED">لغو شده</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: COUPONS CRUD */}
      {activeTab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreateCoupon}
            className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4"
          >
            <h2 className="font-black text-base text-slate-800 pb-3 border-b border-slate-100">
              ایجاد کد تخفیف جدید
            </h2>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">کد تخفیف (لاتین) *</label>
              <input
                type="text"
                value={newCouponCode}
                onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                placeholder="SPRING20"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono uppercase"
                dir="ltr"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">عنوان کد تخفیف</label>
              <input
                type="text"
                value={newCouponTitle}
                onChange={(e) => setNewCouponTitle(e.target.value)}
                placeholder="تخفیف جشنواره بهاره"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">نوع تخفیف</label>
                <select
                  value={newCouponType}
                  onChange={(e) => setNewCouponType(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                >
                  <option value="PERCENT">درصدی (%)</option>
                  <option value="FIXED">مبلغ ثابت (تومان)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">مقدار تخفیف</label>
                <input
                  type="number"
                  value={newCouponValue}
                  onChange={(e) => setNewCouponValue(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs tabular-nums"
                  dir="ltr"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                حداقل مبلغ سفارش (تومان)
              </label>
              <input
                type="number"
                value={newCouponMinOrder}
                onChange={(e) => setNewCouponMinOrder(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs tabular-nums"
                dir="ltr"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-primary text-white font-bold py-3 rounded-xl text-xs"
            >
              ثبت کد تخفیف
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
            <h2 className="font-black text-base text-slate-800 pb-3 border-b border-slate-100">
              کدهای تخفیف فعال ({coupons.length})
            </h2>
            <div className="space-y-3">
              {coupons.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs"
                >
                  <div>
                    <div className="font-mono font-black text-sm text-primary">{c.code}</div>
                    <div className="text-slate-600 mt-0.5">
                      {c.title} ·{' '}
                      {c.type === 'PERCENT'
                        ? `${c.value}٪ تخفیف`
                        : `${formatPrice(c.value)} تومان`}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCoupon(c.id)}
                    className="text-slate-400 hover:text-rose-600 p-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: REVIEWS & CONTACT MESSAGES */}
      {activeTab === 'engagement' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
            <h2 className="font-black text-base text-slate-800 pb-3 border-b border-slate-100">
              دیدگاه‌های ثبت‌شده خریداران ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <p className="text-xs text-slate-400">دیدگاهی ثبت نشده است.</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {reviews.map((r) => (
                  <div
                    key={r.id}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-start justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-800">
                        {r.author_name} · امتیاز {r.rating}/5
                      </div>
                      <p className="text-slate-600 mt-1">{r.comment}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteReview(r.id)}
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
            <h2 className="font-black text-base text-slate-800 pb-3 border-b border-slate-100">
              پیام‌های فرم تماس با ما ({contacts.length})
            </h2>
            {contacts.length === 0 ? (
              <p className="text-xs text-slate-400">هنوز پیامی دریافت نشده است.</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {contacts.map((m) => (
                  <div
                    key={m.id}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-1"
                  >
                    <div className="flex justify-between font-bold text-slate-800">
                      <span>{m.name}</span>
                      <span className="font-mono">{m.phone}</span>
                    </div>
                    {m.subject && <div className="text-primary font-bold">{m.subject}</div>}
                    <p className="text-slate-600">{m.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 6: USERS & ROLE MANAGEMENT (RBAC) */}
      {activeTab === 'users' && (
        <AdminUsersView
          users={adminUsers}
          setUsers={setAdminUsers}
          showToast={showToast}
        />
      )}

      {/* TAB 7: PAYMENT GATEWAYS & SNAPP! PAY INTEGRATION */}
      {activeTab === 'payments' && (
        <AdminPaymentsView
          gateways={paymentGateways}
          setGateways={setPaymentGateways}
          snappayConfig={snappayConfig}
          setSnappayConfig={setSnappayConfig}
          onSaveSettings={async (values) => {
            await api.saveAdminSettings(values);
          }}
          showToast={showToast}
        />
      )}

      {/* TAB 8: SMS GATEWAYS & PATTERN/OTP SETTINGS */}
      {activeTab === 'sms' && (
        <AdminSmsView
          smsConfig={smsConfig}
          setSmsConfig={setSmsConfig}
          smsLogs={smsLogs}
          setSmsLogs={setSmsLogs}
          onSaveSettings={async (values) => {
            await api.saveAdminSettings(values);
          }}
          showToast={showToast}
        />
      )}

      {/* TAB 9: MARKETPLACES (TOROB FEED & DIGIKALA SELLER OPEN API) */}
      {activeTab === 'marketplaces' && (
        <AdminMarketplacesView
          products={products}
          onUpdateProduct={handleUpdateProductInline}
          marketplaceConfig={marketplaceConfig}
          setMarketplaceConfig={setMarketplaceConfig}
          onSaveSettings={async (values) => {
            await api.saveAdminSettings(values);
          }}
          showToast={showToast}
        />
      )}

      {/* TAB 10: BLOG ARTICLES & DYNAMIC SITEMAP.XML GENERATOR */}
      {activeTab === 'sitemap_blog' && (
        <AdminSitemapBlogView
          products={products}
          categories={categories}
          brands={brands}
          articles={articles}
          setArticles={setArticles}
          articleCategories={articleCategories}
          sitemapData={sitemapData}
          setSitemapData={setSitemapData}
          showToast={showToast}
        />
      )}
    </div>
  );
};


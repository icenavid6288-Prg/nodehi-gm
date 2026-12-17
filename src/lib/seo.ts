import { SITE_CONTACT, STUDIO_MEDIA, normalizePublicMediaUrl } from './siteConfig';
import { getCanonicalProductPath } from './productSlugs';

export interface SeoMetadataInput {
  title: string;
  description: string;
  keywords?: string | string[];
  canonicalPath?: string;
  ogType?: 'website' | 'product' | 'article';
  ogImage?: string;
  noindex?: boolean;
}

export interface BreadcrumbItem {
  label?: string;
  name?: string;
  to?: string;
  path?: string;
}

const DEFAULT_SITE_NAME = SITE_CONTACT.storeName;
const DEFAULT_BASE_URL = SITE_CONTACT.siteBaseUrl;

export function getBaseUrl(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return DEFAULT_BASE_URL;
}

export function buildCanonicalUrl(path?: string): string {
  const base = getBaseUrl().replace(/\/+$/, '');
  if (!path) {
    if (typeof window !== 'undefined' && window.location?.pathname) {
      return `${base}${window.location.pathname}`;
    }
    return `${base}/`;
  }
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${cleanPath}`;
}

export function formatSeoTitle(pageTitle: string, brandName: string = DEFAULT_SITE_NAME): string {
  const cleanTitle = pageTitle.trim();
  if (!cleanTitle) return `${brandName} | مرجع بررسی و مقایسه مشخصات لوازم خانگی`;
  if (
    cleanTitle.includes(brandName) ||
    cleanTitle.includes('نودهی') ||
    cleanTitle.includes('نودالایف') ||
    cleanTitle.toLowerCase().includes('noudalife')
  ) {
    return cleanTitle;
  }
  return `${cleanTitle} | ${brandName}`;
}

export function buildOrganizationSchema(settings?: {
  storeName?: string;
  brandName?: string;
  phone?: string;
  mobilePhone?: string;
  email?: string;
  address?: string;
  workingHours?: string;
  logoUrl?: string;
}) {
  const base = getBaseUrl();
  const name = settings?.storeName || DEFAULT_SITE_NAME;
  const phone = settings?.phone || SITE_CONTACT.phone;
  const mobilePhone = settings?.mobilePhone || SITE_CONTACT.mobile;
  const email = settings?.email || SITE_CONTACT.email;
  const address = settings?.address || SITE_CONTACT.address;
  const logoUrl = settings?.logoUrl ? normalizePublicMediaUrl(settings.logoUrl) : `${base}/icon.svg`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['OnlineStore', 'HomeGoodsStore', 'ElectronicsStore', 'LocalBusiness', 'Organization'],
        '@id': `${base}/#organization`,
        name,
        alternateName: [
          settings?.brandName ? `فروشگاه ${settings.brandName}` : 'فروشگاه نودالایف',
          'Noudalife',
          'فروشگاه اینترنتی لوازم خانگی نودالایف',
        ],
        url: `${base}/`,
        logo: logoUrl.startsWith('http') || logoUrl.startsWith('data:') ? logoUrl : `${base}${logoUrl}`,
        image: `${base}${STUDIO_MEDIA.kitchenFridge}`,
        description:
          'مرجع بررسی، مقایسه مشخصات فنی و خرید لوازم خانگی (یخچال ساید بای ساید، لباسشویی، ظرفشویی و تلویزیون) با کاتالوگ جامع و استعلام مستقیم پیش از سفارش.',
        telephone: phone,
        email,
        priceRange: '$$$',
        address: {
          '@type': 'PostalAddress',
          streetAddress: address,
          addressLocality: 'تهران',
          addressRegion: 'تهران',
          addressCountry: 'IR',
        },
        contactPoint: [
          {
            '@type': 'ContactPoint',
            telephone: phone,
            contactType: 'customer service',
            areaServed: 'IR',
            availableLanguage: ['Persian', 'fa'],
          },
          ...(mobilePhone
            ? [
                {
                  '@type': 'ContactPoint',
                  telephone: mobilePhone,
                  contactType: 'sales',
                  areaServed: 'IR',
                  availableLanguage: ['Persian', 'fa'],
                },
              ]
            : []),
        ],
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
            opens: '09:00',
            closes: '21:00',
          },
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${base}/#website`,
        url: `${base}/`,
        name,
        inLanguage: 'fa-IR',
        publisher: {
          '@id': `${base}/#organization`,
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${base}/shop?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}

export function buildContactPageSchema(settings?: {
  storeName?: string;
  brandName?: string;
  phone?: string;
  mobilePhone?: string;
  email?: string;
  address?: string;
  workingHours?: string;
  logoUrl?: string;
}) {
  const base = getBaseUrl();
  const name = settings?.storeName || DEFAULT_SITE_NAME;
  const phone = settings?.phone || SITE_CONTACT.phone;
  const mobilePhone = settings?.mobilePhone || SITE_CONTACT.mobile;
  const email = settings?.email || SITE_CONTACT.email;
  const address = settings?.address || SITE_CONTACT.address;
  const workingHours = settings?.workingHours || SITE_CONTACT.workingHours;
  const logoUrl = settings?.logoUrl ? normalizePublicMediaUrl(settings.logoUrl) : `${base}/icon.svg`;

  return {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    '@id': `${base}/contact#contactpage`,
    url: `${base}/contact`,
    name: `تماس با ${name}`,
    inLanguage: 'fa-IR',
    description: `اطلاعات تماس، آدرس، ایمیل، ساعات پاسخ‌گویی و فرم ارتباط مستقیم جهت استعلام مشخصات فنی کالا در ${name}.`,
    mainEntity: {
      '@type': ['HomeGoodsStore', 'ElectronicsStore', 'LocalBusiness', 'Organization'],
      '@id': `${base}/#localbusiness`,
      name,
      url: `${base}/`,
      logo: logoUrl.startsWith('http') || logoUrl.startsWith('data:') ? logoUrl : `${base}${logoUrl}`,
      image: `${base}${STUDIO_MEDIA.kitchenFridge}`,
      telephone: phone,
      email,
      priceRange: '$$$',
      address: {
        '@type': 'PostalAddress',
        streetAddress: address,
        addressLocality: 'تهران',
        addressRegion: 'تهران',
        addressCountry: 'IR',
      },
      contactPoint: [
        {
          '@type': 'ContactPoint',
          telephone: phone,
          email,
          contactType: 'customer support',
          areaServed: 'IR',
          availableLanguage: ['fa', 'Persian'],
        },
        ...(mobilePhone
          ? [
              {
                '@type': 'ContactPoint',
                telephone: mobilePhone,
                contactType: 'sales',
                areaServed: 'IR',
                availableLanguage: ['fa', 'Persian'],
              },
            ]
          : []),
      ],
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
          opens: '09:00',
          closes: '21:00',
          description: workingHours,
        },
      ],
    },
  };
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  const base = getBaseUrl();
  const normalized = items.map((it) => ({
    label: it.label || it.name || 'صفحه',
    to: it.to || it.path || '/',
  }));
  const hasHome = normalized.length > 0 && normalized[0].to === '/';
  const allItems = hasHome ? normalized : [{ label: 'صفحه اصلی', to: '/' }, ...normalized];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: allItems.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.label,
      item: item.to ? `${base}${item.to.startsWith('/') ? item.to : `/${item.to}`}` : buildCanonicalUrl(),
    })),
  };
}

export function buildProductSchema(product: any, reviews: any[] = []) {
  const base = getBaseUrl();
  const normalizedThumb = normalizePublicMediaUrl(product.thumbnail);
  const imageUrl = normalizedThumb
    ? normalizedThumb.startsWith('http')
      ? normalizedThumb
      : `${base}${normalizedThumb.startsWith('/') ? normalizedThumb : `/${normalizedThumb}`}`
    : `${base}/icon.svg`;

  const isAvailable = (product.stock ?? 1) > 0;
  const ratingValue = product.rating_cache ? Number(product.rating_cache) : null;
  const reviewCount = product.reviews_count_cache ? Number(product.reviews_count_cache) : (reviews?.length || 0);
  const hasReviews = Array.isArray(reviews) && reviews.length > 0;

  const schema: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.short_description || product.description || product.name,
    sku: product.sku || `NDH-${product.id}`,
    mpn: product.sku || `NDH-${product.id}`,
    image: [imageUrl],
    brand: {
      '@type': 'Brand',
      name: product.brand?.name_fa || product.brand?.name || SITE_CONTACT.brandName,
    },
    category: product.category?.name_fa || product.category?.name || 'لوازم خانگی',
    offers: {
      '@type': 'Offer',
      url: `${base}${getCanonicalProductPath(product)}`,
      priceCurrency: 'IRT',
      price: Number(product.price || 0),
      priceValidUntil: '2027-12-31',
      itemCondition: 'https://schema.org/NewCondition',
      availability: isAvailable ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      seller: {
        '@type': 'Organization',
        name: DEFAULT_SITE_NAME,
      },
    },
  };

  if (ratingValue && reviewCount > 0) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: ratingValue.toFixed(1),
      reviewCount,
      bestRating: '5',
      worstRating: '1',
    };
  }

  if (hasReviews) {
    schema.review = reviews.slice(0, 5).map((r) => ({
      '@type': 'Review',
      author: {
        '@type': 'Person',
        name: r.author_name || 'کاربر',
      },
      reviewRating: {
        '@type': 'Rating',
        ratingValue: String(r.rating || 5),
        bestRating: '5',
      },
      reviewBody: r.comment || r.title || '',
    }));
  }

  return schema;
}

export function buildFaqSchema(
  input: Array<{ q?: string; question?: string; a?: string; answer?: string; faqs?: any[] }>
) {
  const flatFaqs: Array<{ q?: string; question?: string; a?: string; answer?: string }> = [];
  for (const item of input || []) {
    if (Array.isArray(item.faqs)) {
      flatFaqs.push(...item.faqs);
    } else if (item.q || item.question) {
      flatFaqs.push(item);
    }
  }
  const validFaqs = flatFaqs.filter(
    (item) => Boolean((item.q || item.question)?.trim()) && Boolean((item.a || item.answer)?.trim())
  );
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: validFaqs.map((item) => ({
      '@type': 'Question',
      name: (item.q || item.question || '').trim(),
      acceptedAnswer: {
        '@type': 'Answer',
        text: (item.a || item.answer || '').trim(),
      },
    })),
  };
}

export function buildArticleSchema(article: any) {
  const base = getBaseUrl();
  const rawImg = normalizePublicMediaUrl(article.image || article.cover_image);
  const img = rawImg
    ? rawImg.startsWith('http')
      ? rawImg
      : `${base}${rawImg.startsWith('/') ? rawImg : `/${rawImg}`}`
    : `${base}${STUDIO_MEDIA.kitchenFridge}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: article.title,
    description: article.excerpt || article.title,
    image: [img],
    author: {
      '@type': 'Organization',
      name: article.author || 'تیم کارشناسی نودهی',
    },
    publisher: {
      '@type': 'Organization',
      name: DEFAULT_SITE_NAME,
      logo: {
        '@type': 'ImageObject',
        url: `${base}/icon.svg`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${base}/blog/${article.slug}`,
    },
  };
}

export function buildItemListSchema(products: any[], listName = 'فهرست محصولات لوازم خانگی نودهی') {
  const base = getBaseUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: listName,
    numberOfItems: products.length,
    itemListElement: products.slice(0, 12).map((p, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${base}${getCanonicalProductPath(p)}`,
      name: p.name,
    })),
  };
}

import { SITE_CONTACT, normalizePublicMediaUrl, isRealProductPhoto } from './siteConfig';
import { resolveCanonicalProductSlug } from './productSlugs';

export interface SitemapStats {
  totalUrls: number;
  staticCount: number;
  categoriesCount: number;
  brandsCount: number;
  productsCount: number;
  articlesCount: number;
  lastModified: string;
}

export interface SitemapBuildOptions {
  baseUrl?: string;
  products: Array<{
    id?: number | string;
    slug: string;
    name?: string;
    thumbnail?: string;
    images?: string[];
    is_active?: boolean;
    updated_at?: string;
    created_at?: string;
  }>;
  articles: Array<{
    id?: number | string;
    slug: string;
    title?: string;
    cover_image?: string;
    is_published?: boolean;
    updated_at?: string;
    created_at?: string;
  }>;
  categories?: Array<{
    slug: string;
    name_fa?: string;
    products_count?: number;
    updated_at?: string;
  }>;
  brands?: Array<{
    slug: string;
    name?: string;
    products_count?: number;
    updated_at?: string;
  }>;
  now?: string;
}

export function escapeXml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function formatSitemapDate(dateInput?: string | Date, fallbackDate?: string): string {
  if (!dateInput) {
    return fallbackDate || new Date().toISOString().slice(0, 10);
  }
  if (dateInput instanceof Date) {
    return isNaN(dateInput.getTime())
      ? fallbackDate || new Date().toISOString().slice(0, 10)
      : dateInput.toISOString().slice(0, 10);
  }
  const str = String(dateInput).trim();
  const isoMatch = /^(\d{4}-\d{2}-\d{2})/.exec(str);
  if (isoMatch) {
    return isoMatch[1];
  }
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return fallbackDate || new Date().toISOString().slice(0, 10);
}

export function resolveAbsoluteUrl(baseUrl: string, pathOrUrl?: string): string {
  const cleanBase = (baseUrl || SITE_CONTACT.siteBaseUrl).replace(/\/+$/, '');
  if (!pathOrUrl) return cleanBase;
  const normalized = normalizePublicMediaUrl(pathOrUrl);
  if (/^https?:\/\//i.test(normalized)) return normalized;
  const normalizedPath = normalized.startsWith('/') ? normalized : `/${normalized}`;
  return `${cleanBase}${normalizedPath}`;
}

export function buildDynamicSitemapXml(options: SitemapBuildOptions): {
  xml: string;
  stats: SitemapStats;
  urls: Array<{ loc: string; lastmod: string; changefreq: string; priority: string; type: string; title?: string; imageLoc?: string }>;
} {
  const baseUrl = (options.baseUrl || SITE_CONTACT.siteBaseUrl).replace(/\/+$/, '');
  const today = formatSitemapDate(options.now);

  const activeProducts = (options.products || []).filter(
    (p) => p && p.slug && p.is_active !== false
  );
  const publishedArticles = (options.articles || []).filter(
    (a) => a && a.slug && a.is_published !== false
  );
  const categories = (options.categories || []).filter(
    (c) => c && c.slug && (c.products_count === undefined || c.products_count > 0)
  );
  const brands = (options.brands || []).filter(
    (b) => b && b.slug && (b.products_count === undefined || b.products_count > 0)
  );

  const allDates = [
    today,
    ...activeProducts.map((p) => formatSitemapDate(p.updated_at || p.created_at, today)),
    ...publishedArticles.map((a) => formatSitemapDate(a.updated_at || a.created_at, today)),
  ].sort();
  const latestModDate = allDates[allDates.length - 1] || today;

  const staticPages = [
    { loc: '/', changefreq: 'daily', priority: '1.0', title: 'صفحه اصلی فروشگاه' },
    { loc: '/shop', changefreq: 'daily', priority: '0.9', title: 'فروشگاه محصولات' },
    { loc: '/blog', changefreq: 'daily', priority: '0.8', title: 'مقالات بررسی مشخصات' },
    { loc: '/guides', changefreq: 'weekly', priority: '0.8', title: 'راهنمای بررسی مشخصات' },
    { loc: '/loyalty', changefreq: 'monthly', priority: '0.5', title: 'خرید اقساطی (به‌زودی)' },
    { loc: '/faq', changefreq: 'monthly', priority: '0.7', title: 'سوالات متداول' },
    { loc: '/track', changefreq: 'monthly', priority: '0.6', title: 'پیگیری سفارش' },
    { loc: '/about', changefreq: 'monthly', priority: '0.6', title: 'درباره نودهی' },
    { loc: '/contact', changefreq: 'monthly', priority: '0.6', title: 'تماس با ما' },
    { loc: '/legal/terms', changefreq: 'yearly', priority: '0.4', title: 'قوانین و مقررات' },
    { loc: '/legal/privacy', changefreq: 'yearly', priority: '0.4', title: 'حریم خصوصی' },
    { loc: '/legal/warranty', changefreq: 'yearly', priority: '0.5', title: 'اطلاعیه و شرایط گارانتی' },
  ];

  const structuredUrls: Array<{
    loc: string;
    lastmod: string;
    changefreq: string;
    priority: string;
    type: string;
    title?: string;
    imageLoc?: string;
    imageTitle?: string;
  }> = [];

  for (const sp of staticPages) {
    structuredUrls.push({
      loc: `${baseUrl}${sp.loc}`,
      lastmod: latestModDate,
      changefreq: sp.changefreq,
      priority: sp.priority,
      type: 'static',
      title: sp.title,
    });
  }

  for (const cat of categories) {
    structuredUrls.push({
      loc: `${baseUrl}/shop?category=${encodeURIComponent(cat.slug)}`,
      lastmod: formatSitemapDate(cat.updated_at, latestModDate),
      changefreq: 'weekly',
      priority: '0.8',
      type: 'category',
      title: cat.name_fa || cat.slug,
    });
  }

  for (const brand of brands) {
    structuredUrls.push({
      loc: `${baseUrl}/shop?brand=${encodeURIComponent(brand.slug)}`,
      lastmod: formatSitemapDate(brand.updated_at, latestModDate),
      changefreq: 'weekly',
      priority: '0.7',
      type: 'brand',
      title: brand.name || brand.slug,
    });
  }

  // Track used product image URLs so no two products ever reuse the same image URL in sitemap
  const usedProductImageLocs = new Set<string>();
  const sortedProducts = [...activeProducts].sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
  for (const prod of sortedProducts) {
    const canonicalSlug = resolveCanonicalProductSlug(prod.slug);
    const rawImg = prod.thumbnail || (Array.isArray(prod.images) && prod.images[0]) || '';
    const normalizedImg = normalizePublicMediaUrl(rawImg);
    let imageLoc: string | undefined;
    if (isRealProductPhoto(normalizedImg)) {
      const candidate = resolveAbsoluteUrl(baseUrl, normalizedImg);
      if (!usedProductImageLocs.has(candidate)) {
        usedProductImageLocs.add(candidate);
        imageLoc = candidate;
      }
    }

    structuredUrls.push({
      loc: `${baseUrl}/product/${encodeURIComponent(canonicalSlug)}`,
      lastmod: formatSitemapDate(prod.updated_at || prod.created_at, today),
      changefreq: 'daily',
      priority: '0.9',
      type: 'product',
      title: prod.name || canonicalSlug,
      imageLoc,
      imageTitle: imageLoc ? prod.name || canonicalSlug : undefined,
    });
  }

  const sortedArticles = [...publishedArticles].sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
  for (const art of sortedArticles) {
    const normalizedCover = normalizePublicMediaUrl(art.cover_image);
    const hasRealCover = isRealProductPhoto(normalizedCover);
    structuredUrls.push({
      loc: `${baseUrl}/blog/${encodeURIComponent(art.slug)}`,
      lastmod: formatSitemapDate(art.updated_at || art.created_at, today),
      changefreq: 'weekly',
      priority: '0.8',
      type: 'article',
      title: art.title || art.slug,
      imageLoc: hasRealCover ? resolveAbsoluteUrl(baseUrl, normalizedCover) : undefined,
      imageTitle: hasRealCover ? art.title || art.slug : undefined,
    });
  }

  const xmlNodes = structuredUrls.map((u) => {
    const imageBlock =
      u.imageLoc && u.imageTitle
        ? `\n    <image:image>\n      <image:loc>${escapeXml(u.imageLoc)}</image:loc>\n      <image:title>${escapeXml(u.imageTitle)}</image:title>\n    </image:image>`
        : '';
    return `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>${imageBlock}\n  </url>`;
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${xmlNodes.join('\n')}\n</urlset>\n`;

  const stats: SitemapStats = {
    totalUrls: structuredUrls.length,
    staticCount: staticPages.length,
    categoriesCount: categories.length,
    brandsCount: brands.length,
    productsCount: sortedProducts.length,
    articlesCount: sortedArticles.length,
    lastModified: latestModDate,
  };

  return {
    xml,
    stats,
    urls: structuredUrls.map(({ loc, lastmod, changefreq, priority, type, title, imageLoc }) => ({
      loc,
      lastmod,
      changefreq,
      priority,
      type,
      title,
      ...(imageLoc ? { imageLoc } : {}),
    })),
  };
}

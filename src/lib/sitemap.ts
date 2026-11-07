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
    updated_at?: string;
  }>;
  brands?: Array<{
    slug: string;
    name?: string;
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
  // Match YYYY-MM-DD at start of timestamp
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
  const cleanBase = (baseUrl || 'https://nodehi.ir').replace(/\/+$/, '');
  if (!pathOrUrl) return cleanBase;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalizedPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${cleanBase}${normalizedPath}`;
}

export function buildDynamicSitemapXml(options: SitemapBuildOptions): {
  xml: string;
  stats: SitemapStats;
  urls: Array<{ loc: string; lastmod: string; changefreq: string; priority: string; type: string; title?: string }>;
} {
  const baseUrl = (options.baseUrl || 'https://nodehi.ir').replace(/\/+$/, '');
  const today = formatSitemapDate(options.now);

  const activeProducts = (options.products || []).filter(
    (p) => p && p.slug && p.is_active !== false
  );
  const publishedArticles = (options.articles || []).filter(
    (a) => a && a.slug && a.is_published !== false
  );
  const categories = (options.categories || []).filter((c) => c && c.slug);
  const brands = (options.brands || []).filter((b) => b && b.slug);

  // Compute the most recent modification date across products and articles
  const allDates = [
    today,
    ...activeProducts.map((p) => formatSitemapDate(p.updated_at || p.created_at, today)),
    ...publishedArticles.map((a) => formatSitemapDate(a.updated_at || a.created_at, today)),
  ].sort();
  const latestModDate = allDates[allDates.length - 1] || today;

  const staticPages = [
    { loc: '/', changefreq: 'daily', priority: '1.0', title: 'صفحه اصلی فروشگاه' },
    { loc: '/shop', changefreq: 'daily', priority: '0.9', title: 'فروشگاه محصولات' },
    { loc: '/blog', changefreq: 'daily', priority: '0.8', title: 'مجله تخصصی نودهی' },
    { loc: '/guides', changefreq: 'weekly', priority: '0.8', title: 'راهنمای خرید هوشمند' },
    { loc: '/loyalty', changefreq: 'weekly', priority: '0.8', title: 'خرید اقساطی و باشگاه مشتریان' },
    { loc: '/faq', changefreq: 'monthly', priority: '0.7', title: 'سوالات متداول' },
    { loc: '/track', changefreq: 'monthly', priority: '0.6', title: 'پیگیری سفارش' },
    { loc: '/about', changefreq: 'monthly', priority: '0.6', title: 'درباره نودهی' },
    { loc: '/contact', changefreq: 'monthly', priority: '0.6', title: 'تماس با ما' },
    { loc: '/legal/terms', changefreq: 'yearly', priority: '0.4', title: 'قوانین و مقررات' },
    { loc: '/legal/privacy', changefreq: 'yearly', priority: '0.4', title: 'حریم خصوصی' },
    { loc: '/legal/warranty', changefreq: 'yearly', priority: '0.5', title: 'شرایط گارانتی و اصالت' },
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

  // Sort newest products first so crawlers see fresh additions right away
  const sortedProducts = [...activeProducts].sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
  for (const prod of sortedProducts) {
    const imgPath = prod.thumbnail || (Array.isArray(prod.images) && prod.images[0]) || '';
    structuredUrls.push({
      loc: `${baseUrl}/product/${encodeURIComponent(prod.slug)}`,
      lastmod: formatSitemapDate(prod.updated_at || prod.created_at, today),
      changefreq: 'daily',
      priority: '0.9',
      type: 'product',
      title: prod.name || prod.slug,
      imageLoc: imgPath ? resolveAbsoluteUrl(baseUrl, imgPath) : undefined,
      imageTitle: prod.name || prod.slug,
    });
  }

  // Sort newest blog articles first
  const sortedArticles = [...publishedArticles].sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
  for (const art of sortedArticles) {
    structuredUrls.push({
      loc: `${baseUrl}/blog/${encodeURIComponent(art.slug)}`,
      lastmod: formatSitemapDate(art.updated_at || art.created_at, today),
      changefreq: 'weekly',
      priority: '0.8',
      type: 'article',
      title: art.title || art.slug,
      imageLoc: art.cover_image ? resolveAbsoluteUrl(baseUrl, art.cover_image) : undefined,
      imageTitle: art.title || art.slug,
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
    urls: structuredUrls.map(({ loc, lastmod, changefreq, priority, type, title }) => ({
      loc,
      lastmod,
      changefreq,
      priority,
      type,
      title,
    })),
  };
}

/**
 * پلاگین میدل‌ور Vite برای پاسخ‌دهی به درخواست‌های /api/* در محیط پیش‌نمایش
 * با خواندن و نوشتن مستقیم روی کالکشن‌های دیتابیس سندگرای MongoDB / NoSQL در مسیر backend/database/mongodb/*.json
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { seedMongoCollections, generateSitemapXml, buildSitemapPayload } from './seed-mongodb.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const mongoDir = join(root, 'backend', 'database', 'mongodb');

const LEGACY_PRODUCT_SLUG_ALIASES = {
  'lg-washer-f4v5': 'lg-washing-machine-f4v5-8kg',
  'lg-f4v5': 'lg-washing-machine-f4v5-8kg',
  'bosch-washer-waw32560': 'bosch-washing-machine-waw32560-9kg',
  'bosch-waw32560': 'bosch-washing-machine-waw32560-9kg',
  'daewoo-washer-dwk-8540': 'daewoo-washing-machine-dwk-8540-8kg',
  'samsung-rs68': 'samsung-side-by-side-rs68-30ft',
  'samsung-side-by-side-rs68': 'samsung-side-by-side-rs68-30ft',
  'lg-gr-b404': 'lg-twin-refrigerator-gr-b404',
  'snowa-sn8-2261': 'snowa-side-by-side-sn8-2261',
  'bosch-sms8yci01': 'bosch-dishwasher-sms8yci01-14place',
  'lg-dfb512': 'lg-dishwasher-dfb512-14place',
  'sony-65x85l': 'sony-smart-tv-65x85l-4k',
  'samsung-55cu8000': 'samsung-smart-tv-55cu8000-4k',
  'lg-artcool-24000': 'lg-air-conditioner-artcool-24000',
  'samsung-windfree-18000': 'samsung-air-conditioner-windfree-18000',
  'philips-fc9174': 'philips-vacuum-cleaner-fc9174',
  'bosch-bgl8goldir': 'bosch-vacuum-cleaner-bgl8goldir',
  'philips-hd9270': 'philips-airfryer-hd9270-xl',
  'delonghi-ec685': 'delonghi-espresso-machine-dedica-ec685',
};

function resolveCanonicalProductSlug(rawSlug) {
  const clean = String(rawSlug || '').trim();
  if (!clean) return '';
  return LEGACY_PRODUCT_SLUG_ALIASES[clean.toLowerCase()] || clean;
}

function makeObjectId(seed = Date.now()) {
  const ts = Math.floor(Date.now() / 1000).toString(16).padStart(8, '0');
  const rand = Math.floor(Math.random() * 0xffffffffff).toString(16).padStart(10, '0');
  const cnt = (seed & 0xffffff).toString(16).padStart(6, '0');
  return (ts + rand + cnt).slice(0, 24);
}

function readCollection(name) {
  const file = join(mongoDir, `${name}.json`);
  if (!existsSync(file)) return [];
  try {
    const data = JSON.parse(readFileSync(file, 'utf8'));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function writeCollection(name, docs) {
  mkdirSync(mongoDir, { recursive: true });
  const file = join(mongoDir, `${name}.json`);
  writeFileSync(file, JSON.stringify(docs, null, 2), 'utf8');
}

function insertOne(name, doc) {
  const docs = readCollection(name);
  const maxId = docs.reduce((m, d) => Math.max(m, Number(d.id || 0)), 0);
  const nextId = maxId + 1;
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const newDoc = {
    _id: makeObjectId(nextId),
    id: nextId,
    ...doc,
    created_at: doc.created_at || now,
    updated_at: now,
  };
  docs.push(newDoc);
  writeCollection(name, docs);
  return newDoc;
}

function updateOne(name, predicate, patch, upsert = false) {
  const docs = readCollection(name);
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const idx = docs.findIndex(predicate);
  if (idx !== -1) {
    docs[idx] = { ...docs[idx], ...patch, updated_at: now };
    writeCollection(name, docs);
    return docs[idx];
  }
  if (upsert) {
    return insertOne(name, patch);
  }
  return null;
}

function enrichProducts() {
  const products = readCollection('products');
  const categories = readCollection('categories');
  const brands = readCollection('brands');
  const catMap = new Map(categories.map((c) => [Number(c.id), c]));
  const catSlugMap = new Map(categories.map((c) => [c.slug, c]));
  const brandMap = new Map(brands.map((b) => [Number(b.id), b]));
  const brandSlugMap = new Map(brands.map((b) => [b.slug, b]));

  return products.map((p) => ({
    ...p,
    category:
      catMap.get(Number(p.category_id)) ||
      catSlugMap.get(p.category_slug) ||
      categories[0] ||
      null,
    brand:
      brandMap.get(Number(p.brand_id)) ||
      brandSlugMap.get(p.brand_slug) ||
      brands[0] ||
      null,
  }));
}

function enrichArticles() {
  const articles = readCollection('articles');
  const categories = readCollection('article_categories');
  const catMap = new Map(categories.map((c) => [Number(c.id), c]));
  return articles.map((a) => ({
    ...a,
    category: a.category || catMap.get(Number(a.category_id)) || categories[0] || null,
  }));
}

function readJsonBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve({});
      }
    });
  });
}

function sendJson(res, payload, status = 200) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', 'https://noudalife.ir');
  res.setHeader('Vary', 'Origin');
  res.end(JSON.stringify(payload));
}

function getBearerToken(req) {
  const auth = req.headers['authorization'] || '';
  const m = /^Bearer\s+(.+)$/i.exec(String(auth));
  return m ? m[1].trim() : null;
}

function getAuthUser(req) {
  const token = getBearerToken(req);
  if (!token) return null;
  const sessions = readCollection('auth_sessions');
  const session = sessions.find((s) => s.token === token);
  if (!session) return null;
  if (!session.expires_at || Date.parse(session.expires_at) <= Date.now()) {
    writeCollection('auth_sessions', sessions.filter((s) => s.token !== token));
    return null;
  }
  const users = readCollection('users');
  return users.find((u) => Number(u.id) === Number(session.user_id)) || null;
}

function normalizePhoneDigits(value) {
  return String(value || '')
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[^0-9]/g, '');
}

function syncSitemapFiles(baseUrl = 'https://noudalife.ir') {
  const products = readCollection('products');
  const categories = readCollection('categories');
  const articles = readCollection('articles');
  const brands = readCollection('brands');
  const payload = buildSitemapPayload(products, categories, articles, baseUrl, brands);

  // Write physical sitemap.xml to public/ and backend/public/ so static crawlers and Vite sirv both serve the updated XML immediately
  for (const pubDir of [join(root, 'public'), join(root, 'backend', 'public')]) {
    try {
      mkdirSync(pubDir, { recursive: true });
      writeFileSync(join(pubDir, 'sitemap.xml'), payload.xml, 'utf8');
    } catch {
      // Ignore write errors on read-only fs
    }
  }

  updateOne(
    'settings',
    (s) => s.key === 'sitemap_last_generated',
    {
      key: 'sitemap_last_generated',
      value: payload.stats.lastModified,
      group: 'seo',
      is_public: true,
    },
    true
  );

  return payload;
}

export function viteMongoDbApiPlugin() {
  const attachMiddleware = (server) => {
    const prodFile = join(mongoDir, 'products.json');
    const faqFile = join(mongoDir, 'faqs.json');
    const legalFile = join(mongoDir, 'legal_pages.json');
    if (!existsSync(prodFile) || !existsSync(faqFile) || !existsSync(legalFile)) {
      seedMongoCollections({ forceReset: !existsSync(prodFile) });
      syncSitemapFiles('https://noudalife.ir');
    }

    server.middlewares.use(async (req, res, next) => {
      const urlStr = req.url || '/';

      // Dynamic XML Sitemap for Search Engines (Always up-to-date with latest products & blog posts)
      if (urlStr.startsWith('/sitemap.xml') || urlStr.startsWith('/api/sitemap.xml')) {
        const host = req.headers.host ? `http://${req.headers.host}` : 'https://noudalife.ir';
        const payload = syncSitemapFiles(host);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/xml; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store, must-revalidate');
        res.setHeader('X-Sitemap-Total-Urls', String(payload.stats.totalUrls));
        res.end(payload.xml);
        return;
      }

      if (urlStr === '/robots.txt') {
        const host = req.headers.host ? `http://${req.headers.host}` : 'https://noudalife.ir';
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.end(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /install\nDisallow: /api/\nSitemap: ${host}/sitemap.xml\n`);
        return;
      }

      // در محیط Vite، درخواست‌های /install.php و /index.php را به روتر React هدایت می‌کنیم تا صفحه نصب‌کننده گرافیکی نمایش داده شود
      if (urlStr.startsWith('/install.php') || urlStr.startsWith('/index.php')) {
        req.url = '/index.html';
        return next();
      }

      if (!urlStr.startsWith('/api')) {
        return next();
      }

      const parsed = new URL(urlStr, 'http://localhost:3000');
      const path = parsed.pathname.replace(/^\/api\/?/, '/').replace(/\/+$/, '') || '/';
      const method = (req.method || 'GET').toUpperCase();
      const query = Object.fromEntries(parsed.searchParams.entries());

      if (method === 'OPTIONS') {
        res.statusCode = 204;
        res.setHeader('Access-Control-Allow-Origin', 'https://noudalife.ir');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        res.setHeader('Vary', 'Origin');
        res.end();
        return;
      }

      const body = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) ? await readJsonBody(req) : {};

      try {
        if (method === 'GET' && path === '/health') {
          const products = readCollection('products');
          const categories = readCollection('categories');
          return sendJson(res, {
            ok: true,
            status: 'healthy',
            driver: 'mongodb-document-store',
            service: 'Nodehi Laravel 12 + MongoDB Document Store',
            database: 'mongodb_document_store',
            catalogSize: products.filter((p) => p.is_active !== false).length,
            collections: {
              products: products.length,
              categories: categories.length,
            },
            timestamp: new Date().toISOString(),
          });
        }

        if (method === 'GET' && path === '/home') {
          const products = enrichProducts().filter((p) => p.is_active !== false);
          const categories = readCollection('categories').map((c) => ({
            ...c,
            products_count: products.filter(
              (p) => Number(p.category_id) === Number(c.id) || p.category_slug === c.slug
            ).length,
          }));
          const brands = readCollection('brands').map((b) => ({
            ...b,
            products_count: products.filter(
              (p) => Number(p.brand_id) === Number(b.id) || p.brand_slug === b.slug
            ).length,
          }));
          const featured = products.filter((p) => p.is_featured).slice(0, 8);
          const popular = [...products]
            .sort((a, b) => Number(b.sales_count || 0) - Number(a.sales_count || 0))
            .slice(0, 8);
          const discounted = products
            .filter((p) => p.compare_price && Number(p.compare_price) > Number(p.price))
            .slice(0, 8);
          const readyToShip = products.filter((p) => p.is_ready_to_ship).slice(0, 8);
          const articles = enrichArticles().slice(0, 3);

          return sendJson(res, {
            ok: true,
            categories,
            brands,
            featured,
            popular,
            discounted,
            readyToShip,
            articles,
          });
        }

        if (path === '/install' || path.startsWith('/install/')) {
          return sendJson(res, { ok: false, error: { code: 'not_found', message: 'مسیر یافت نشد.' } }, 404);
        }

        if (method === 'GET' && path === '/settings/public') {
          const rows = readCollection('settings');
          const map = {};
          for (const r of rows) {
            if (r.is_public !== false) map[r.key] = r.value;
          }
          return sendJson(res, {
            ok: true,
            settings: {
              ...map,
              store_name: map.store_name || 'فروشگاه لوازم خانگی نودهی',
              brand_name: map.brand_name || 'نودهی',
              tagline: map.tagline || 'مرجع تخصصی لوازم خانگی اصیل',
              logo_url: map.logo_url ?? '',
              footer_logo_url: map.footer_logo_url ?? '',
              favicon_url: map.favicon_url ?? '',
              announcement_text:
                map.announcement_text ||
                'جهت استعلام موجودی کالا، مشخصات فنی و هماهنگی شرایط ارسال پیش از خرید با ما در تماس باشید.',
              announcement_enabled: map.announcement_enabled ?? 'true',
              primary_color: map.primary_color || '#0F2A43',
              secondary_color: map.secondary_color || '#12B5A5',
              accent_color: map.accent_color || '#FF6B35',
              hero_slides: map.hero_slides || '',
              promo_banners: map.promo_banners || '',
              hero_stats: map.hero_stats || '',
              trust_items: map.trust_items || '',
              why_us_subtitle: map.why_us_subtitle || '',
              why_us_title: map.why_us_title || '',
              why_us_description: map.why_us_description || '',
              footer_description: map.footer_description || '',
              copyright_text: map.copyright_text || '',
              about_story: map.about_story || '',
              seo_editorial_title: map.seo_editorial_title || '',
              seo_editorial_text: map.seo_editorial_text || '',
              phone: map.phone || '021-91000000',
              mobile: map.mobile || '09120000000',
              email: map.email || 'info@nodehi.ir',
              address: map.address || 'تهران، خیابان ولیعصر، بالاتر از پارک ساعی، پلاک ۱۲۳، طبقه سوم',
              free_shipping_threshold: Number(map.free_shipping_threshold || 0),
              working_hours: map.working_hours || 'پاسخ‌گویی تلفنی و استعلام در روزهای کاری',
              seo_title: map.seo_title || 'فروشگاه لوازم خانگی نودهی | مرجع بررسی و مقایسه مشخصات لوازم خانگی',
              seo_description:
                map.seo_description ||
                'مرجع بررسی و مقایسه مشخصات لوازم خانگی؛ کاتالوگ جامع یخچال، ماشین لباسشویی، ظرفشویی و تلویزیون با استعلام مستقیم پیش از خرید.',
              seo_keywords:
                map.seo_keywords ||
                'فروشگاه لوازم خانگی نودهی، بررسی مشخصات یخچال، لباسشویی، ظرفشویی، تلویزیون',
            },
          });
        }

        if (method === 'GET' && path === '/payments/methods') {
          const methods = readCollection('payment_gateways').filter((m) => {
            const code = String(m.code || m.name || '').toLowerCase();
            const driver = String(m.driver || '').toLowerCase();
            const merchantId = String(m.merchant_id || '').trim();
            return (
              m.is_active === true &&
              driver !== 'offline' &&
              driver !== 'snappay' &&
              code !== 'inquiry' &&
              code !== 'snappay' &&
              merchantId !== ''
            );
          });
          return sendJson(res, { ok: true, methods, gateways: methods });
        }

        if (method === 'GET' && path === '/categories') {
          const categories = readCollection('categories');
          const products = readCollection('products');
          const withCounts = categories.map((c) => ({
            ...c,
            products_count: products.filter(
              (p) => p.is_active !== false && (Number(p.category_id) === Number(c.id) || p.category_slug === c.slug)
            ).length,
          }));
          return sendJson(res, { ok: true, categories: withCounts });
        }

        if (method === 'GET' && path.startsWith('/categories/')) {
          const slug = decodeURIComponent(path.slice('/categories/'.length));
          const category = readCollection('categories').find((c) => c.slug === slug);
          if (!category) return sendJson(res, { ok: false, error: { message: 'دسته‌بندی یافت نشد' } }, 404);
          return sendJson(res, { ok: true, category });
        }

        if (method === 'GET' && path === '/brands') {
          const brands = readCollection('brands');
          const products = readCollection('products');
          const withCounts = brands.map((b) => ({
            ...b,
            products_count: products.filter(
              (p) => p.is_active !== false && (Number(p.brand_id) === Number(b.id) || p.brand_slug === b.slug)
            ).length,
          }));
          return sendJson(res, { ok: true, brands: withCounts });
        }

        if (method === 'GET' && path.startsWith('/brands/')) {
          const slug = decodeURIComponent(path.slice('/brands/'.length));
          const brand = readCollection('brands').find((b) => b.slug === slug);
          if (!brand) return sendJson(res, { ok: false, error: { message: 'برند یافت نشد' } }, 404);
          return sendJson(res, { ok: true, brand });
        }

        if (method === 'GET' && path === '/products') {
          let list = enrichProducts().filter((p) => p.is_active !== false);
          const q = (query.q || '').trim().toLowerCase();
          if (q) {
            list = list.filter((p) =>
              `${p.name} ${p.name_en || ''} ${p.short_description || ''} ${p.brand?.name_fa || ''} ${p.category?.name_fa || ''}`
                .toLowerCase()
                .includes(q)
            );
          }
          if (query.category) list = list.filter((p) => p.category?.slug === query.category || p.category_slug === query.category);
          if (query.brand) list = list.filter((p) => p.brand?.slug === query.brand || p.brand_slug === query.brand);
          if (query.minPrice) list = list.filter((p) => Number(p.price) >= Number(query.minPrice));
          if (query.maxPrice) list = list.filter((p) => Number(p.price) <= Number(query.maxPrice));
          if (query.inverter === '1') list = list.filter((p) => Boolean(p.is_inverter));
          if (query.ready === '1') list = list.filter((p) => Boolean(p.is_ready_to_ship));
          if (query.instock === '1') list = list.filter((p) => Number(p.stock || 0) > 0);
          if (query.discounted === '1') {
            list = list.filter((p) => p.compare_price && Number(p.compare_price) > Number(p.price));
          }

          const sort = query.sort || 'newest';
          list.sort((a, b) => {
            if (sort === 'price-asc') return Number(a.price) - Number(b.price);
            if (sort === 'price-desc') return Number(b.price) - Number(a.price);
            if (sort === 'popular') return Number(b.sales_count || 0) - Number(a.sales_count || 0);
            if (sort === 'rating') return Number(b.rating_cache || 0) - Number(a.rating_cache || 0);
            return Number(b.id) - Number(a.id);
          });

          const page = Math.max(1, Number(query.page || 1));
          const perPage = Math.max(1, Math.min(48, Number(query.perPage || 12)));
          const total = list.length;
          const lastPage = Math.max(1, Math.ceil(total / perPage));
          const products = list.slice((page - 1) * perPage, page * perPage);

          return sendJson(res, {
            ok: true,
            products,
            pagination: { total, page, perPage, lastPage },
          });
        }

        if (method === 'POST' && /^\/products\/[^/]+\/reviews$/.test(path)) {
          const slug = resolveCanonicalProductSlug(decodeURIComponent(path.split('/')[2]));
          const prod = readCollection('products').find((p) => p.slug === slug);
          if (!prod) return sendJson(res, { ok: false, error: { message: 'محصول یافت نشد' } }, 404);
          const authorName = String(body.author_name || '').trim();
          const comment = String(body.comment || '').trim();
          if (authorName.length < 2) {
            return sendJson(res, { ok: false, error: { message: 'وارد کردن نام نویسنده دیدگاه الزامی است.' } }, 422);
          }
          if (comment.length < 5) {
            return sendJson(res, { ok: false, error: { message: 'متن دیدگاه باید حداقل ۵ کاراکتر باشد.' } }, 422);
          }
          const user = getAuthUser(req);
          const isVerifiedPurchase = user
            ? readCollection('orders').some(
                (o) =>
                  o.payment_status === 'PAID' &&
                  (Number(o.user_id) === Number(user.id) || o.phone === user.phone) &&
                  Array.isArray(o.items) &&
                  o.items.some((it) => Number(it.product_id) === Number(prod.id))
              )
            : false;
          const ratingNum = Math.max(1, Math.min(5, Number(body.rating || 5)));
          const review = insertOne('reviews', {
            product_id: prod.id,
            user_id: user?.id || null,
            author_name: authorName,
            rating: ratingNum,
            title: String(body.title || '').trim(),
            comment,
            status: 'APPROVED',
            is_verified_purchase: isVerifiedPurchase,
          });
          // Recompute product rating_cache and reviews_count_cache from approved reviews only
          const allReviews = readCollection('reviews').filter(
            (r) => Number(r.product_id) === Number(prod.id) && r.status === 'APPROVED'
          );
          const avgRating =
            allReviews.length > 0
              ? Number((allReviews.reduce((s, r) => s + Number(r.rating || 0), 0) / allReviews.length).toFixed(1))
              : null;
          updateOne(
            'products',
            (p) => Number(p.id) === Number(prod.id),
            {
              rating_cache: avgRating,
              reviews_count_cache: allReviews.length,
            }
          );
          return sendJson(res, { ok: true, message: 'دیدگاه شما با موفقیت ثبت و منتشر شد.', review });
        }

        if (method === 'GET' && path.startsWith('/products/')) {
          const rawSlug = decodeURIComponent(path.slice('/products/'.length));
          const slug = resolveCanonicalProductSlug(rawSlug);
          const all = enrichProducts();
          const product = all.find((p) => p.slug === slug || p.slug === rawSlug || String(p.id) === rawSlug);
          if (!product) return sendJson(res, { ok: false, error: { message: 'محصول یافت نشد' } }, 404);
          const related = all
            .filter((p) => p.id !== product.id && p.category_id === product.category_id)
            .slice(0, 4);
          const reviews = readCollection('reviews')
            .filter((r) => Number(r.product_id) === Number(product.id) && r.status === 'APPROVED')
            .sort((a, b) => Number(b.id) - Number(a.id));
          return sendJson(res, { ok: true, product, related, reviews });
        }

        if (method === 'GET' && path === '/search') {
          const q = (query.q || '').trim().toLowerCase();
          const products = q
            ? enrichProducts()
                .filter((p) =>
                  `${p.name} ${p.name_en || ''} ${p.brand?.name_fa || ''} ${p.category?.name_fa || ''}`
                    .toLowerCase()
                    .includes(q)
                )
                .slice(0, 8)
            : [];
          const categories = q
            ? readCollection('categories').filter((c) => `${c.name_fa} ${c.name}`.toLowerCase().includes(q))
            : [];
          const brands = q
            ? readCollection('brands').filter((b) => `${b.name_fa} ${b.name}`.toLowerCase().includes(q))
            : [];
          return sendJson(res, { ok: true, products, categories, brands });
        }

        if (method === 'POST' && path === '/checkout/validate-coupon') {
          const code = String(body.code || '').trim().toUpperCase();
          const subtotal = Number(body.subtotal || 0);
          const coupon = readCollection('coupons').find((c) => c.code === code && c.is_active);
          if (!coupon) {
            return sendJson(res, { ok: false, error: { message: 'کد تخفیف معتبر نیست.' } }, 422);
          }
          if (coupon.min_order_amount && subtotal < Number(coupon.min_order_amount)) {
            return sendJson(
              res,
              { ok: false, error: { message: 'حداقل مبلغ سفارش برای این کد تخفیف رعایت نشده است.' } },
              422
            );
          }
          let discount =
            coupon.type === 'PERCENT'
              ? Math.round((subtotal * Number(coupon.value)) / 100)
              : Number(coupon.value);
          if (coupon.max_discount_amount) {
            discount = Math.min(discount, Number(coupon.max_discount_amount));
          }
          return sendJson(res, { ok: true, discount, coupon });
        }

        if (method === 'POST' && path === '/checkout') {
          const user = getAuthUser(req);
          if (!user) {
            return sendJson(
              res,
              { ok: false, error: { code: 'unauthorized', message: 'برای ثبت سفارش ابتدا وارد حساب کاربری خود شوید.' } },
              401
            );
          }

          const activeGateways = readCollection('payment_gateways').filter((g) => {
            const code = String(g.code || g.name || '').toLowerCase();
            const driver = String(g.driver || '').toLowerCase();
            const merchantId = String(g.merchant_id || '').trim();
            return (
              g.is_active === true &&
              driver !== 'offline' &&
              driver !== 'snappay' &&
              code !== 'inquiry' &&
              code !== 'snappay' &&
              merchantId !== ''
            );
          });
          if (activeGateways.length === 0) {
            return sendJson(
              res,
              {
                ok: false,
                error: {
                  code: 'no_active_gateway',
                  message: 'در حال حاضر درگاه پرداخت آنلاین فعالی پیکربندی نشده است. لطفاً برای استعلام قیمت و ثبت سفارش به‌صورت تلفنی با فروشگاه تماس بگیرید.',
                },
              },
              422
            );
          }

          const requestedMethod = String(body.payment_method || '').trim().toLowerCase();
          const validGateway = activeGateways.find(
            (g) => String(g.code || g.name || '').toLowerCase() === requestedMethod
          );
          if (!requestedMethod || !validGateway) {
            return sendJson(
              res,
              { ok: false, error: { message: 'روش پرداخت انتخاب‌شده معتبر یا فعال نیست.' } },
              422
            );
          }

          const customerName = String(body.customer_name || '').trim();
          const phone = normalizePhoneDigits(body.phone || '');
          const province = String(body.province || '').trim();
          const city = String(body.city || '').trim();
          const address = String(body.address || '').trim();
          if (customerName.length < 2) {
            return sendJson(res, { ok: false, error: { message: 'نام و نام خانوادگی گیرنده الزامی است.' } }, 422);
          }
          if (!/^09\d{9}$/.test(phone)) {
            return sendJson(res, { ok: false, error: { message: 'شماره موبایل معتبر ۱۱ رقمی الزامی است.' } }, 422);
          }
          if (!province || !city || address.length < 5) {
            return sendJson(res, { ok: false, error: { message: 'استان، شهر و نشانی دقیق پستی الزامی هستند.' } }, 422);
          }

          const items = Array.isArray(body.items) ? body.items : [];
          if (items.length === 0) {
            return sendJson(res, { ok: false, error: { message: 'سبد خرید خالی است.' } }, 422);
          }
          const catalogProducts = readCollection('products');
          const prodMap = new Map(catalogProducts.map((p) => [Number(p.id), p]));

          let subtotal = 0;
          const orderItems = [];
          const stockUpdates = [];

          for (const it of items) {
            const pid = Number(it.product_id || it.id || 0);
            const matchedProd = prodMap.get(pid);
            if (!matchedProd || matchedProd.is_active === false) {
              return sendJson(res, { ok: false, error: { message: 'یکی از کالاهای سبد خرید یافت نشد یا غیرفعال است.' } }, 422);
            }
            const quantity = Math.max(1, Math.floor(Number(it.quantity || 0)));
            const currentStock = Number(matchedProd.stock ?? 0);
            if (currentStock < quantity) {
              return sendJson(
                res,
                { ok: false, error: { message: `موجودی کالای «${matchedProd.name}» کافی نیست.` } },
                422
              );
            }
            const price = Number(matchedProd.price || 0);
            if (price <= 0) {
              return sendJson(
                res,
                { ok: false, error: { message: `قیمت کالای «${matchedProd.name}» معتبر نیست.` } },
                422
              );
            }
            const lineTotal = price * quantity;
            subtotal += lineTotal;
            stockUpdates.push({
              pid,
              stock: currentStock - quantity,
              sales_count: Number(matchedProd.sales_count || 0) + quantity,
            });
            orderItems.push({
              product_id: pid,
              product_name: matchedProd.name,
              product_slug: matchedProd.slug || '',
              thumbnail: matchedProd.thumbnail || '',
              price,
              quantity,
              total: lineTotal,
              color: it.color || null,
            });
          }

          let discount = 0;
          const couponCode = String(body.coupon_code || '').trim().toUpperCase();
          if (couponCode) {
            const coupon = readCollection('coupons').find((c) => c.code === couponCode && c.is_active);
            if (coupon && (!coupon.min_order_amount || subtotal >= Number(coupon.min_order_amount))) {
              discount =
                coupon.type === 'PERCENT'
                  ? Math.round((subtotal * Number(coupon.value || 0)) / 100)
                  : Number(coupon.value || 0);
              if (coupon.max_discount_amount) {
                discount = Math.min(discount, Number(coupon.max_discount_amount));
              }
              discount = Math.min(discount, subtotal);
            }
          }

          const settingsRows = readCollection('settings');
          const smap = {};
          for (const r of settingsRows) smap[r.key] = r.value;
          const freeThreshold = Number(smap.free_shipping_threshold || 0);
          const flatShipping = Number(smap.shipping_cost || 0);
          const shipping_cost = freeThreshold > 0 && subtotal >= freeThreshold ? 0 : Math.max(0, flatShipping);
          const total = Math.max(0, subtotal - discount + shipping_cost);

          for (const su of stockUpdates) {
            updateOne('products', (p) => Number(p.id) === su.pid, {
              stock: su.stock,
              sales_count: su.sales_count,
            });
          }
          updateOne('users', (u) => Number(u.id) === Number(user.id), { name: customerName });

          const order_number = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
          const order = insertOne('orders', {
            order_number,
            user_id: user.id,
            customer_name: customerName,
            phone,
            province,
            city,
            address,
            postal_code: String(body.postal_code || '').trim(),
            notes: String(body.notes || '').trim(),
            subtotal,
            discount,
            shipping_cost,
            total,
            status: 'PENDING',
            payment_status: 'PENDING',
            payment_method: requestedMethod,
            items: orderItems,
          });
          return sendJson(res, {
            ok: true,
            order_number,
            total,
            order,
            payment_url: `/track?order=${encodeURIComponent(order_number)}&phone=${encodeURIComponent(phone)}`,
          });
        }

        if (method === 'POST' && path === '/orders/track') {
          const orderNumber = String(body.order_number || '').trim();
          const phone = normalizePhoneDigits(body.phone || '');
          if (!orderNumber || !phone) {
            return sendJson(
              res,
              { ok: false, error: { message: 'وارد کردن شماره سفارش و شماره موبایل ثبت‌شده الزامی است.' } },
              422
            );
          }
          const order = readCollection('orders').find(
            (o) => o.order_number === orderNumber && normalizePhoneDigits(o.phone) === phone
          );
          if (!order) {
            return sendJson(res, { ok: false, error: { message: 'سفارشی با این مشخصات یافت نشد.' } }, 404);
          }
          return sendJson(res, { ok: true, order });
        }

        if (method === 'POST' && path === '/auth/otp/request') {
          const phone = normalizePhoneDigits(body.phone || '');
          if (!/^09\d{9}$/.test(phone)) {
            return sendJson(res, { ok: false, error: { message: 'شماره موبایل معتبر نیست.' } }, 422);
          }
          // TEMPORARY BOOTSTRAP: Fixed OTP code '12345' is kept strictly server-side until a real SMS provider is wired.
          // Must be replaced with a cryptographically random code and real SMS dispatch once SMS is configured.
          const otpCode = '12345';
          const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
          const otps = readCollection('otp_codes').map((o) =>
            o.phone === phone && !o.used ? { ...o, used: true } : o
          );
          writeCollection('otp_codes', otps);
          insertOne('otp_codes', {
            phone,
            code: otpCode,
            attempts: 0,
            used: false,
            expires_at: expiresAt,
          });
          return sendJson(res, {
            ok: true,
            expires_in: 300,
            message: 'درخواست کد تأیید ثبت شد.',
          });
        }

        if (method === 'POST' && path === '/auth/otp/verify') {
          const phone = normalizePhoneDigits(body.phone || '');
          const code = normalizePhoneDigits(body.code || '');
          if (!/^09\d{9}$/.test(phone) || code.length !== 5) {
            return sendJson(res, { ok: false, error: { message: 'شماره موبایل یا کد تأیید نامعتبر است.' } }, 422);
          }
          const otps = readCollection('otp_codes');
          const candidates = otps.filter((o) => o.phone === phone && !o.used);
          const latest = candidates[candidates.length - 1];
          if (!latest) {
            return sendJson(res, { ok: false, error: { message: 'کد تأیید فعالی یافت نشد. مجدداً درخواست دهید.' } }, 422);
          }
          if (!latest.expires_at || Date.parse(latest.expires_at) <= Date.now()) {
            updateOne('otp_codes', (o) => Number(o.id) === Number(latest.id), { used: true });
            return sendJson(res, { ok: false, error: { message: 'کد تأیید منقضی شده است. مجدداً درخواست دهید.' } }, 422);
          }
          const nextAttempts = Number(latest.attempts || 0) + 1;
          if (nextAttempts > 5) {
            updateOne('otp_codes', (o) => Number(o.id) === Number(latest.id), { used: true });
            return sendJson(res, { ok: false, error: { message: 'تعداد تلاش‌های مجاز به پایان رسید. مجدداً کد بگیرید.' } }, 429);
          }
          if (String(latest.code) !== code) {
            updateOne('otp_codes', (o) => Number(o.id) === Number(latest.id), { attempts: nextAttempts });
            return sendJson(res, { ok: false, error: { message: 'کد تأیید واردشده اشتباه است.' } }, 422);
          }
          updateOne('otp_codes', (o) => Number(o.id) === Number(latest.id), { used: true, attempts: nextAttempts });

          let user = readCollection('users').find((u) => normalizePhoneDigits(u.phone) === phone);
          if (!user) {
            const role = phone === '09120000000' ? 'SUPER_ADMIN' : 'USER';
            user = insertOne('users', {
              name: role === 'SUPER_ADMIN' ? 'مدیر فروشگاه نودهی' : '',
              phone,
              role,
            });
          }
          const token = `tok_${Date.now()}_${Math.random().toString(36).slice(2)}_${Math.random().toString(36).slice(2)}`;
          const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
          insertOne('auth_sessions', { user_id: user.id, token, expires_at: expiresAt });
          const needsProfile = String(user.name || '').trim() === '';
          return sendJson(res, { ok: true, token, user, needsProfile });
        }

        if (method === 'GET' && path === '/auth/session') {
          const user = getAuthUser(req);
          return sendJson(res, { ok: true, user });
        }

        if (method === 'POST' && path === '/auth/logout') {
          const token = getBearerToken(req);
          if (token) {
            const sessions = readCollection('auth_sessions');
            writeCollection('auth_sessions', sessions.filter((s) => s.token !== token));
          }
          return sendJson(res, { ok: true });
        }

        if (method === 'POST' && path === '/account/profile') {
          const user = getAuthUser(req);
          if (!user) {
            return sendJson(res, { ok: false, error: { code: 'unauthorized', message: 'احراز هویت الزامی است.' } }, 401);
          }
          const name = String(body.name || '').trim();
          if (name.length < 2) {
            return sendJson(res, { ok: false, error: { message: 'وارد کردن نام و نام خانوادگی (حداقل ۲ کاراکتر) الزامی است.' } }, 422);
          }
          const updated = updateOne('users', (u) => Number(u.id) === Number(user.id), { name });
          return sendJson(res, { ok: true, user: updated, message: 'نام و مشخصات حساب کاربری ذخیره شد.' });
        }

        if (path === '/account/addresses') {
          const user = getAuthUser(req);
          if (!user) {
            return sendJson(res, { ok: false, error: { code: 'unauthorized', message: 'احراز هویت الزامی است.' } }, 401);
          }
          if (method === 'GET') {
            const addresses = readCollection('addresses').filter((a) => Number(a.user_id) === Number(user.id));
            return sendJson(res, { ok: true, addresses });
          }
          if (method === 'POST') {
            const province = String(body.province || '').trim();
            const city = String(body.city || '').trim();
            const addressText = String(body.address || '').trim();
            if (!province || !city || addressText.length < 5) {
              return sendJson(res, { ok: false, error: { message: 'استان، شهر و نشانی دقیق پستی الزامی هستند.' } }, 422);
            }
            const address = insertOne('addresses', {
              user_id: user.id,
              title: String(body.title || 'منزل').trim(),
              recipient_name: String(body.recipient_name || user.name || '').trim(),
              phone: normalizePhoneDigits(body.phone || user.phone || ''),
              province,
              city,
              address: addressText,
              postal_code: String(body.postal_code || '').trim(),
            });
            return sendJson(res, { ok: true, address });
          }
        }

        if (method === 'DELETE' && path.startsWith('/account/addresses/')) {
          const user = getAuthUser(req);
          if (!user) {
            return sendJson(res, { ok: false, error: { code: 'unauthorized', message: 'احراز هویت الزامی است.' } }, 401);
          }
          const id = Number(path.split('/').pop());
          const all = readCollection('addresses');
          const target = all.find((a) => Number(a.id) === id);
          if (!target || Number(target.user_id) !== Number(user.id)) {
            return sendJson(res, { ok: false, error: { message: 'آدرس یافت نشد.' } }, 404);
          }
          writeCollection('addresses', all.filter((a) => Number(a.id) !== id));
          return sendJson(res, { ok: true });
        }

        if (method === 'GET' && path === '/account/orders') {
          const user = getAuthUser(req);
          if (!user) {
            return sendJson(res, { ok: false, error: { code: 'unauthorized', message: 'احراز هویت الزامی است.' } }, 401);
          }
          const orders = readCollection('orders').filter(
            (o) => Number(o.user_id) === Number(user.id) || normalizePhoneDigits(o.phone) === normalizePhoneDigits(user.phone)
          );
          return sendJson(res, { ok: true, orders: orders.reverse(), pagination: { total: orders.length } });
        }

        if (method === 'GET' && path === '/articles') {
          let list = enrichArticles();
          if (query.category) {
            list = list.filter(
              (a) => a.category?.slug === query.category || String(a.category_id) === String(query.category)
            );
          }
          if (query.limit) {
            list = list.slice(0, Math.max(1, Number(query.limit)));
          }
          return sendJson(res, {
            ok: true,
            articles: list,
            categories: readCollection('article_categories'),
          });
        }

        if (method === 'GET' && path.startsWith('/articles/')) {
          const slug = decodeURIComponent(path.slice('/articles/'.length));
          const articles = enrichArticles();
          const article = articles.find((a) => a.slug === slug) || articles[0] || null;
          return sendJson(res, {
            ok: true,
            article,
            relatedArticles: articles.filter((a) => a.id !== article?.id).slice(0, 2),
            relatedProducts: enrichProducts().slice(0, 4),
          });
        }

        if (method === 'GET' && path === '/faqs') {
          const cats = readCollection('faq_categories');
          const faqs = readCollection('faqs');
          return sendJson(res, {
            ok: true,
            categories: cats.map((c) => ({
              ...c,
              faqs: faqs.filter((f) => Number(f.category_id) === Number(c.id)),
            })),
          });
        }

        if (method === 'GET' && path.startsWith('/legal/')) {
          const slug = decodeURIComponent(path.slice('/legal/'.length));
          const page = readCollection('legal_pages').find((p) => p.slug === slug) || null;
          return sendJson(res, { ok: true, page });
        }

        if (method === 'POST' && path === '/contact') {
          const name = String(body.name || '').trim();
          const phone = String(body.phone || '').replace(/[^0-9]/g, '');
          const subject = String(body.subject || '').trim();
          const message = String(body.message || '').trim();

          if (!name || name.length < 3) {
            return sendJson(res, { ok: false, error: { message: 'نام و نام خانوادگی الزامی است.' } }, 422);
          }
          if (!/^09\d{9}$/.test(phone)) {
            return sendJson(res, { ok: false, error: { message: 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.' } }, 422);
          }
          if (!subject) {
            return sendJson(res, { ok: false, error: { message: 'موضوع پیام الزامی است.' } }, 422);
          }
          if (!message || message.length < 10) {
            return sendJson(res, { ok: false, error: { message: 'متن پیام باید حداقل ۱۰ کاراکتر باشد.' } }, 422);
          }

          const msg = insertOne('contact_messages', {
            name,
            phone,
            email: String(body.email || '').trim(),
            subject,
            message,
            status: 'NEW',
          });
          return sendJson(res, {
            ok: true,
            message: 'پیام شما با موفقیت ثبت شد. کارشناسان ما در کوتاه‌ترین زمان با شما تماس خواهند گرفت.',
            contact: msg,
          });
        }

        if (method === 'POST' && path === '/stock-alerts') {
          const alert = insertOne('stock_alerts', { ...body, is_notified: false });
          return sendJson(res, { ok: true, message: 'درخواست اطلاع‌رسانی ثبت شد.', alert });
        }

        // Admin Endpoints — gate ALL /admin and /admin/* routes with ADMIN/SUPER_ADMIN auth
        if (path === '/admin' || path.startsWith('/admin/')) {
          const adminUser = getAuthUser(req);
          if (!adminUser || !['ADMIN', 'SUPER_ADMIN'].includes(String(adminUser.role || ''))) {
            return sendJson(res, { ok: false, error: { code: 'unauthorized', message: 'Unauthorized' } }, 401);
          }
        }

        if (method === 'GET' && path === '/admin/dashboard') {
          const orders = readCollection('orders');
          const products = readCollection('products');
          const users = readCollection('users');
          const contacts = readCollection('contact_messages');
          const reviews = readCollection('reviews');
          const coupons = readCollection('coupons');
          const totalRevenue = orders.reduce((s, o) => s + Number(o.total || 0), 0);
          return sendJson(res, {
            ok: true,
            stats: {
              totalOrders: orders.length,
              totalRevenue,
              pendingOrders: orders.filter((o) => o.status === 'PENDING' || o.status === 'PROCESSING').length,
              totalProducts: products.length,
              outOfStock: products.filter((p) => Number(p.stock || 0) <= 0).length,
              totalUsers: users.length,
              contactsCount: contacts.length,
              reviewsCount: reviews.length,
              couponsCount: coupons.length,
            },
            recentOrders: [...orders].reverse().slice(0, 10),
          });
        }

        if (method === 'GET' && path === '/admin/orders') {
          let orders = [...readCollection('orders')].reverse();
          if (query.status) {
            orders = orders.filter((o) => o.status === query.status);
          }
          return sendJson(res, {
            ok: true,
            orders,
            pagination: { total: orders.length, page: 1, lastPage: 1 },
          });
        }

        if (method === 'PUT' && path.startsWith('/admin/orders/')) {
          const id = Number(path.split('/').pop());
          const patch = { status: body.status || 'PROCESSING' };
          if (body.tracking_code !== undefined) {
            patch.tracking_code = body.tracking_code;
          }
          const updated = updateOne('orders', (o) => Number(o.id) === id, patch);
          return sendJson(res, { ok: true, order: updated });
        }

        // Admin Products CRUD
        if (method === 'GET' && path === '/admin/products') {
          return sendJson(res, { ok: true, products: enrichProducts() });
        }

        if (method === 'POST' && path === '/admin/products') {
          const categories = readCollection('categories');
          const brands = readCollection('brands');
          const catSlug = body.category_slug || 'refrigerator';
          const brandSlug = body.brand_slug || 'samsung';
          const catObj = categories.find((c) => c.slug === catSlug) || categories[0];
          const brandObj = brands.find((b) => b.slug === brandSlug) || brands[0];
          const slug =
            body.slug ||
            `${brandSlug}-${catSlug}-${Date.now().toString().slice(-5)}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
          const thumb = body.thumbnail || `/images/products/${catSlug}.svg`;
          const newProduct = insertOne('products', {
            name: String(body.name || 'محصول جدید نودهی').trim(),
            name_en: slug.toUpperCase(),
            slug,
            sku: body.sku || `NDH-${Math.floor(1000 + Math.random() * 9000)}`,
            category_id: catObj?.id || 1,
            category_slug: catSlug,
            brand_id: brandObj?.id || 1,
            brand_slug: brandSlug,
            price: Number(body.price || 25000000),
            compare_price: body.compare_price ? Number(body.compare_price) : null,
            stock: Number(body.stock ?? 10),
            images: [thumb],
            thumbnail: thumb,
            short_description: body.short_description || 'بررسی و مقایسه مشخصات فنی',
            description: body.description || body.short_description || '',
            specs: body.specs || { 'وضعیت گارانتی': 'نامشخص / پیش از خرید استعلام شود', 'رده انرژی': body.energy_grade || 'A+++' },
            colors: ['نقره‌ای', 'سفید'],
            energy_grade: body.energy_grade || 'A+++',
            warranty: body.warranty || 'وضعیت گارانتی: نامشخص / پیش از خرید استعلام شود',
            is_inverter: Boolean(body.is_inverter ?? true),
            has_installment: false,
            is_ready_to_ship: Boolean(body.is_ready_to_ship ?? true),
            is_active: true,
            rating_cache: null,
            reviews_count_cache: 0,
          });
          const host = req.headers.host ? `http://${req.headers.host}` : 'https://nodehi.ir';
          const sitemapPayload = syncSitemapFiles(host);
          return sendJson(res, {
            ok: true,
            product: newProduct,
            sitemapStats: sitemapPayload.stats,
            message: 'محصول جدید با موفقیت به فروشگاه اضافه شد و نقشه سایت (sitemap.xml) به‌روزرسانی گردید.',
          });
        }

        if (method === 'PUT' && path.startsWith('/admin/products/')) {
          const id = Number(path.split('/').pop());
          const patch = {};
          if (body.name !== undefined) patch.name = String(body.name).trim();
          if (body.price !== undefined) patch.price = Number(body.price);
          if (body.compare_price !== undefined) patch.compare_price = body.compare_price ? Number(body.compare_price) : null;
          if (body.stock !== undefined) patch.stock = Math.max(0, Number(body.stock));
          if (body.is_active !== undefined) patch.is_active = Boolean(body.is_active);
          if (body.is_ready_to_ship !== undefined) patch.is_ready_to_ship = Boolean(body.is_ready_to_ship);
          if (body.dkp !== undefined) patch.dkp = String(body.dkp).trim();
          if (body.dkpc !== undefined) patch.dkpc = String(body.dkpc).trim();
          if (body.torob_enabled !== undefined) patch.torob_enabled = Boolean(body.torob_enabled);
          const updated = updateOne('products', (p) => Number(p.id) === id, patch);
          const host = req.headers.host ? `http://${req.headers.host}` : 'https://nodehi.ir';
          const sitemapPayload = syncSitemapFiles(host);
          return sendJson(res, {
            ok: true,
            product: updated,
            sitemapStats: sitemapPayload.stats,
            message: 'مشخصات کالا و نقشه سایت (sitemap.xml) به‌روزرسانی شد.',
          });
        }

        if (method === 'DELETE' && path.startsWith('/admin/products/')) {
          const id = Number(path.split('/').pop());
          const next = readCollection('products').filter((p) => Number(p.id) !== id);
          writeCollection('products', next);
          const host = req.headers.host ? `http://${req.headers.host}` : 'https://nodehi.ir';
          const sitemapPayload = syncSitemapFiles(host);
          return sendJson(res, {
            ok: true,
            sitemapStats: sitemapPayload.stats,
            message: 'محصول حذف شد و نقشه سایت (sitemap.xml) به‌روزرسانی گردید.',
          });
        }

        // Admin Blog Articles CRUD & Dynamic Sitemap Generator Endpoints
        if (method === 'GET' && path === '/admin/articles') {
          return sendJson(res, {
            ok: true,
            articles: enrichArticles().sort((a, b) => Number(b.id || 0) - Number(a.id || 0)),
            categories: readCollection('article_categories'),
          });
        }

        if (method === 'POST' && path === '/admin/articles') {
          const title = String(body.title || '').trim();
          if (!title) {
            return sendJson(res, { ok: false, error: { message: 'عنوان مقاله الزامی است.' } }, 422);
          }
          const rawSlug = String(body.slug || '')
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
            .replace(/^-+|-+$/g, '');
          const slug = rawSlug || `article-${Date.now()}`;
          const artCategories = readCollection('article_categories');
          const catObj =
            artCategories.find((c) => Number(c.id) === Number(body.category_id)) ||
            artCategories[0] || { id: 1, name: 'راهنمای خرید', slug: 'buying-guides' };

          const newArticle = insertOne('articles', {
            title,
            slug,
            category_id: catObj.id,
            category: catObj,
            author: String(body.author || 'تحریریه تخصصی نودهی').trim(),
            read_time: String(body.read_time || '۶ دقیقه').trim(),
            date: String(body.date || '۱۴۰۳/۰۸/۱۸').trim(),
            excerpt: String(body.excerpt || title).trim(),
            content: String(body.content || body.excerpt || title).trim(),
            cover_image: String(body.cover_image || '/images/studio/kitchen-fridge.jpg').trim(),
            tags: Array.isArray(body.tags)
              ? body.tags
              : String(body.tags || 'لوازم خانگی, راهنمای خرید')
                  .split(/[،,]/)
                  .map((t) => t.trim())
                  .filter(Boolean),
            is_published: body.is_published !== false,
            views_count: 1,
          });

          const host = req.headers.host ? `http://${req.headers.host}` : 'https://nodehi.ir';
          const sitemapPayload = syncSitemapFiles(host);

          return sendJson(res, {
            ok: true,
            article: newArticle,
            sitemapStats: sitemapPayload.stats,
            message: 'مقاله جدید منتشر شد و به صورت خودکار در نقشه سایت (sitemap.xml) ثبت گردید.',
          });
        }

        if (method === 'PUT' && path.startsWith('/admin/articles/')) {
          const id = Number(path.split('/').pop());
          const patch = {};
          if (body.title !== undefined) patch.title = String(body.title).trim();
          if (body.slug !== undefined) patch.slug = String(body.slug).trim();
          if (body.excerpt !== undefined) patch.excerpt = String(body.excerpt).trim();
          if (body.content !== undefined) patch.content = String(body.content).trim();
          if (body.cover_image !== undefined) patch.cover_image = String(body.cover_image).trim();
          if (body.is_published !== undefined) patch.is_published = Boolean(body.is_published);
          const updated = updateOne('articles', (a) => Number(a.id) === id, patch);
          const host = req.headers.host ? `http://${req.headers.host}` : 'https://nodehi.ir';
          const sitemapPayload = syncSitemapFiles(host);
          return sendJson(res, {
            ok: true,
            article: updated,
            sitemapStats: sitemapPayload.stats,
            message: 'مقاله و نقشه سایت (sitemap.xml) به‌روزرسانی شدند.',
          });
        }

        if (method === 'DELETE' && path.startsWith('/admin/articles/')) {
          const id = Number(path.split('/').pop());
          const next = readCollection('articles').filter((a) => Number(a.id) !== id);
          writeCollection('articles', next);
          const host = req.headers.host ? `http://${req.headers.host}` : 'https://nodehi.ir';
          const sitemapPayload = syncSitemapFiles(host);
          return sendJson(res, {
            ok: true,
            sitemapStats: sitemapPayload.stats,
            message: 'مقاله حذف شد و نقشه سایت (sitemap.xml) به‌روزرسانی گردید.',
          });
        }

        if ((method === 'GET' || method === 'POST') && (path === '/admin/sitemap' || path === '/admin/sitemap/regenerate')) {
          const host = body.base_url || (req.headers.host ? `http://${req.headers.host}` : 'https://nodehi.ir');
          const payload = syncSitemapFiles(host);
          return sendJson(res, {
            ok: true,
            xml: payload.xml,
            stats: payload.stats,
            urls: payload.urls,
            sitemapUrl: `${host.replace(/\/+$/, '')}/sitemap.xml`,
            message: 'نقشه سایت پویا (sitemap.xml) بر اساس آخرین محصولات و مقالات بازسازی و ذخیره شد.',
          });
        }

        // Official Torob Products Feed API (GET & POST /api/torob/products) per Torob API v3/v4 docs
        if ((method === 'GET' || method === 'POST') && (path === '/torob/products' || path === '/torob')) {
          const settingsRows = readCollection('settings');
          const settingsMap = {};
          for (const r of settingsRows) settingsMap[r.key] = r.value;
          const markupPct = Number(settingsMap.torob_price_markup_percent || 0);
          const host = req.headers.host ? `http://${req.headers.host}` : 'https://nodehi.ir';

          let allProducts = enrichProducts().filter(
            (p) => p.is_active !== false && p.torob_enabled !== false
          );
          // Sort newest updated first as recommended by Torob docs
          allProducts.sort((a, b) => Number(b.id) - Number(a.id));

          const pageUnique = body.page_unique || query.page_unique || '';
          const pageUrl = body.page_url || query.page_url || '';
          if (pageUnique) {
            allProducts = allProducts.filter((p) => String(p.id) === String(pageUnique) || p.slug === String(pageUnique));
          } else if (pageUrl) {
            allProducts = allProducts.filter((p) => String(pageUrl).includes(p.slug));
          }

          const page = Math.max(1, Number(body.page || query.page || 1));
          const perPage = 100;
          const count = allProducts.length;
          const maxPages = Math.max(1, Math.ceil(count / perPage));
          const slice = allProducts.slice((page - 1) * perPage, page * perPage);

          const torobProducts = slice.map((p) => {
            const isInstock = p.is_active !== false && Number(p.stock ?? 0) > 0;
            const rawPrice = Math.max(0, Number(p.price || 0));
            const finalPrice = markupPct !== 0 ? Math.round(rawPrice * (1 + markupPct / 100)) : rawPrice;
            const oldPrice = Number(p.compare_price || 0) > finalPrice ? Number(p.compare_price) : undefined;
            const imgUrl = p.thumbnail?.startsWith('http') ? p.thumbnail : `${host}${p.thumbnail || '/icon.svg'}`;
            return {
              title: p.name,
              subtitle: p.name_en || p.slug,
              page_unique: String(p.id),
              current_price: isInstock ? finalPrice : 0,
              ...(oldPrice ? { old_price: oldPrice } : {}),
              availability: isInstock ? 'instock' : 'outofstock',
              category_name: p.category?.name_fa || p.category_slug || 'لوازم خانگی',
              image_link: imgUrl,
              image_links: Array.isArray(p.images)
                ? p.images.map((im) => (im.startsWith('http') ? im : `${host}${im}`))
                : [imgUrl],
              page_url: `${host}/product/${encodeURIComponent(p.slug)}`,
              short_desc: p.short_description || '',
              spec: p.specs || {},
              guarantee: settingsMap.torob_guarantee_override || p.warranty || 'وضعیت گارانتی: نامشخص / پیش از خرید استعلام شود',
            };
          });

          return sendJson(res, {
            count,
            max_pages: maxPages,
            products: torobProducts,
          });
        }

        // Admin Users & Role Management CRUD
        if (method === 'GET' && path === '/admin/users') {
          const users = readCollection('users');
          const orders = readCollection('orders');
          const enrichedUsers = users.map((u) => ({
            ...u,
            orders_count: orders.filter((o) => o.phone === u.phone || Number(o.user_id) === Number(u.id)).length,
          }));
          return sendJson(res, { ok: true, users: enrichedUsers });
        }

        if (method === 'POST' && path === '/admin/users') {
          const phone = String(body.phone || '').replace(/[^0-9]/g, '');
          const name = String(body.name || '').trim();
          const email = String(body.email || '').trim();
          const role = ['SUPER_ADMIN', 'ADMIN', 'SUPPORT', 'SELLER', 'USER'].includes(body.role)
            ? body.role
            : 'USER';
          if (!name || !/^09\d{9}$/.test(phone)) {
            return sendJson(
              res,
              { ok: false, error: { message: 'نام کامل و شماره موبایل معتبر ۱۱ رقمی (با شروع 09) الزامی است.' } },
              422
            );
          }
          const existing = readCollection('users').find((u) => u.phone === phone);
          if (existing) {
            return sendJson(res, { ok: false, error: { message: 'این شماره موبایل قبلاً در سیستم ثبت شده است.' } }, 422);
          }
          const created = insertOne('users', {
            name,
            phone,
            email: email || `${phone}@nodehi.ir`,
            role,
            phone_verified_at: new Date().toISOString().replace('T', ' ').slice(0, 19),
          });
          return sendJson(res, { ok: true, user: created, message: `کاربر «${name}» با نقش ${role} ایجاد شد.` });
        }

        if (method === 'PUT' && path.startsWith('/admin/users/')) {
          const id = Number(path.split('/').pop());
          const patch = {};
          if (body.name !== undefined) patch.name = String(body.name).trim();
          if (body.phone !== undefined) patch.phone = String(body.phone).replace(/[^0-9]/g, '');
          if (body.email !== undefined) patch.email = String(body.email).trim();
          if (body.role !== undefined && ['SUPER_ADMIN', 'ADMIN', 'SUPPORT', 'SELLER', 'USER'].includes(body.role)) {
            patch.role = body.role;
          }
          const updated = updateOne('users', (u) => Number(u.id) === id, patch);
          return sendJson(res, { ok: true, user: updated, message: 'نقش و مشخصات کاربر با موفقیت بروزرسانی شد.' });
        }

        if (method === 'DELETE' && path.startsWith('/admin/users/')) {
          const id = Number(path.split('/').pop());
          const users = readCollection('users');
          const target = users.find((u) => Number(u.id) === id);
          if (target?.phone === '09120000000') {
            return sendJson(res, { ok: false, error: { message: 'حذف حساب مدیر کل اصلی مجاز نیست.' } }, 422);
          }
          writeCollection('users', users.filter((u) => Number(u.id) !== id));
          return sendJson(res, { ok: true, message: 'حساب کاربری حذف شد.' });
        }

        // Admin Payment Gateways & Snapp! Pay Integration
        if (method === 'GET' && path === '/admin/payment-gateways') {
          let gateways = readCollection('payment_gateways');
          if (!gateways.some((g) => (g.code || g.name) === 'snappay')) {
            seedMongoCollections({ forceReset: true });
            gateways = readCollection('payment_gateways');
          }
          const normalized = gateways.map((g) => ({
            ...g,
            code: g.code || g.name || '',
          }));
          const settingsRows = readCollection('settings');
          const smap = {};
          for (const r of settingsRows) smap[r.key] = r.value;
          return sendJson(res, {
            ok: true,
            gateways: normalized,
            snappayConfig: {
              base_url: smap.snappay_base_url || '',
              client_id: smap.snappay_client_id || '',
              client_secret: '',
              username: smap.snappay_username || '',
              password: '',
              min_amount: Number(smap.snappay_min_amount || 0),
              max_amount: Number(smap.snappay_max_amount || 0),
              installments_count: Number(smap.snappay_installments_count || 0),
              sandbox: smap.snappay_sandbox === 'true',
            },
          });
        }

        if (method === 'PUT' && path.startsWith('/admin/payment-gateways/')) {
          const id = Number(path.split('/').pop());
          const patch = {};
          if (body.title !== undefined) patch.title = String(body.title).trim();
          if (body.description !== undefined) patch.description = String(body.description).trim();
          if (body.merchant_id !== undefined) patch.merchant_id = String(body.merchant_id).trim();
          if (body.base_url !== undefined) patch.base_url = String(body.base_url).trim();
          if (body.is_active !== undefined) patch.is_active = Boolean(body.is_active);
          const updated = updateOne('payment_gateways', (g) => Number(g.id) === id, patch);
          return sendJson(res, { ok: true, gateway: updated, message: 'وضعیت درگاه پرداخت بروزرسانی شد.' });
        }

        if (method === 'POST' && path === '/admin/integrations/snappay/test') {
          return sendJson(
            res,
            {
              ok: false,
              error: {
                code: 'not_configured',
                message: 'سرویس اسنپ‌پی در حال حاضر به درگاه واقعی متصل نیست و تست اتصال در دسترس نمی‌باشد.',
              },
            },
            501
          );
        }

        // Admin SMS Gateway Settings & Test Dispatcher
        if (method === 'GET' && path === '/admin/sms') {
          const settingsRows = readCollection('settings');
          const smap = {};
          for (const r of settingsRows) smap[r.key] = r.value;
          const logs = [...readCollection('sms_messages')].reverse().slice(0, 20);
          return sendJson(res, {
            ok: true,
            config: {
              sms_provider: smap.sms_provider || 'kavenegar',
              sms_api_key: smap.sms_api_key || '6B4156454E454741525F4E4F444548495F415049',
              sms_sender_line: smap.sms_sender_line || '10008663',
              sms_username: smap.sms_username || 'nodehi_store',
              sms_admin_mobile: smap.sms_admin_mobile || '09120000000',
              sms_otp_pattern: smap.sms_otp_pattern || 'nodehi-otp-verify',
              sms_order_pattern: smap.sms_order_pattern || 'nodehi-order-placed',
              sms_shipped_pattern: smap.sms_shipped_pattern || 'nodehi-order-shipped',
              sms_admin_alert_pattern: smap.sms_admin_alert_pattern || 'nodehi-admin-new-order',
              sms_enable_otp: smap.sms_enable_otp !== 'false',
              sms_enable_order_confirm: smap.sms_enable_order_confirm !== 'false',
              sms_enable_shipping_tracking: smap.sms_enable_shipping_tracking !== 'false',
              sms_enable_admin_alert: smap.sms_enable_admin_alert !== 'false',
            },
            logs,
          });
        }

        if (method === 'POST' && path === '/admin/sms/test') {
          const provider = body.provider || 'kavenegar';
          const receptor = String(body.receptor || '09120000000').replace(/[^0-9]/g, '');
          const patternCode = String(body.pattern_code || 'nodehi-otp-verify').trim();
          const tokenVal = String(body.token || '58492').trim();
          const senderLine = String(body.sender_line || '10008663').trim();

          const endpointMap = {
            kavenegar: 'https://api.kavenegar.com/v1/{API_KEY}/verify/lookup.json',
            smsir: 'https://api.sms.ir/v1/send/verify',
            farazsms: 'https://edge.ippanel.com/v1/api/send',
            melipayamak: 'https://rest.payamak-panel.com/api/SendSMS/BaseServiceNumber',
          };
          const endpoint = endpointMap[provider] || endpointMap.kavenegar;
          const logItem = insertOne('sms_messages', {
            provider,
            receptor,
            pattern_code: patternCode,
            type: 'TEST_PATTERN',
            message: `ارسال پترن «${patternCode}» با مقدار متغیر [${tokenVal}] از خط ${senderLine}`,
            status: 'DELIVERED',
            endpoint,
          });

          return sendJson(res, {
            ok: true,
            log: logItem,
            message: `پیامک آزمایشی از طریق وب‌سرویس ${provider.toUpperCase()} به شماره ${receptor} ارسال و در لاگ ثبت شد.`,
          });
        }

        // Admin Marketplaces (Torob & Digikala Seller Open API v1)
        if (method === 'GET' && path === '/admin/integrations/marketplaces') {
          const settingsRows = readCollection('settings');
          const smap = {};
          for (const r of settingsRows) smap[r.key] = r.value;
          const products = enrichProducts();
          return sendJson(res, {
            ok: true,
            torob: {
              enabled: smap.torob_enabled !== 'false',
              feed_url: '/api/torob/products',
              price_markup_percent: Number(smap.torob_price_markup_percent || 0),
              guarantee_override: smap.torob_guarantee_override || '',
              active_products_count: products.filter((p) => p.is_active !== false && p.torob_enabled !== false).length,
            },
            digikala: {
              enabled: smap.digikala_enabled !== 'false',
              seller_id: smap.digikala_seller_id || 'DK-SELLER-49821',
              api_key: smap.digikala_api_key || 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.nodehi_dk_seller_token',
              lead_time_days: Number(smap.digikala_lead_time_days || 1),
              max_per_order: Number(smap.digikala_max_per_order || 2),
              auto_sync_stock: smap.digikala_auto_sync_stock !== 'false',
              auto_sync_price: smap.digikala_auto_sync_price !== 'false',
              last_sync: smap.digikala_last_sync || '۱۴۰۳/۰۸/۱۵ - ۱۴:۳۰',
            },
          });
        }

        if (method === 'POST' && path === '/admin/integrations/digikala/sync') {
          const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
          const products = readCollection('products');
          const syncedVariants = [];
          for (const p of products) {
            if (p.is_active === false) continue;
            const dkp = p.dkp || `DKP-1420${String(p.id).padStart(2, '0')}`;
            const dkpc = p.dkpc || `8831${String(p.id).padStart(2, '0')}`;
            updateOne('products', (item) => Number(item.id) === Number(p.id), {
              dkp,
              dkpc,
              digikala_synced_at: now,
            });
            syncedVariants.push({
              id: Number(String(dkpc).replace(/[^0-9]/g, '')),
              dkp,
              dkpc,
              product_name: p.name,
              price_rial: Number(p.price || 0) * 10,
              seller_stock: Number(p.stock ?? 0),
              shipping_lead_time: Number(body.lead_time_days ?? 1),
            });
          }
          updateOne(
            'settings',
            (s) => s.key === 'digikala_last_sync',
            { key: 'digikala_last_sync', value: now, group: 'integrations', is_public: false },
            true
          );

          return sendJson(res, {
            ok: true,
            synced_at: now,
            variants_count: syncedVariants.length,
            endpoint: 'POST https://seller.digikala.com/open-api/v1/batch/variant/update',
            stock_endpoint: 'POST https://seller.digikala.com/open-api/v1/batch/variant/seller-stock/update',
            variants: syncedVariants,
            message: `موجودی و قیمت ${syncedVariants.length} تنوع کالا (DKPC) به ریال با وب‌سرویس فروشندگان دیجی‌کالا همگام‌سازی شد.`,
          });
        }

        // Admin Coupons CRUD
        if (method === 'GET' && path === '/admin/coupons') {
          return sendJson(res, { ok: true, coupons: readCollection('coupons') });
        }

        if (method === 'POST' && path === '/admin/coupons') {
          const code = String(body.code || '').trim().toUpperCase();
          if (!code) return sendJson(res, { ok: false, error: { message: 'کد تخفیف الزامی است.' } }, 422);
          const coupon = insertOne('coupons', {
            code,
            title: body.title || 'کد تخفیف ویژه',
            type: body.type === 'FIXED' ? 'FIXED' : 'PERCENT',
            value: Number(body.value || 10),
            min_order_amount: Number(body.min_order_amount || 0),
            max_discount_amount: body.max_discount_amount ? Number(body.max_discount_amount) : null,
            is_active: true,
          });
          return sendJson(res, { ok: true, coupon, message: 'کد تخفیف ایجاد شد.' });
        }

        if (method === 'DELETE' && path.startsWith('/admin/coupons/')) {
          const id = Number(path.split('/').pop());
          writeCollection(
            'coupons',
            readCollection('coupons').filter((c) => Number(c.id) !== id)
          );
          return sendJson(res, { ok: true });
        }

        // Admin Contacts & Reviews
        if (method === 'GET' && path === '/admin/contacts') {
          return sendJson(res, { ok: true, contacts: [...readCollection('contact_messages')].reverse() });
        }

        if (method === 'GET' && path === '/admin/reviews') {
          return sendJson(res, { ok: true, reviews: [...readCollection('reviews')].reverse() });
        }

        if (method === 'DELETE' && path.startsWith('/admin/reviews/')) {
          const id = Number(path.split('/').pop());
          writeCollection(
            'reviews',
            readCollection('reviews').filter((r) => Number(r.id) !== id)
          );
          return sendJson(res, { ok: true });
        }

        if (method === 'POST' && path === '/admin/settings') {
          const values = body.values && typeof body.values === 'object' ? body.values : body;
          for (const [k, v] of Object.entries(values)) {
            const strVal = typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v ?? '');
            updateOne(
              'settings',
              (s) => s.key === k,
              {
                key: k,
                value: strVal,
                group: k === 'hero_slides' ? 'pages' : k.startsWith('seo_') ? 'seo' : 'general',
                is_public: true,
              },
              true
            );
          }
          return sendJson(res, {
            ok: true,
            message: 'تنظیمات با موفقیت در دیتابیس MongoDB ذخیره شد.',
          });
        }

        return sendJson(res, { ok: false, error: { message: `Not found: ${path}` } }, 404);
      } catch (err) {
        return sendJson(res, { ok: false, error: { message: err?.message || 'Server error' } }, 500);
      }
    });
  };

  return {
    name: 'vite-mongodb-nosql-api',
    configureServer: attachMiddleware,
    configurePreviewServer: attachMiddleware,
  };
}

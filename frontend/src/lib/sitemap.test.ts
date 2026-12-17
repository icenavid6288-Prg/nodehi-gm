import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDynamicSitemapXml, formatSitemapDate, escapeXml } from './sitemap.ts';

test('formatSitemapDate normalizes SQL/ISO timestamps into YYYY-MM-DD', () => {
  assert.equal(formatSitemapDate('2026-11-07 14:22:10'), '2026-11-07');
  assert.equal(formatSitemapDate('2026-10-15T09:30:00.000Z'), '2026-10-15');
  assert.equal(formatSitemapDate(undefined, '2026-11-01'), '2026-11-01');
});

test('escapeXml safely escapes special characters in URLs and titles', () => {
  assert.equal(escapeXml('A & B <C> "D" \'E\''), 'A &amp; B &lt;C&gt; &quot;D&quot; &apos;E&apos;');
});

test('buildDynamicSitemapXml normalizes public images, deduplicates product photos, resolves canonical slugs, and omits empty categories', () => {
  const initialProducts = [
    {
      id: 1,
      slug: 'samsung-side-by-side-rs68',
      name: 'یخچال ساید بای ساید سامسونگ مدل RS68',
      thumbnail: '/src/assets/images/hero_modern_kitchen_1794039281589.jpg',
      is_active: true,
      updated_at: '2026-11-05 10:00:00',
    },
    {
      id: 2,
      slug: 'lg-washer-f4v5',
      name: 'ماشین لباسشویی ۸ کیلویی ال‌جی مدل F4V5',
      thumbnail: '/src/assets/images/hero_modern_kitchen_1794039281589.jpg',
      is_active: true,
      updated_at: '2026-11-05 11:00:00',
    },
  ];
  const initialArticles = [
    {
      id: 1,
      slug: 'refrigerator-buying-guide',
      title: 'راهنمای جامع خرید یخچال فریزر',
      cover_image: '/images/studio/kitchen-fridge.jpg',
      is_published: true,
      updated_at: '2026-11-04 12:00:00',
    },
  ];

  const firstBuild = buildDynamicSitemapXml({
    baseUrl: 'https://noudalife.ir',
    products: initialProducts,
    articles: initialArticles,
    categories: [
      { slug: 'refrigerator', name_fa: 'یخچال و فریزر', products_count: 2 },
      { slug: 'oven', name_fa: 'فر، هود و اجاق گاز', products_count: 0 },
    ],
    brands: [{ slug: 'samsung', name: 'سامسونگ', products_count: 1 }],
    now: '2026-11-05',
  });

  assert.equal(firstBuild.stats.productsCount, 2);
  assert.equal(firstBuild.stats.articlesCount, 1);
  assert.equal(firstBuild.stats.categoriesCount, 1);
  assert.ok(firstBuild.xml.includes('<loc>https://noudalife.ir/faq</loc>'));
  assert.ok(firstBuild.xml.includes('<loc>https://noudalife.ir/guides</loc>'));
  assert.ok(firstBuild.xml.includes('<loc>https://noudalife.ir/contact</loc>'));
  assert.ok(firstBuild.xml.includes('<loc>https://noudalife.ir/legal/terms</loc>'));
  assert.ok(firstBuild.xml.includes('<loc>https://noudalife.ir/legal/warranty</loc>'));
  // Canonical product slug resolution
  assert.ok(firstBuild.xml.includes('<loc>https://noudalife.ir/product/samsung-side-by-side-rs68-30ft</loc>'));
  assert.ok(firstBuild.xml.includes('<loc>https://noudalife.ir/product/lg-washing-machine-f4v5-8kg</loc>'));
  // Empty category omitted
  assert.ok(!firstBuild.xml.includes('category=oven'));
  // No /src/assets/ paths emitted; normalized studio image emitted once for products
  assert.ok(!firstBuild.xml.includes('/src/assets/'));
  const productImageMatches = firstBuild.urls.filter((u) => u.type === 'product' && u.imageLoc);
  assert.equal(productImageMatches.length, 1);
  assert.equal(productImageMatches[0].imageLoc, 'https://noudalife.ir/images/studio/kitchen-fridge.jpg');

  // Simulate adding a new product and a new blog post
  const updatedProducts = [
    ...initialProducts,
    {
      id: 3,
      slug: 'bosch-dishwasher-series-8-new',
      name: 'ماشین ظرفشویی بوش سری ۸ جدید',
      thumbnail: '/images/products/dishwasher.svg',
      is_active: true,
      updated_at: '2026-11-07 15:30:00',
    },
    {
      id: 4,
      slug: 'hidden-inactive-product',
      name: 'محصول غیرفعال',
      is_active: false,
    },
  ];

  const updatedArticles = [
    ...initialArticles,
    {
      id: 2,
      slug: 'energy-saving-tips-2026',
      title: '۱۰ راهکار کاهش مصرف برق لوازم خانگی',
      cover_image: '/images/studio/laundry-washer.jpg',
      is_published: true,
      updated_at: '2026-11-07 16:00:00',
    },
    {
      id: 3,
      slug: 'unpublished-draft-post',
      title: 'پیش‌نویس منتشرنشده',
      is_published: false,
    },
  ];

  const secondBuild = buildDynamicSitemapXml({
    baseUrl: 'https://noudalife.ir',
    products: updatedProducts,
    articles: updatedArticles,
    categories: [{ slug: 'refrigerator', name_fa: 'یخچال و فریزر', products_count: 2 }],
    brands: [{ slug: 'samsung', name: 'سامسونگ', products_count: 1 }],
    now: '2026-11-07',
  });

  assert.equal(secondBuild.stats.productsCount, 3);
  assert.equal(secondBuild.stats.articlesCount, 2);
  assert.equal(secondBuild.stats.totalUrls, firstBuild.stats.totalUrls + 2);
  assert.equal(secondBuild.stats.lastModified, '2026-11-07');
  assert.ok(secondBuild.xml.includes('<loc>https://noudalife.ir/product/bosch-dishwasher-series-8-new</loc>'));
  assert.ok(secondBuild.xml.includes('<loc>https://noudalife.ir/blog/energy-saving-tips-2026</loc>'));
  assert.ok(!secondBuild.xml.includes('hidden-inactive-product'));
  assert.ok(!secondBuild.xml.includes('unpublished-draft-post'));
  assert.ok(!secondBuild.xml.includes('/images/products/dishwasher.svg'));
});

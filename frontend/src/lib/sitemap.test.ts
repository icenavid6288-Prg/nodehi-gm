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

test('buildDynamicSitemapXml automatically reflects newly added products and blog posts', () => {
  const initialProducts = [
    {
      id: 1,
      slug: 'samsung-side-by-side-rs68',
      name: 'یخچال ساید بای ساید سامسونگ مدل RS68',
      thumbnail: '/images/products/refrigerator.svg',
      is_active: true,
      updated_at: '2026-11-05 10:00:00',
    },
  ];
  const initialArticles = [
    {
      id: 1,
      slug: 'refrigerator-buying-guide',
      title: 'راهنمای جامع خرید یخچال فریزر',
      cover_image: '/images/slides/slide-refrigerator.svg',
      is_published: true,
      updated_at: '2026-11-04 12:00:00',
    },
  ];

  const firstBuild = buildDynamicSitemapXml({
    baseUrl: 'https://nodehi.ir',
    products: initialProducts,
    articles: initialArticles,
    categories: [{ slug: 'refrigerator', name_fa: 'یخچال و فریزر' }],
    brands: [{ slug: 'samsung', name: 'سامسونگ' }],
    now: '2026-11-05',
  });

  assert.equal(firstBuild.stats.productsCount, 1);
  assert.equal(firstBuild.stats.articlesCount, 1);
  assert.ok(firstBuild.xml.includes('<loc>https://nodehi.ir/faq</loc>'));
  assert.ok(firstBuild.xml.includes('<loc>https://nodehi.ir/guides</loc>'));
  assert.ok(firstBuild.xml.includes('<loc>https://nodehi.ir/contact</loc>'));
  assert.ok(firstBuild.xml.includes('<loc>https://nodehi.ir/legal/terms</loc>'));
  assert.ok(firstBuild.xml.includes('<loc>https://nodehi.ir/legal/warranty</loc>'));
  assert.ok(firstBuild.xml.includes('<loc>https://nodehi.ir/product/samsung-side-by-side-rs68</loc>'));
  assert.ok(firstBuild.xml.includes('<loc>https://nodehi.ir/blog/refrigerator-buying-guide</loc>'));
  assert.ok(firstBuild.xml.includes('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'));

  // Simulate adding a new product and a new blog post
  const updatedProducts = [
    ...initialProducts,
    {
      id: 2,
      slug: 'bosch-dishwasher-series-8-new',
      name: 'ماشین ظرفشویی بوش سری ۸ جدید',
      thumbnail: '/images/products/dishwasher.svg',
      is_active: true,
      updated_at: '2026-11-07 15:30:00',
    },
    {
      id: 3,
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
      cover_image: '/images/slides/slide-washer.svg',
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
    baseUrl: 'https://nodehi.ir',
    products: updatedProducts,
    articles: updatedArticles,
    categories: [{ slug: 'refrigerator', name_fa: 'یخچال و فریزر' }],
    brands: [{ slug: 'samsung', name: 'سامسونگ' }],
    now: '2026-11-07',
  });

  assert.equal(secondBuild.stats.productsCount, 2);
  assert.equal(secondBuild.stats.articlesCount, 2);
  assert.equal(secondBuild.stats.totalUrls, firstBuild.stats.totalUrls + 2);
  assert.equal(secondBuild.stats.lastModified, '2026-11-07');
  assert.ok(secondBuild.xml.includes('<loc>https://nodehi.ir/product/bosch-dishwasher-series-8-new</loc>'));
  assert.ok(secondBuild.xml.includes('<loc>https://nodehi.ir/blog/energy-saving-tips-2026</loc>'));
  assert.ok(!secondBuild.xml.includes('hidden-inactive-product'));
  assert.ok(!secondBuild.xml.includes('unpublished-draft-post'));
});

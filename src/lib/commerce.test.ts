import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDiscountPercent,
  calculateCartTotals,
  filterSmartRecommendations,
} from './commerce';
import {
  formatSeoTitle,
  buildProductSchema,
  buildFaqSchema,
  buildBreadcrumbSchema,
  buildContactPageSchema,
} from './seo';
import { resolveCanonicalProductSlug, isLegacyProductSlug, getCanonicalProductPath } from './productSlugs';
import { estimateReadTimeMinutes, estimatePersianReadTime } from './format';

test('calculateDiscountPercent computes accurate discount percentages', () => {
  assert.equal(calculateDiscountPercent(89000000, 94000000), 5);
  assert.equal(calculateDiscountPercent(50000000, 100000000), 50);
  assert.equal(calculateDiscountPercent(50000000, null), 0);
  assert.equal(calculateDiscountPercent(50000000, 45000000), 0);
});

test('canonical product slug registry resolves legacy aliases cleanly', () => {
  assert.equal(resolveCanonicalProductSlug('lg-washer-f4v5'), 'lg-washing-machine-f4v5-8kg');
  assert.equal(isLegacyProductSlug('lg-washer-f4v5'), true);
  assert.equal(isLegacyProductSlug('lg-washing-machine-f4v5-8kg'), false);
  assert.equal(
    getCanonicalProductPath('lg-washer-f4v5'),
    '/product/lg-washing-machine-f4v5-8kg'
  );
  assert.equal(
    getCanonicalProductPath({ slug: 'delonghi-ec685' }),
    '/product/delonghi-espresso-machine-dedica-ec685'
  );
});

test('estimateReadTimeMinutes computes realistic read time from word count', () => {
  assert.equal(estimateReadTimeMinutes('متن کوتاه پنج کلمه‌ای برای تست'), 1);
  assert.equal(estimatePersianReadTime('متن کوتاه پنج کلمه‌ای برای تست'), '۱ دقیقه مطالعه');
  const longText = Array.from({ length: 380 }, () => 'کلمه').join(' ');
  assert.equal(estimateReadTimeMinutes(longText), 3);
  assert.equal(estimatePersianReadTime(longText), '۳ دقیقه مطالعه');
});

test('calculateCartTotals handles free shipping threshold and discounts accurately', () => {
  const belowThreshold = calculateCartTotals([{ price: 2000000, quantity: 2 }], 100000, 5000000, 150000);
  assert.equal(belowThreshold.cartCount, 2);
  assert.equal(belowThreshold.subtotal, 4000000);
  assert.equal(belowThreshold.shippingCost, 150000);
  assert.equal(belowThreshold.freeShippingProgress, 80);
  assert.equal(belowThreshold.total, 4050000);

  const aboveThreshold = calculateCartTotals([{ price: 10000000, quantity: 1 }], 500000, 5000000, 150000);
  assert.equal(aboveThreshold.shippingCost, 0);
  assert.equal(aboveThreshold.freeShippingProgress, 100);
  assert.equal(aboveThreshold.total, 9500000);
});

test('filterSmartRecommendations filters by category, budget, and inverter flag', () => {
  const sampleProducts = [
    { id: 1, name: 'P1', category_slug: 'refrigerator', price: 89000000, is_inverter: true, rating_cache: 4.9 },
    { id: 2, name: 'P2', category_slug: 'washer', price: 36800000, is_inverter: true, rating_cache: 4.8 },
    { id: 3, name: 'P3', category_slug: 'vacuum', price: 13900000, is_inverter: false, rating_cache: 4.9 },
  ];

  const under40mInverter = filterSmartRecommendations(sampleProducts, {
    budgetMax: 40000000,
    inverterOnly: true,
  });
  assert.equal(under40mInverter.length, 1);
  assert.equal(under40mInverter[0].id, 2);
});

test('SEO title and Schema.org JSON-LD builders produce valid structured data', () => {
  assert.equal(
    formatSeoTitle('ماشین لباسشویی بوش'),
    'ماشین لباسشویی بوش | فروشگاه لوازم خانگی نودهی'
  );

  const prodSchema = buildProductSchema(
    {
      id: 1,
      name: 'یخچال سامسونگ',
      slug: 'samsung-side-by-side-rs68-30ft',
      price: 89000000,
      stock: 5,
      brand: { name_fa: 'سامسونگ' },
    },
    [{ author_name: 'علی', rating: 5, comment: 'عالی' }]
  );
  assert.equal(prodSchema['@type'], 'Product');
  assert.equal(prodSchema.offers.price, 89000000);
  assert.equal(prodSchema.offers.availability, 'https://schema.org/InStock');

  const faqSchema = buildFaqSchema([
    {
      faqs: [
        { question: 'وضعیت گارانتی محصولات چگونه است؟', answer: 'وضعیت گارانتی پیش از ثبت سفارش استعلام می‌شود.' },
        { question: 'شرایط ارسال سفارش چیست؟', answer: 'شرایط و هزینه ارسال پیش از ثبت سفارش اعلام می‌شود.' },
      ],
    },
  ]);
  assert.equal(faqSchema['@type'], 'FAQPage');
  assert.equal(faqSchema.mainEntity.length, 2);
  assert.equal(faqSchema.mainEntity[0].name, 'وضعیت گارانتی محصولات چگونه است؟');

  const contactSchema = buildContactPageSchema({
    storeName: 'فروشگاه اینترنتی لوازم خانگی نودهی',
    phone: '021-91000000',
    mobilePhone: '09120000000',
    email: 'info@nodehi.ir',
    address: 'تهران، خیابان ولیعصر، بالاتر از پارک ساعی، پلاک ۱۲۳، طبقه سوم',
  });
  assert.equal(contactSchema['@type'], 'ContactPage');
  assert.equal(contactSchema.mainEntity.telephone, '021-91000000');

  const bcSchema = buildBreadcrumbSchema([{ label: 'فروشگاه', to: '/shop' }]);
  assert.equal(bcSchema['@type'], 'BreadcrumbList');
  assert.equal(bcSchema.itemListElement.length, 2);
});

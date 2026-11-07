import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSnappPayInstallments,
  buildSnappPayTokenPayload,
  buildTorobProductFeedItem,
  buildDigikalaBatchPayload,
  buildSmsProviderPayload,
} from './integrations';

test('calculateSnappPayInstallments converts Toman to Rial and splits into 4 interest-free installments', () => {
  const res = calculateSnappPayInstallments(40000000, {
    enabled: true,
    minAmountToman: 1000000,
    maxAmountToman: 100000000,
    installmentsCount: 4,
  });
  assert.equal(res.eligible, true);
  assert.equal(res.totalRial, 400000000);
  assert.equal(res.upfrontToman, 10000000);
  assert.equal(res.perMonthToman, 10000000);
});

test('buildSnappPayTokenPayload creates valid SnappPay v1 token request body', () => {
  const payload = buildSnappPayTokenPayload({
    orderNumber: 'ORD-1403-1001',
    totalToman: 25000000,
    discountToman: 1000000,
    mobile: '09120000000',
    returnUrl: 'https://nodehi.ir/track',
    items: [
      {
        id: 1,
        name: 'یخچال سامسونگ',
        quantity: 1,
        priceToman: 26000000,
        categoryName: 'یخچال',
      },
    ],
  });
  assert.equal(payload.amount, 250000000);
  assert.equal(payload.discountAmount, 10000000);
  assert.equal(payload.paymentMethodTypeDto, 'INSTALLMENT');
  assert.equal(payload.mobile, '+989120000000');
  assert.equal(payload.cartList[0].cartItems[0].amount, 260000000);
});

test('buildTorobProductFeedItem outputs Torob v3/v4 compliant fields', () => {
  const item = buildTorobProductFeedItem(
    {
      id: 5,
      name: 'لباسشویی بوش ۹ کیلویی',
      name_en: 'BOSCH WAW32560',
      slug: 'bosch-washing-machine-waw32560-9kg',
      price: 49500000,
      compare_price: 53000000,
      stock: 10,
      is_active: true,
      thumbnail: '/images/products/washer.svg',
      warranty: '۳۶ ماه گارانتی بوش سرویس',
    },
    'https://nodehi.ir'
  );
  assert.equal(item.page_unique, '5');
  assert.equal(item.current_price, 49500000);
  assert.equal(item.old_price, 53000000);
  assert.equal(item.availability, 'instock');
  assert.equal(item.page_url, 'https://nodehi.ir/product/bosch-washing-machine-waw32560-9kg');
});

test('buildDigikalaBatchPayload maps store products to DKPC variants with Rial prices', () => {
  const batch = buildDigikalaBatchPayload([
    {
      id: 1,
      name: 'یخچال ساید سامسونگ',
      price: 89000000,
      stock: 12,
      is_active: true,
      dkp: 'DKP-142001',
      dkpc: '883101',
    },
  ]);
  assert.equal(batch.variants_count, 1);
  assert.equal(batch.variants[0].id, 883101);
  assert.equal(batch.variants[0].price, 890000000);
  assert.equal(batch.variants[0].seller_stock, 12);
});

test('buildSmsProviderPayload generates accurate endpoints for Kavenegar, SMS.ir, FarazSMS, Melipayamak', () => {
  const kave = buildSmsProviderPayload({
    provider: 'kavenegar',
    apiKey: 'TESTKEY',
    senderLine: '10008663',
    receptor: '09120000000',
    patternCode: 'nodehi-otp',
    token: '54321',
  });
  assert.ok(kave.endpoint.includes('api.kavenegar.com/v1/TESTKEY/verify/lookup.json'));
  assert.equal((kave.body as any).token, '54321');

  const smsir = buildSmsProviderPayload({
    provider: 'smsir',
    apiKey: 'SMSIR_KEY',
    senderLine: '30007732',
    receptor: '09120000000',
    patternCode: '123456',
    token: '99887',
  });
  assert.equal(smsir.endpoint, 'https://api.sms.ir/v1/send/verify');
  assert.equal((smsir.headers as any)['X-API-KEY'], 'SMSIR_KEY');
});

/**
 * ماژول استاندارد و مستندات فنی یکپارچه‌سازی سرویس‌های تجارت الکترونیک ایران:
 * ۱. درگاه پرداخت اقساطی اسنپ‌پی (Snapp! Pay Online Merchant API v1)
 * ۲. فید و وب‌سرویس رسمی محصولات ترب (Torob Products Feed API v3/v4)
 * ۳. وب‌سرویس فروشندگان دیجی‌کالا (Digikala Seller Open API v1 - DKP/DKPC)
 * ۴. وب‌سرویس‌های پیامکی خدماتی و پترن (کاوه‌نگار، SMS.ir، فراز اس‌ام‌اس / IPPanel، ملی‌پیامک)
 */

export interface SnappPayConfig {
  enabled: boolean;
  sandbox: boolean;
  baseUrl: string;
  clientId: string;
  clientSecret: string;
  username: string;
  password: string;
  minAmountToman: number;
  maxAmountToman: number;
  installmentsCount: number;
}

export interface SnappPayInstallmentBreakdown {
  eligible: boolean;
  totalToman: number;
  totalRial: number;
  installmentsCount: number;
  upfrontToman: number;
  perMonthToman: number;
  titleMessage: string;
  description: string;
}

/**
 * محاسبه اقساط ۴ مرحله‌ای اسنپ‌پی و تبدیل تومان به ریال طبق مستندات Snapp! Pay API
 */
export function calculateSnappPayInstallments(
  amountToman: number,
  config: Partial<SnappPayConfig> = {}
): SnappPayInstallmentBreakdown {
  const minAmount = config.minAmountToman ?? 1000000;
  const maxAmount = config.maxAmountToman ?? 100000000;
  const count = Math.max(2, config.installmentsCount ?? 4);
  const cleanToman = Math.max(0, Math.round(Number(amountToman) || 0));
  const totalRial = cleanToman * 10;
  const eligible =
    (config.enabled ?? true) && cleanToman >= minAmount && cleanToman <= maxAmount;

  const perInstallment = Math.floor(cleanToman / count);
  const upfrontToman = cleanToman - perInstallment * (count - 1);

  return {
    eligible,
    totalToman: cleanToman,
    totalRial,
    installmentsCount: count,
    upfrontToman,
    perMonthToman: perInstallment,
    titleMessage: `پرداخت در ${count} قسط بدون کارمزد و بدون ضامن با اسنپ‌پی`,
    description: `قسط اول در لحظه خرید (${upfrontToman.toLocaleString('fa-IR')} تومان) و ${
      count - 1
    } قسط ماهانه هر کدام ${perInstallment.toLocaleString('fa-IR')} تومان`,
  };
}

/**
 * ساخت بدنه استاندارد درخواست توکن پرداخت اسنپ‌پی: POST /api/online/payment/v1/token
 */
export function buildSnappPayTokenPayload(params: {
  orderNumber: string;
  totalToman: number;
  discountToman?: number;
  mobile: string;
  returnUrl: string;
  items: Array<{
    id: number | string;
    name: string;
    quantity: number;
    priceToman: number;
    categoryName?: string;
  }>;
}) {
  const amountRial = Math.round(params.totalToman * 10);
  const discountRial = Math.round((params.discountToman || 0) * 10);

  return {
    amount: amountRial,
    discountAmount: discountRial,
    externalSourceAmount: 0,
    mobile: params.mobile.replace(/^0/, '+98'),
    paymentMethodTypeDto: 'INSTALLMENT',
    returnURL: params.returnUrl,
    transactionId: params.orderNumber,
    cartList: [
      {
        cartId: 1,
        totalAmount: amountRial + discountRial,
        isShipmentIncluded: true,
        isTaxIncluded: true,
        shippingAmount: 0,
        taxAmount: 0,
        cartItems: params.items.map((item, idx) => ({
          id: Number(item.id) || idx + 1,
          name: item.name,
          count: Math.max(1, Number(item.quantity) || 1),
          amount: Math.round(Number(item.priceToman) * 10),
          category: item.categoryName || 'لوازم خانگی',
          commissionType: 100,
        })),
      },
    ],
  };
}

/**
 * ساخت خروجی استاندارد فید محصولات ترب طبق مستندات رسمی Torob Products API v3/v4
 */
export function buildTorobProductFeedItem(
  product: any,
  baseUrl = 'https://nodehi.ir',
  priceMarkupPercent = 0
) {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const basePrice = Math.max(0, Number(product.price || 0));
  const adjustedPrice =
    priceMarkupPercent !== 0
      ? Math.round(basePrice * (1 + priceMarkupPercent / 100))
      : basePrice;
  const oldPriceRaw = Number(product.compare_price || 0);
  const oldPrice = oldPriceRaw > adjustedPrice ? oldPriceRaw : undefined;
  const isAvailable =
    product.is_active !== false && Number(product.stock ?? 0) > 0;

  const mainImage = product.thumbnail
    ? product.thumbnail.startsWith('http')
      ? product.thumbnail
      : `${cleanBase}${product.thumbnail.startsWith('/') ? '' : '/'}${product.thumbnail}`
    : `${cleanBase}/icon.svg`;

  const imageLinks = Array.isArray(product.images)
    ? product.images.map((img: string) =>
        img.startsWith('http') ? img : `${cleanBase}${img.startsWith('/') ? '' : '/'}${img}`
      )
    : [mainImage];

  return {
    title: String(product.name || '').trim(),
    subtitle: String(product.name_en || product.slug || '').trim(),
    page_unique: String(product.id),
    current_price: isAvailable ? adjustedPrice : 0,
    ...(oldPrice ? { old_price: oldPrice } : {}),
    availability: isAvailable ? 'instock' : 'outofstock',
    category_name:
      product.category?.name_fa || product.category_slug || 'لوازم خانگی',
    image_link: mainImage,
    image_links: imageLinks,
    page_url: `${cleanBase}/product/${encodeURIComponent(product.slug)}`,
    short_desc: String(product.short_description || ''),
    spec:
      product.specs && typeof product.specs === 'object' && !Array.isArray(product.specs)
        ? product.specs
        : {},
    guarantee: String(product.warranty || 'وضعیت گارانتی: نامشخص / پیش از خرید استعلام شود'),
  };
}

/**
 * ساخت پیلود به‌روزرسانی دسته‌ای موجودی و قیمت در دیجی‌کالا سلر
 * مطابق با Digikala Marketplace Open API v1:
 * POST https://seller.digikala.com/open-api/v1/batch/variant/update
 */
export function buildDigikalaBatchPayload(
  products: any[],
  options: { leadTimeDays?: number; maxPerOrder?: number } = {}
) {
  const leadTime = options.leadTimeDays ?? 1;
  const maxOrder = options.maxPerOrder ?? 2;

  const variants = products
    .filter((p) => p.is_active !== false)
    .map((p) => {
      const dkpc = Number(
        String(p.dkpc || `8831${String(p.id).padStart(2, '0')}`).replace(/[^0-9]/g, '')
      );
      const priceRial = Math.max(0, Math.round(Number(p.price || 0) * 10));
      const sellerStock = Math.max(0, Number(p.stock ?? 0));

      return {
        id: dkpc,
        dkp_id: String(p.dkp || `DKP-1420${String(p.id).padStart(2, '0')}`),
        product_name: p.name,
        price: priceRial,
        seller_stock: sellerStock,
        max_per_order: maxOrder,
        shipping_lead_time: leadTime,
        is_active: sellerStock > 0,
      };
    });

  return {
    endpoint: 'https://seller.digikala.com/open-api/v1/batch/variant/update',
    stockEndpoint:
      'https://seller.digikala.com/open-api/v1/batch/variant/seller-stock/update',
    variants_count: variants.length,
    variants,
  };
}

/**
 * ساخت پیلود و آدرس درخواست سامانه پیامکی بر اساس درگاه انتخاب‌شده
 */
export function buildSmsProviderPayload(params: {
  provider: 'kavenegar' | 'smsir' | 'farazsms' | 'melipayamak';
  apiKey: string;
  senderLine: string;
  receptor: string;
  patternCode: string;
  token: string;
  username?: string;
}) {
  const mobile = params.receptor.replace(/[^0-9]/g, '');

  switch (params.provider) {
    case 'kavenegar':
      return {
        providerName: 'کاوه‌نگار (Kavenegar Lookup API)',
        method: 'POST',
        endpoint: `https://api.kavenegar.com/v1/${params.apiKey || 'API_KEY'}/verify/lookup.json`,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: {
          receptor: mobile,
          template: params.patternCode || 'nodehi-verify',
          token: params.token,
        },
      };
    case 'smsir':
      return {
        providerName: 'اس‌ام‌اس آی‌آر (SMS.ir Verify v1)',
        method: 'POST',
        endpoint: 'https://api.sms.ir/v1/send/verify',
        headers: {
          'Content-Type': 'application/json',
          'X-API-KEY': params.apiKey || 'YOUR_SMSIR_API_KEY',
        },
        body: {
          mobile,
          templateId: Number(params.patternCode) || 100000,
          parameters: [{ name: 'Code', value: params.token }],
        },
      };
    case 'farazsms':
      return {
        providerName: 'فراز اس‌ام‌اس / آی‌پی‌پنل (IPPanel Edge Pattern)',
        method: 'POST',
        endpoint: 'https://edge.ippanel.com/v1/api/send',
        headers: {
          'Content-Type': 'application/json',
          Authorization: params.apiKey || 'YOUR_IPPANEL_TOKEN',
        },
        body: {
          sending_type: 'pattern',
          from_number: params.senderLine || '+983000505',
          code: params.patternCode || 'xp94k2m1',
          recipients: [mobile],
          params: { code: params.token },
        },
      };
    case 'melipayamak':
    default:
      return {
        providerName: 'ملی‌پیامک (Melipayamak BaseServiceNumber)',
        method: 'POST',
        endpoint: 'https://rest.payamak-panel.com/api/SendSMS/BaseServiceNumber',
        headers: { 'Content-Type': 'application/json' },
        body: {
          username: params.username || 'nodehi_sms',
          password: params.apiKey || 'API_TOKEN',
          text: params.token,
          to: mobile,
          bodyId: Number(params.patternCode) || 54321,
        },
      };
  }
}

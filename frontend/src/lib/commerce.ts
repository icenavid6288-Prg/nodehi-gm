export function calculateDiscountPercent(price: number, comparePrice?: number | null): number {
  if (!comparePrice || comparePrice <= price || price <= 0) return 0;
  return Math.round(((comparePrice - price) / comparePrice) * 100);
}

export function calculateCartTotals(
  items: Array<{ price: number; quantity: number }>,
  discount = 0,
  freeShippingThreshold = 0,
  defaultShippingFee = 0
) {
  const cartCount = items.reduce((sum, item) => sum + Math.max(0, item.quantity), 0);
  const subtotal = items.reduce((sum, item) => sum + Math.max(0, item.price) * Math.max(0, item.quantity), 0);
  const shippingCost =
    freeShippingThreshold > 0 && subtotal >= freeShippingThreshold ? 0 : defaultShippingFee;
  const freeShippingProgress =
    freeShippingThreshold > 0
      ? Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100))
      : 0;
  const remainingForFreeShipping =
    freeShippingThreshold > 0 ? Math.max(0, freeShippingThreshold - subtotal) : 0;
  const safeDiscount = Math.min(subtotal, Math.max(0, discount));
  const total = Math.max(0, subtotal - safeDiscount + shippingCost);

  return {
    cartCount,
    itemCount: cartCount,
    subtotal,
    shippingCost,
    freeShippingProgress,
    remainingForFreeShipping,
    discount: safeDiscount,
    total,
    shippingNotice: 'شرایط و هزینه ارسال پیش از ثبت نهایی سفارش اعلام و هماهنگ می‌شود',
  };
}

export interface SmartAdvisorCriteria {
  category?: string;
  categorySlug?: string;
  budgetMax?: number;
  maxBudget?: number;
  inverterOnly?: boolean;
  priority?: 'all' | 'inverter' | 'ready';
}

export function filterSmartRecommendations<T extends Record<string, any>>(
  products: T[],
  criteria: SmartAdvisorCriteria
): T[] {
  const targetCat = criteria.category || criteria.categorySlug;
  const maxPrice = criteria.budgetMax ?? criteria.maxBudget;
  const requireInverter = criteria.inverterOnly || criteria.priority === 'inverter';

  return products
    .filter((p) => {
      if (p.is_active === false) return false;
      const catSlug = p.category?.slug || p.category_slug || p.category;
      if (targetCat && targetCat !== 'all' && catSlug !== targetCat) {
        return false;
      }
      if (maxPrice && Number(p.price) > maxPrice) {
        return false;
      }
      if (requireInverter && !p.is_inverter) {
        return false;
      }
      return true;
    })
    .sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
}

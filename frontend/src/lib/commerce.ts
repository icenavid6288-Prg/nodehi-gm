export interface InstallmentPlanResult {
  totalAmount: number;
  months: number;
  upfrontPayment: number;
  downPayment: number;
  principal: number;
  monthlyPayment: number;
  totalPayable: number;
  interestPercent: number;
}

export function calculateDiscountPercent(price: number, comparePrice?: number | null): number {
  if (!comparePrice || comparePrice <= price || price <= 0) return 0;
  return Math.round(((comparePrice - price) / comparePrice) * 100);
}

export function calculateInstallmentPlan(
  amount: number,
  months = 4,
  interestPercent = 0
): InstallmentPlanResult {
  const safeAmount = Math.max(0, Number(amount) || 0);
  const safeMonths = Math.max(1, Number(months) || 4);
  const safeInterest = Math.max(0, Number(interestPercent) || 0);

  const totalPayable = Math.round(safeAmount * (1 + safeInterest / 100));
  const monthlyPayment = Math.round(totalPayable / safeMonths);
  const upfrontPayment = monthlyPayment;
  const downPayment = Math.round(safeAmount * (safeInterest >= 20 ? safeInterest / 100 : 0.25));
  const principal = Math.max(0, safeAmount - downPayment);

  return {
    totalAmount: safeAmount,
    months: safeMonths,
    upfrontPayment,
    downPayment,
    principal,
    monthlyPayment,
    totalPayable,
    interestPercent: safeInterest,
  };
}

export function calculateCartTotals(
  items: Array<{ price: number; quantity: number }>,
  discount = 0,
  freeShippingThreshold = 5000000,
  defaultShippingFee = 150000
) {
  const cartCount = items.reduce((sum, item) => sum + Math.max(0, item.quantity), 0);
  const subtotal = items.reduce((sum, item) => sum + Math.max(0, item.price) * Math.max(0, item.quantity), 0);
  const shippingCost = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : defaultShippingFee;
  const freeShippingProgress =
    freeShippingThreshold > 0
      ? Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100))
      : 100;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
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
  };
}

export interface SmartAdvisorCriteria {
  category?: string;
  categorySlug?: string;
  budgetMax?: number;
  maxBudget?: number;
  inverterOnly?: boolean;
  installmentOnly?: boolean;
  priority?: 'all' | 'inverter' | 'installment' | 'ready';
}

export function filterSmartRecommendations<T extends Record<string, any>>(
  products: T[],
  criteria: SmartAdvisorCriteria
): T[] {
  const targetCat = criteria.category || criteria.categorySlug;
  const maxPrice = criteria.budgetMax ?? criteria.maxBudget;
  const requireInverter = criteria.inverterOnly || criteria.priority === 'inverter';
  const requireInstallment = criteria.installmentOnly || criteria.priority === 'installment';
  const requireReady = criteria.priority === 'ready';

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
      if (requireInstallment && !p.has_installment) {
        return false;
      }
      if (requireReady && !p.is_ready_to_ship) {
        return false;
      }
      return true;
    })
    .sort((a, b) => Number(b.rating_cache || 4.8) - Number(a.rating_cache || 4.8));
}

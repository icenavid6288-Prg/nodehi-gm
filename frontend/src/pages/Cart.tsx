import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowLeft, Tag, Truck, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../lib/format';
import { api } from '../lib/api';
import { SeoHead } from '../components/SeoHead';

export const Cart: React.FC = () => {
  const {
    cart,
    subtotal,
    shippingCost,
    freeShippingProgress,
    remainingForFreeShipping,
    discount,
    couponCode,
    total,
    removeFromCart,
    updateQuantity,
    setCoupon,
  } = useCart();

  const [codeInput, setCodeInput] = useState(couponCode || '');
  const [couponMsg, setCouponMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [validating, setValidating] = useState(false);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codeInput.trim()) return;
    setValidating(true);
    setCouponMsg(null);
    try {
      const res = await api.validateCoupon(codeInput.trim(), subtotal);
      if (res.ok) {
        setCoupon(res.coupon.code, res.discount);
        setCouponMsg({
          type: 'ok',
          text: `کد تخفیف ${res.coupon.code} اعمال شد (${formatPrice(res.discount)} تومان کسر گردید).`,
        });
      }
    } catch (err: any) {
      setCoupon('', 0);
      setCouponMsg({ type: 'err', text: err.message || 'کد تخفیف نامعتبر است' });
    } finally {
      setValidating(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <SeoHead title="سبد خرید" description="سبد خرید شما در فروشگاه لوازم خانگی نودهی" canonicalPath="/cart" />
        <div className="w-20 h-20 rounded-3xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-6">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h1 className="text-2xl font-black text-slate-800 mb-2">سبد خرید شما خالی است</h1>
        <p className="text-sm text-slate-500 mb-8">
          برای شروع خرید و مشاهده تخفیف‌های ویژه به بخش فروشگاه مراجعه کنید.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 bg-primary hover:bg-primary-light text-white font-bold px-6 py-3.5 rounded-2xl text-sm shadow-md transition-all"
        >
          <span>ورود به فروشگاه</span>
          <ArrowLeft className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <SeoHead title="سبد خرید شما" description="بررسی اقلام سبد خرید و اعمال کد تخفیف در فروشگاه نودهی" canonicalPath="/cart" />
      <h1 className="text-2xl font-black text-slate-900 mb-6">سبد خرید شما</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-8 space-y-4">
          {/* Free Shipping Progress Bar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
            <div className="flex items-center justify-between text-xs font-bold mb-2">
              <span className="flex items-center gap-2 text-slate-700">
                <Truck className="w-4 h-4 text-secondary" />
                {freeShippingProgress >= 100
                  ? 'تبریک! سفارش شما شامل ارسال رایگان است.'
                  : `${formatPrice(remainingForFreeShipping)} تومان تا ارسال رایگان باقی مانده است.`}
              </span>
              <span className="text-secondary tabular-nums">{freeShippingProgress}٪</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-secondary transition-all duration-500 rounded-full"
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>

          {cart.map((item) => (
            <div
              key={`${item.id}-${item.color || ''}`}
              className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4"
            >
              <div className="flex items-center gap-3 sm:gap-4">
                <Link
                  to={`/product/${item.slug}`}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-slate-50 p-2 border border-slate-100 shrink-0 flex items-center justify-center"
                >
                  <img
                    src={item.thumbnail || '/images/products/refrigerator.svg'}
                    alt={item.name}
                    className="w-full h-full object-contain"
                  />
                </Link>
                <div className="min-w-0">
                  <Link
                    to={`/product/${item.slug}`}
                    className="font-bold text-xs sm:text-sm text-slate-800 hover:text-primary line-clamp-2"
                  >
                    {item.name}
                  </Link>
                  {item.color && (
                    <span className="inline-block text-[11px] sm:text-xs text-slate-500 mt-1">
                      رنگ انتخابی: {item.color}
                    </span>
                  )}
                  <div className="text-xs sm:text-sm font-black text-primary mt-1.5 tabular-nums">
                    {formatPrice(item.price)} <span className="text-[11px] font-normal">تومان</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="px-2.5 sm:px-3 py-1.5 text-slate-600 hover:text-primary font-bold"
                  >
                    -
                  </button>
                  <span className="px-2.5 sm:px-3 text-xs font-bold tabular-nums">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="px-2.5 sm:px-3 py-1.5 text-slate-600 hover:text-primary font-bold"
                  >
                    +
                  </button>
                </div>

                <div className="text-left sm:min-w-[110px]">
                  <div className="text-[10px] sm:text-xs text-slate-400">جمع کل</div>
                  <div className="text-xs sm:text-sm font-black text-slate-800 tabular-nums">
                    {formatPrice(item.price * item.quantity)} تومان
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.id)}
                  className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                  title="حذف از سبد"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Sidebar */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-5 sticky top-28">
            <h2 className="font-black text-base text-slate-800 pb-3 border-b border-slate-100">
              خلاصه صورتحساب
            </h2>

            {/* Coupon Form */}
            <div>
              <form onSubmit={handleApplyCoupon} className="space-y-2">
                <label className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-secondary" />
                  <span>کد تخفیف دارید؟</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                    placeholder="مثلاً NODEHI10"
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono uppercase"
                  />
                  <button
                    type="submit"
                    disabled={validating}
                    className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold transition-colors"
                  >
                    {validating ? '...' : 'اعمال'}
                  </button>
                </div>
                {couponMsg && (
                  <p
                    className={`text-xs font-bold ${
                      couponMsg.type === 'ok' ? 'text-emerald-600' : 'text-rose-500'
                    }`}
                  >
                    {couponMsg.text}
                  </p>
                )}
              </form>
              <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400">
                <span>کدهای تخفیف فعال:</span>
                <button
                  type="button"
                  onClick={() => setCodeInput('NODEHI10')}
                  className="font-mono font-bold text-secondary hover:underline"
                >
                  NODEHI10
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => setCodeInput('WELCOME15')}
                  className="font-mono font-bold text-secondary hover:underline"
                >
                  WELCOME15
                </button>
              </div>
            </div>

            <div className="space-y-3 text-xs pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between text-slate-600">
                <span>جمع کل کالاها</span>
                <span className="font-bold tabular-nums">{formatPrice(subtotal)} تومان</span>
              </div>
              {discount > 0 && (
                <div className="flex items-center justify-between text-emerald-600 font-bold">
                  <span>تخفیف کوپن ({couponCode})</span>
                  <span className="tabular-nums">- {formatPrice(discount)} تومان</span>
                </div>
              )}
              <div className="flex items-center justify-between text-slate-600">
                <span>هزینه ارسال و بسته‌بندی</span>
                <span className="font-bold tabular-nums">
                  {shippingCost === 0 ? (
                    <span className="text-emerald-600">رایگان</span>
                  ) : (
                    `${formatPrice(shippingCost)} تومان`
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm font-black text-slate-900 pt-3 border-t border-slate-100">
                <span>مبلغ قابل پرداخت</span>
                <span className="text-lg text-primary tabular-nums">{formatPrice(total)} تومان</span>
              </div>
            </div>

            <Link
              to="/checkout"
              className="w-full bg-accent hover:bg-accent-dark text-white font-black py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <span>ادامه و ثبت نهایی سفارش</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>

            <div className="flex items-center gap-2 text-[11px] text-slate-500 justify-center pt-1">
              <ShieldCheck className="w-4 h-4 text-secondary" />
              <span>ضمانت ۷ روزه بازگشت وجه و اصالت کالا</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

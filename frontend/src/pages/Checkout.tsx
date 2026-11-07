import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CheckCircle2, CreditCard, MapPin, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { formatPrice } from '../lib/format';
import { calculateSnappPayInstallments } from '../lib/integrations';
import { SeoHead } from '../components/SeoHead';

export const Checkout: React.FC = () => {
  const { cart, subtotal, shippingCost, discount, couponCode, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [province, setProvince] = useState('تهران');
  const [city, setCity] = useState('تهران');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('snappay');

  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [gateways, setGateways] = useState<any[]>([
    {
      code: 'snappay',
      title: 'پرداخت اقساطی اسنپ‌پی (۴ قسط ماهانه بدون کارمزد و ضامن)',
      description: 'پرداخت ۲۵٪ در لحظه خرید و ۳ قسط مساوی ماهانه از طریق سرویس اعتباری اسنپ‌پی',
    },
    {
      code: 'zarinpal',
      title: 'درگاه پرداخت امن زرین‌پال (کلیه کارت‌های عضو شتاب)',
      description: 'اتصال مستقیم و امن به شاپرک با صدور آنی کد رهگیری و فاکتور رسمی',
    },
    {
      code: 'mellat',
      title: 'درگاه مستقیم بانک ملت (بهپرداخت ملت)',
      description: 'پرداخت مستقیم اینترنتی از طریق ترمینال شاپرکی بانک ملت',
    },
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<any | null>(null);

  useEffect(() => {
    api
      .getPaymentMethods()
      .then((res) => {
        if (res.ok && Array.isArray(res.gateways) && res.gateways.length > 0) {
          const normalized = res.gateways.map((g: any) => ({
            ...g,
            code: g.code || g.name || 'zarinpal',
          }));
          setGateways(normalized);
        }
      })
      .catch(() => {});

    if (user) {
      setCustomerName((prev) => prev || user.name || '');
      setPhone((prev) => prev || user.phone || '');
      api
        .getAddresses()
        .then((res) => {
          if (res.ok && Array.isArray(res.addresses)) {
            setSavedAddresses(res.addresses);
            if (res.addresses.length > 0 && !address) {
              const first = res.addresses[0];
              setCustomerName(first.recipient_name || user.name || '');
              setPhone(first.phone || user.phone || '');
              setProvince(first.province || 'تهران');
              setCity(first.city || 'تهران');
              setAddress(first.address || '');
              setPostalCode(first.postal_code || '');
            }
          }
        })
        .catch(() => {});
    }
  }, [user]);

  if (cart.length === 0 && !completedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <SeoHead title="تکمیل سفارش" description="تکمیل خرید و ثبت آدرس گیرنده در فروشگاه نودهی" canonicalPath="/checkout" />
        <h1 className="text-xl font-black text-slate-800 mb-4">سبد خرید شما خالی است</h1>
        <Link
          to="/shop"
          className="inline-block bg-primary text-white px-6 py-3 rounded-xl text-sm font-bold"
        >
          بازگشت به فروشگاه
        </Link>
      </div>
    );
  }

  if (completedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <SeoHead title="سفارش ثبت شد" description="رسید ثبت سفارش در فروشگاه لوازم خانگی نودهی" canonicalPath="/checkout" />
        <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-5 shadow-lg">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-black text-slate-900">سفارش شما با موفقیت ثبت شد!</h1>
          <p className="text-sm text-slate-600">
            کارشناسان لجستیک نودهی به زودی جهت هماهنگی زمان دقیق ارسال و نصب با شما تماس می‌گیرند.
          </p>
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">شماره پیگیری سفارش:</span>
              <span className="font-mono font-black text-primary text-sm">
                {completedOrder.order_number}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">مبلغ کل سفارش:</span>
              <span className="font-bold text-slate-800 tabular-nums">
                {formatPrice(completedOrder.total)} تومان
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
            <button
              type="button"
              onClick={() => navigate(`/track?order=${completedOrder.order_number}&phone=${encodeURIComponent(phone)}`)}
              className="bg-primary text-white px-6 py-3 rounded-xl text-xs font-bold"
            >
              پیگیری وضعیت سفارش
            </button>
            <Link
              to="/"
              className="bg-slate-100 text-slate-700 px-6 py-3 rounded-xl text-xs font-bold"
            >
              بازگشت به صفحه اصلی
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        customer_name: customerName,
        phone,
        province,
        city,
        address,
        postal_code: postalCode,
        payment_method: paymentMethod,
        coupon_code: couponCode || undefined,
        discount,
        notes,
        items: cart.map((item) => ({
          product_id: Number(item.id),
          id: Number(item.id),
          name: item.name,
          slug: item.slug,
          price: Number(item.price),
          thumbnail: item.thumbnail,
          quantity: item.quantity,
          color: item.color,
        })),
      };
      const res = await api.submitCheckout(payload);
      if (res.ok) {
        setCompletedOrder(res);
        clearCart();
      }
    } catch (err: any) {
      setError(err.message || 'خطا در ثبت سفارش');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <SeoHead
        title="تکمیل سفارش و ثبت آدرس"
        description="ثبت اطلاعات گیرنده و انتخاب روش پرداخت در فروشگاه لوازم خانگی نودهی"
        canonicalPath="/checkout"
      />
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-black text-slate-900">تکمیل اطلاعات و پرداخت</h1>
        <Link
          to="/cart"
          className="text-xs font-bold text-slate-500 hover:text-primary flex items-center gap-1"
        >
          <ArrowRight className="w-3.5 h-3.5" />
          <span>بازگشت به سبد خرید</span>
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          {/* Shipping Info */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h2 className="font-black text-base text-slate-800 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-secondary" />
                <span>اطلاعات گیرنده و آدرس تحویل</span>
              </h2>
              {savedAddresses.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-slate-500">آدرس‌های ذخیره‌شده:</span>
                  {savedAddresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => {
                        setCustomerName(addr.recipient_name || customerName);
                        setPhone(addr.phone || phone);
                        setProvince(addr.province || 'تهران');
                        setCity(addr.city || 'تهران');
                        setAddress(addr.address || '');
                        setPostalCode(addr.postal_code || '');
                      }}
                      className="text-[11px] font-bold bg-secondary/10 text-primary px-2.5 py-1 rounded-lg hover:bg-secondary/20"
                    >
                      {addr.title || addr.city}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  نام و نام خانوادگی گیرنده *
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  شماره موبایل (جهت هماهنگی ارسال) *
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09123456789"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">استان *</label>
                <input
                  type="text"
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">شهر *</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                نشانی دقیق پستی *
              </label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={3}
                placeholder="خیابان، کوچه، پلاک، طبقه و واحد..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-sm"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  کد پستی ۱۰ رقمی (اختیاری)
                </label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  توضیحات سفارش (ساعت تحویل و...)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
            <h2 className="font-black text-base text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-100">
              <CreditCard className="w-5 h-5 text-secondary" />
              <span>انتخاب روش پرداخت</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {gateways.map((gw) => (
                <label
                  key={gw.code}
                  className={`flex items-center gap-3 p-4 rounded-2xl border cursor-pointer transition-all ${
                    paymentMethod === gw.code
                      ? 'border-secondary bg-secondary/5 font-bold'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === gw.code}
                    onChange={() => setPaymentMethod(gw.code)}
                    className="accent-secondary"
                  />
                  <div>
                    <span className="text-xs text-slate-800 block">{gw.title}</span>
                    {gw.description && (
                      <span className="text-[11px] text-slate-400 font-normal mt-0.5 block">
                        {gw.description}
                      </span>
                    )}
                  </div>
                </label>
              ))}
            </div>

            {paymentMethod === 'snappay' && (() => {
              const snapp = calculateSnappPayInstallments(total);
              return (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-black text-primary">
                      <Sparkles className="w-4 h-4 text-secondary" />
                      <span>{snapp.titleMessage}</span>
                    </div>
                    <span className="text-[11px] text-slate-500 font-mono tabular-nums">
                      مبلغ ارسالی به وب‌سرویس اسنپ‌پی: {formatPrice(snapp.totalRial)} ریال
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    {[
                      { step: 'قسط اول (هم‌اکنون)', amount: snapp.upfrontToman },
                      { step: 'قسط دوم (۱ ماه بعد)', amount: snapp.perMonthToman },
                      { step: 'قسط سوم (۲ ماه بعد)', amount: snapp.perMonthToman },
                      { step: 'قسط چهارم (۳ ماه بعد)', amount: snapp.perMonthToman },
                    ].map((inst, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-white border border-slate-200 text-center space-y-1"
                      >
                        <div className="text-[11px] text-slate-500">{inst.step}</div>
                        <div className="font-black text-slate-900 tabular-nums">
                          {formatPrice(inst.amount)} ت
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4 sticky top-28">
            <h3 className="font-black text-base text-slate-800 pb-3 border-b border-slate-100">
              مرور سفارش ({cart.length} ردیف کالا)
            </h3>

            <div className="space-y-2.5 max-h-56 overflow-y-auto pl-1">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-xs gap-2">
                  <span className="text-slate-600 truncate">
                    {item.quantity} × {item.name}
                  </span>
                  <span className="font-bold text-slate-800 shrink-0 tabular-nums">
                    {formatPrice(item.price * item.quantity)} ت
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 text-xs pt-3 border-t border-slate-100">
              <div className="flex justify-between text-slate-600">
                <span>جمع کل کالاها</span>
                <span className="font-bold tabular-nums">{formatPrice(subtotal)} تومان</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>تخفیف</span>
                  <span className="tabular-nums">- {formatPrice(discount)} تومان</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>هزینه ارسال</span>
                <span className="font-bold tabular-nums">
                  {shippingCost === 0 ? 'رایگان' : `${formatPrice(shippingCost)} تومان`}
                </span>
              </div>
              <div className="flex justify-between text-sm font-black text-slate-900 pt-3 border-t border-slate-100">
                <span>مبلغ قابل پرداخت</span>
                <span className="text-lg text-primary tabular-nums">{formatPrice(total)} تومان</span>
              </div>
            </div>

            {error && (
              <div className="bg-rose-50 text-rose-600 text-xs font-bold p-3 rounded-xl border border-rose-100">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-accent hover:bg-accent-dark text-white font-black py-3.5 rounded-xl text-sm shadow-md transition-all"
            >
              {submitting ? 'در حال ثبت سفارش...' : 'ثبت نهایی و پرداخت سفارش'}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 pt-1">
              <ShieldCheck className="w-4 h-4 text-secondary" />
              <span>پرداخت امن با پروتکل SSL بانکی</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

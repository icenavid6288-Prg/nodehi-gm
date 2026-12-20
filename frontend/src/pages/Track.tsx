import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageSearch, Truck, CheckCircle2, Clock } from 'lucide-react';
import { api } from '../lib/api';
import { formatPrice, formatDate, getOrderStatusLabel } from '../lib/format';
import { SeoHead } from '../components/SeoHead';

export const Track: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get('order') || '');
  const [phone, setPhone] = useState(searchParams.get('phone') || '');
  const [order, setOrder] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTrack = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!orderNumber.trim() || !phone.trim()) {
      setError('وارد کردن شماره سفارش و شماره موبایل ثبت‌شده الزامی است.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.trackOrder({ order_number: orderNumber.trim(), phone: phone.trim() });
      if (res.ok) setOrder(res.order);
    } catch (err: any) {
      setOrder(null);
      setError(err.message || 'سفارشی با این مشخصات یافت نشد.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchParams.get('order') && searchParams.get('phone')) {
      handleTrack();
    }
  }, []);

  const statusInfo = order ? getOrderStatusLabel(order.status) : null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
      <SeoHead
        title="پیگیری وضعیت سفارش و مرسوله"
        description="سامانه استعلام و پیگیری آنلاین وضعیت ارسال سفارش‌های فروشگاه لوازم خانگی نودهی با کد رهگیری."
        canonicalPath="/track"
      />

      <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-xs">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center">
            <PackageSearch className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900">پیگیری وضعیت سفارش</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              شماره سفارش و شماره موبایل ثبت‌شده هنگام خرید را وارد کنید
            </p>
          </div>
        </div>

        <form onSubmit={handleTrack} className="grid grid-cols-1 sm:grid-cols-12 gap-3 mt-6">
          <input
            type="text"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="شماره سفارش (مثلاً ORD-...)"
            className="sm:col-span-5 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-mono"
            required
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="شماره موبایل ثبت‌شده *"
            className="sm:col-span-4 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs tabular-nums"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="sm:col-span-3 bg-primary hover:bg-primary-light text-white font-bold py-3 rounded-xl text-xs transition-colors"
          >
            {loading ? 'در حال بررسی...' : 'استعلام سفارش'}
          </button>
        </form>

        {error && (
          <div className="mt-4 bg-rose-50 text-rose-600 text-xs font-bold p-3.5 rounded-xl border border-rose-100">
            {error}
          </div>
        )}
      </div>

      {order && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <span className="text-xs text-slate-400">شماره سفارش:</span>
              <div className="font-mono font-black text-base text-primary">
                {order.order_number}
              </div>
            </div>
            <div>
              <span className="text-xs text-slate-400 block">تاریخ ثبت:</span>
              <span className="text-xs font-bold text-slate-700">{formatDate(order.created_at)}</span>
            </div>
            {statusInfo && (
              <span className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${statusInfo.color}`}>
                {statusInfo.label}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <div>
              <span className="text-slate-400 block mb-1">تحویل‌گیرنده:</span>
              <span className="font-bold text-slate-800">{order.customer_name}</span>
            </div>
            <div>
              <span className="text-slate-400 block mb-1">مقصد ارسال:</span>
              <span className="font-bold text-slate-800">
                {order.province}، {order.city}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block mb-1">مبلغ کل:</span>
              <span className="font-black text-primary tabular-nums">
                {formatPrice(order.total)} تومان
              </span>
            </div>
          </div>

          {order.tracking_code && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-xs flex items-center justify-between">
              <span className="font-bold text-emerald-800 flex items-center gap-2">
                <Truck className="w-4 h-4" /> کد رهگیری مرسوله پستی / باربری:
              </span>
              <span className="font-mono font-black text-emerald-900 text-sm">
                {order.tracking_code}
              </span>
            </div>
          )}

          {order.items && order.items.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-bold text-xs text-slate-700">اقلام سفارش:</h3>
              {order.items.map((item: any, idx: number) => (
                <div
                  key={item.id || idx}
                  className="flex items-center justify-between bg-slate-50 px-4 py-3 rounded-xl text-xs"
                >
                  <span className="font-bold text-slate-800">
                    {item.quantity} عدد × {item.product_name}
                  </span>
                  <span className="font-bold text-slate-600 tabular-nums">
                    {formatPrice(item.total)} تومان
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

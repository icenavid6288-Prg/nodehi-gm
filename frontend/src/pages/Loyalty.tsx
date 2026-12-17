import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, CreditCard, ShieldCheck, Truck, ArrowLeft, Info } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useBranding } from '../context/BrandingContext';

export const Loyalty: React.FC = () => {
  const { storeName, brandName } = useBranding();

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 sm:py-14 space-y-8" dir="rtl">
      <SeoHead
        title={`خرید اقساطی به‌زودی | ${storeName || `فروشگاه ${brandName}`}`}
        description={`امکان خرید اقساطی در ${storeName || 'فروشگاه لوازم خانگی نودهی'} در حال حاضر فعال نیست و تنها پس از اتصال رسمی به سرویس‌های اسنپ‌پی یا دیجی‌پی راه‌اندازی می‌شود. ثبت سفارش فعلاً به‌صورت نقدی و آنلاین با کارت بانکی عضو شبکه شتاب انجام می‌گیرد.`}
        keywords={[
          'خرید اقساطی به‌زودی',
          'وضعیت خرید اقساطی لوازم خانگی',
          'پرداخت نقدی و اینترنتی شتاب',
        ]}
        canonicalPath="/loyalty"
      />

      <nav aria-label="مسیر راهنما" className="text-xs text-slate-500 flex items-center gap-2">
        <Link to="/" className="hover:text-primary transition-colors">
          صفحه اصلی
        </Link>
        <span>/</span>
        <span className="font-bold text-slate-800">خرید اقساطی (به‌زودی)</span>
      </nav>

      <header className="bg-gradient-to-l from-primary via-primary-light to-slate-900 rounded-3xl p-6 sm:p-12 text-white shadow-lg space-y-5">
        <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3.5 py-1.5 rounded-xl text-xs font-bold text-secondary-light">
          <Clock className="w-4 h-4" />
          <span>اطلاع‌رسانی شفاف روش‌های پرداخت</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-black leading-tight">
          خرید اقساطی به‌زودی
        </h1>

        <p className="text-slate-200 text-sm sm:text-base max-w-2xl leading-loose">
          امکان خرید اقساطی در {storeName || `فروشگاه ${brandName}`} در حال حاضر فعال نیست. راه‌اندازی خرید اقساطی تنها پس از اتصال رسمی فروشگاه به سرویس‌های اعتباری{' '}
          <strong className="text-white">اسنپ‌پی</strong> یا{' '}
          <strong className="text-white">دیجی‌پی</strong> امکان‌پذیر خواهد شد و تا پیش از آن هیچ طرح اقساطی فعالی ارائه نمی‌شود.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 bg-accent hover:bg-accent-dark text-white font-bold px-6 py-3.5 rounded-2xl text-sm shadow-lg transition-colors"
          >
            <span>مشاهده فروشگاه محصولات</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold px-6 py-3.5 rounded-2xl text-sm transition-colors"
          >
            <span>تماس جهت استعلام</span>
          </Link>
        </div>
      </header>

      <section
        aria-label="وضعیت پرداخت در فروشگاه"
        className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-5"
      >
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
            <Info className="w-5 h-5" />
          </div>
          <div className="space-y-2">
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              روش پرداخت هنوز نهایی نشده است
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-loose">
              روش پرداخت هنوز نهایی نشده است و پیش از ثبت نهایی سفارش تأیید می‌شود. امکان خرید اقساطی تنها پس از اتصال رسمی به اسنپ‌پی یا دیجی‌پی در آینده فعال خواهد شد.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="bg-slate-50 rounded-2xl border border-slate-200/70 p-4 flex items-start gap-3">
            <CreditCard className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-black text-slate-900">وضعیت پرداخت</h3>
              <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                روش پرداخت پیش از ثبت نهایی سفارش هماهنگ می‌شود
              </p>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl border border-slate-200/70 p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-black text-slate-900">وضعیت گارانتی</h3>
              <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                وضعیت گارانتی: نامشخص / پیش از خرید استعلام شود
              </p>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl border border-slate-200/70 p-4 flex items-start gap-3">
            <Truck className="w-5 h-5 text-accent shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-black text-slate-900">شرایط ارسال</h3>
              <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                شرایط ارسال پیش از ثبت سفارش اعلام می‌شود
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

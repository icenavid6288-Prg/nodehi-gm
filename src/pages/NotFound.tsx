import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ShoppingBag, Search, Phone } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useBranding } from '../context/BrandingContext';

export const NotFound: React.FC = () => {
  const { storeName, supportPhone } = useBranding();

  return (
    <section
      className="max-w-3xl mx-auto px-4 py-14 sm:py-20 text-center"
      dir="rtl"
      aria-labelledby="not-found-heading"
    >
      <SeoHead
        title={`صفحه مورد نظر یافت نشد (۴۰۴) | ${storeName}`}
        description="صفحه‌ای که به دنبال آن هستید در فروشگاه اینترنتی لوازم خانگی نودهی یافت نشد. می‌توانید به صفحه اصلی یا فروشگاه محصولات بازگردید."
        noindex
      />

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-8 sm:p-12 space-y-6">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-primary/5 text-primary font-black text-3xl mx-auto border border-primary/10">
          ۴۰۴
        </div>

        <div className="space-y-2.5 max-w-xl mx-auto">
          <h1 id="not-found-heading" className="text-2xl sm:text-3xl font-black text-primary">
            صفحه مورد نظر یافت نشد
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            ممکن است نشانی صفحه اشتباه وارد شده باشد یا صفحه مورد نظر جابه‌جا شده باشد. از دکمه‌های زیر می‌توانید مستقیم به فروشگاه یا صفحه اصلی بازگردید.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/shop"
            className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-light text-white font-bold text-xs sm:text-sm px-6 py-3.5 rounded-2xl transition-colors shadow-sm"
          >
            <ShoppingBag className="w-4 h-4 text-secondary-light" />
            <span>مشاهده فروشگاه محصولات</span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 bg-secondary hover:bg-secondary-dark text-white font-bold text-xs sm:text-sm px-6 py-3.5 rounded-2xl transition-colors shadow-sm"
          >
            <Home className="w-4 h-4" />
            <span>بازگشت به صفحه اصلی</span>
          </Link>
        </div>

        <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-600">
          <Link
            to="/guides"
            className="inline-flex items-center gap-1.5 hover:text-primary font-medium transition-colors"
          >
            <Search className="w-3.5 h-3.5 text-secondary" />
            <span>راهنمای خرید لوازم خانگی</span>
          </Link>
          <span className="text-slate-300">|</span>
          <a
            href={`tel:${supportPhone.replace(/[^0-9+]/g, '')}`}
            className="inline-flex items-center gap-1.5 hover:text-primary font-medium transition-colors tabular-nums"
          >
            <Phone className="w-3.5 h-3.5 text-secondary" />
            <span>پشتیبانی تلفنی: {supportPhone}</span>
          </a>
        </div>
      </div>
    </section>
  );
};

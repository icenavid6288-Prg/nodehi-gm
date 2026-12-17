import React from 'react';
import { ShieldCheck, Award, Users, Truck, Phone, MapPin } from 'lucide-react';
import { useBranding } from '../context/BrandingContext';
import { SeoHead } from '../components/SeoHead';
import { STUDIO_MEDIA } from '../lib/siteConfig';

export const About: React.FC = () => {
  const { storeName, brandName, aboutStory, supportPhone, address, workingHours } = useBranding();

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-12">
      <SeoHead
        title={`درباره ${storeName}`}
        description={`آشنایی با ${storeName}، کاتالوگ لوازم خانگی و نحوه استعلام مشخصات فنی دستگاه‌ها.`}
        canonicalPath="/about"
      />

      <div className="bg-gradient-to-l from-primary to-primary-light rounded-3xl p-8 sm:p-12 text-white text-center space-y-4">
        <span className="inline-block bg-white/10 text-secondary-light text-xs font-bold px-3.5 py-1 rounded-full">
          مرجع بررسی و مقایسه مشخصات لوازم خانگی
        </span>
        <h1 className="text-2xl sm:text-4xl font-black">درباره {storeName}</h1>
        <p className="text-slate-200 text-sm max-w-2xl mx-auto leading-relaxed">{aboutStory}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-2">
          <ShieldCheck className="w-8 h-8 text-secondary mx-auto" />
          <div className="text-xl font-black text-primary">بررسی مشخصات</div>
          <p className="text-xs text-slate-500">اطلاعات فنی جامع ابعاد و گنجایش دستگاه‌ها</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-2">
          <Users className="w-8 h-8 text-accent mx-auto" />
          <div className="text-xl font-black text-primary">کاتالوگ متنوع</div>
          <p className="text-xs text-slate-500">پوشش انواع مدل‌های لوازم خانگی بزرگ و کوچک</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-2">
          <Truck className="w-8 h-8 text-primary mx-auto" />
          <div className="text-xl font-black text-primary">استعلام مستقیم</div>
          <p className="text-xs text-slate-500">تایید شفاف مشخصات و شرایط کالا پیش از خرید</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-2">
          <Award className="w-8 h-8 text-amber-500 mx-auto" />
          <div className="text-xl font-black text-primary">شفافیت اطلاعات</div>
          <p className="text-xs text-slate-500">عدم ارائه ادعاهای تاییدنشده و تمرکز بر مشخصات کاتالوگ</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
          <h2 className="text-lg font-black text-slate-900">اطلاعات تماس و دفتر مرکزی</h2>
          <p className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-secondary shrink-0" />
            <span>{address}</span>
          </p>
          <p className="flex items-center gap-2 tabular-nums">
            <Phone className="w-4 h-4 text-secondary shrink-0" />
            <span>تلفن استعلام و فروش: {supportPhone}</span>
          </p>
          <p className="text-xs text-slate-500 pt-1">پاسخ‌گویی: {workingHours}</p>
        </div>

        <div className="rounded-2xl overflow-hidden border border-slate-200 aspect-[16/9]">
          <img
            src={STUDIO_MEDIA.kitchenFridge}
            alt={`نمایشگاه مرکزی ${brandName}`}
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
};

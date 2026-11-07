import React from 'react';
import { ShieldCheck, Award, Users, Truck, Phone, MapPin } from 'lucide-react';
import { useBranding } from '../context/BrandingContext';
import { SeoHead } from '../components/SeoHead';

export const About: React.FC = () => {
  const { storeName, brandName, aboutStory, supportPhone, address, workingHours } = useBranding();

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-12">
      <SeoHead
        title={`درباره ${storeName}`}
        description={`آشنایی با تاریخچه، مجوزها و خدمات پس از فروش ${storeName} با بیش از ۱۵ سال سابقه در بازار لوازم خانگی ایران.`}
        canonicalPath="/about"
      />

      <div className="bg-gradient-to-l from-primary to-primary-light rounded-3xl p-8 sm:p-12 text-white text-center space-y-4">
        <span className="inline-block bg-white/10 text-secondary-light text-xs font-bold px-3.5 py-1 rounded-full">
          بیش از ۱۵ سال سابقه درخشان در بازار لوازم خانگی
        </span>
        <h1 className="text-2xl sm:text-4xl font-black">داستان {storeName}</h1>
        <p className="text-slate-200 text-sm max-w-2xl mx-auto leading-relaxed">{aboutStory}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-2">
          <ShieldCheck className="w-8 h-8 text-secondary mx-auto" />
          <div className="text-xl font-black text-primary">۱۰۰٪ اصالت</div>
          <p className="text-xs text-slate-500">تمامی کالاها با سریال رسمی شرکتی عرضه می‌شوند</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-2">
          <Users className="w-8 h-8 text-accent mx-auto" />
          <div className="text-xl font-black text-primary tabular-nums">+۱۲,۰۰۰ مشتری</div>
          <p className="text-xs text-slate-500">رضایت ۹۸ درصدی خریداران در سراسر ایران</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-2">
          <Truck className="w-8 h-8 text-primary mx-auto" />
          <div className="text-xl font-black text-primary">ارسال بیمه‌شده</div>
          <p className="text-xs text-slate-500">حمل تخصصی کالاهای سنگین تا داخل واحد</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-2">
          <Award className="w-8 h-8 text-amber-500 mx-auto" />
          <div className="text-xl font-black text-primary">نصب رایگان</div>
          <p className="text-xs text-slate-500">هماهنگی مستقیم با نمایندگی مجاز پس از تحویل</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
          <h2 className="text-lg font-black text-slate-900">اطلاعات تماس و نمایشگاه مرکزی</h2>
          <p className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-secondary shrink-0" />
            <span>{address}</span>
          </p>
          <p className="flex items-center gap-2 tabular-nums">
            <Phone className="w-4 h-4 text-secondary shrink-0" />
            <span>تلفن ویژه مشاوره و فروش: {supportPhone}</span>
          </p>
          <p className="text-xs text-slate-500 pt-1">ساعات کاری: {workingHours}</p>
        </div>

        <div className="rounded-2xl overflow-hidden border border-slate-200 aspect-[16/9]">
          <img
            src="/src/assets/images/hero_modern_kitchen_1794039281589.jpg"
            alt={`نمایشگاه مرکزی ${brandName}`}
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
};

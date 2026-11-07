import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle2, ArrowLeft } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

export const Guides: React.FC = () => {
  const guides = [
    {
      title: 'راهنمای خرید یخچال و فریزر ساید بای ساید',
      cat: 'refrigerator',
      tip: 'برای خانواده‌های ۴ نفره به بالا، ظرفیت ۳۰ تا ۳۴ فوت با کمپرسور اینورتر خطی بهترین انتخاب است.',
      points: [
        'بررسی ابعاد محل قرارگیری و عرض چهارچوب درب ورودی آشپزخانه',
        'توجه به سیستم سرمایش دوگانه (Twin Cooling) برای حفظ طراوت مواد غذایی',
        'اطمینان از وجود فیلتر تصفیه آب شهری و یخ‌ساز اتوماتیک متصل به آب شهری',
      ],
    },
    {
      title: 'راهنمای انتخاب ماشین لباسشویی اتوماتیک',
      cat: 'washer',
      tip: 'موتورهای دایرکت درایو (بدون تسمه) لرزش و صدای بسیار کمتری نسبت به مدل‌های تسمه‌ای دارند.',
      points: [
        'انتخاب ظرفیت ۸ یا ۹ کیلوگرم برای شستشوی راحت پتوهای دونفره سبک',
        'بررسی وجود برنامه شستشو با بخار (Steam) جهت ضدعفونی و اتوکشی آسان',
        'قابلیت افزودن لباس حین کار (AddWash) در مدل‌های جدید',
      ],
    },
    {
      title: 'راهنمای خرید ماشین ظرفشویی کم‌مصرف',
      cat: 'dishwasher',
      tip: 'ظرفشویی‌های ۱۴ نفره با سبد سوم قاشق و چنگال، مصرف آب را تا ۸۰ درصد نسبت به شستشوی دستی کاهش می‌دهند.',
      points: [
        'قابلیت شستشوی نیمه‌بار (Half Load) برای زمان‌هایی که ظروف کمی کثیف شده‌اند',
        'سطح صدای زیر ۴۶ دسی‌بل برای آشپزخانه‌های اپن',
        'بدنه داخلی تمام استیل ضدزنگ با مقاومت بالا',
      ],
    },
    {
      title: 'راهنمای خرید تلویزیون هوشمند 4K و سیستم صوتی',
      cat: 'tv',
      tip: 'برای سالن‌های پذیرایی ۳۰ تا ۴۵ متری، تلویزیون‌های سایز ۵۵ و ۶۵ اینچ با پنل QLED یا IPS زاویه دید ایده‌آلی دارند.',
      points: [
        'پشتیبانی از فناوری HDR10+ و Dolby Vision برای کنتراست سینمایی',
        'سیستم‌عامل هوشمند اندروید یا WebOS با قابلیت اتصال بی‌سیم موبایل',
        'درگاه‌های HDMI 2.1 برای کنسول‌های بازی نسل جدید',
      ],
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-10">
      <SeoHead
        title="راهنمای تخصصی خرید لوازم خانگی و جهیزیه"
        description="راهنمای گام‌به‌گام انتخاب یخچال ساید بای ساید، ماشین لباسشویی اینورتر، ظرفشویی و تلویزیون هوشمند متناسب با بودجه و متراژ منزل."
        canonicalPath="/guides"
      />

      <div className="text-center max-w-2xl mx-auto">
        <div className="w-14 h-14 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center mx-auto mb-3">
          <BookOpen className="w-7 h-7" />
        </div>
        <h1 className="text-3xl font-black text-slate-900 mb-2">
          راهنمای تخصصی خرید لوازم خانگی
        </h1>
        <p className="text-sm text-slate-500">
          پیش از خرید، نکات کلیدی انتخاب هر دستگاه را مطالعه کنید تا بهترین تصمیم را متناسب با بودجه خود بگیرید
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {guides.map((g, i) => (
          <div
            key={i}
            className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 flex flex-col justify-between space-y-5 shadow-xs"
          >
            <div className="space-y-4">
              <h2 className="text-lg font-black text-primary">{g.title}</h2>
              <div className="bg-secondary/10 text-slate-800 text-xs font-bold p-4 rounded-2xl border border-secondary/20">
                نکته کلیدی: {g.tip}
              </div>
              <ul className="space-y-2.5 text-xs text-slate-600">
                {g.points.map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              to={`/shop?category=${g.cat}`}
              className="inline-flex items-center gap-2 text-xs font-black text-secondary hover:underline pt-4 border-t border-slate-100"
            >
              <span>مشاهده محصولات مرتبط</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

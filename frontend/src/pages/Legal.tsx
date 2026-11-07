import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShieldCheck, FileText, Lock } from 'lucide-react';
import { api } from '../lib/api';
import { SeoHead } from '../components/SeoHead';

export const Legal: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const activeSlug = slug || 'terms';
  const [page, setPage] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getLegal(activeSlug)
      .then((res) => {
        if (res.ok && res.page) {
          setPage(res.page);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeSlug]);

  const legalTabs = [
    { slug: 'terms', label: 'قوانین و مقررات خرید', icon: FileText },
    { slug: 'warranty', label: 'شرایط گارانتی و بازگشت کالا', icon: ShieldCheck },
    { slug: 'privacy', label: 'حریم خصوصی کاربران', icon: Lock },
  ];

  const title = page?.title || 'قوانین، مقررات و شرایط گارانتی فروشگاه نودهی';

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <SeoHead
        title={title}
        description={page?.content || 'شرایط گارانتی اصالت کالا، قوانین خرید آنلاین و حریم خصوصی در فروشگاه لوازم خانگی نودهی.'}
        canonicalPath={`/legal/${activeSlug}`}
      />

      <div className="flex flex-wrap items-center gap-2">
        {legalTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSlug === tab.slug;
          return (
            <Link
              key={tab.slug}
              to={`/legal/${tab.slug}`}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors ${
                isActive
                  ? 'bg-primary text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-secondary'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 p-8 space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <ShieldCheck className="w-8 h-8 text-secondary" />
          <div>
            <h1 className="text-2xl font-black text-slate-900">{title}</h1>
            {page?.updated_at && (
              <p className="text-xs text-slate-400 mt-0.5">آخرین بروزرسانی: {page.updated_at}</p>
            )}
          </div>
        </div>

        {loading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-4 bg-slate-200 rounded w-3/4" />
            <div className="h-4 bg-slate-200 rounded w-full" />
            <div className="h-4 bg-slate-200 rounded w-5/6" />
          </div>
        ) : (
          <div className="space-y-4 text-sm text-slate-700 leading-loose">
            <p>{page?.content}</p>
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 space-y-2 text-xs text-slate-600">
              <h3 className="font-black text-slate-800 text-sm">تعهدات طلایی فروشگاه نودهی</h3>
              <p>
                ۱. تضمین ۱۰۰٪ اصالت تمامی کالاها و ارائه فاکتور رسمی ممهور به مهر فروشگاه و شماره سریال معتبر شرکتی.
              </p>
              <p>
                ۲. مهلت ۷ روزه تست و بازگشت کالا در صورت وجود هرگونه مغایرت فنی یا آسیب فیزیکی ناشی از حمل‌ونقل.
              </p>
              <p>
                ۳. نصب تخصصی در محل تنها توسط تکنسین‌های مجاز شرکت گارانتی‌کننده جهت حفظ اعتبار ضمانت‌نامه.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

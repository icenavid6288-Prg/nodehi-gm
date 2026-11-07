import React, { useEffect, useState } from 'react';
import { Server, Database, CheckCircle2, RefreshCw, ShieldCheck } from 'lucide-react';
import { api } from '../lib/api';
import { SeoHead } from '../components/SeoHead';

export const Install: React.FC = () => {
  const [health, setHealth] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const checkHealth = () => {
    setLoading(true);
    api
      .getHealth()
      .then((res) => setHealth(res))
      .catch((err) => setHealth({ ok: false, error: err.message }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    checkHealth();
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
      <SeoHead
        title="وضعیت اتصال سرور و دیتابیس"
        description="بررسی وضعیت سلامت سرویس‌های بک‌اند و دیتابیس فروشگاه لوازم خانگی نودهی."
        canonicalPath="/install"
      />

      <div className="bg-white rounded-3xl border border-slate-200/80 p-8 space-y-6 shadow-xs">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center">
              <Server className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900">
                وضعیت استقرار و دیتابیس MongoDB (NoSQL)
              </h1>
              <p className="text-xs text-slate-500">
                بررسی اتصال مستقیم React SPA به هسته API و دیتابیس اسنادی MongoDB
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={checkHealth}
            className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2 rounded-xl text-xs font-bold"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>بروزرسانی</span>
          </button>
        </div>

        {loading ? (
          <div className="py-8 text-center text-xs text-slate-400">در حال بررسی سرویس‌ها...</div>
        ) : health?.ok ? (
          <div className="space-y-4">
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3 text-emerald-800 text-xs font-bold">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>
                سرویس API بک‌اند و دیتابیس MongoDB بدون خطا فعال و آماده سرویس‌دهی هستند.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <span className="text-slate-400 block mb-1">موتور دیتابیس:</span>
                <span className="font-mono font-bold text-slate-800 flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-secondary" />
                  {health.driver || 'mongodb-document-store'}
                </span>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <span className="text-slate-400 block mb-1">تعداد محصولات:</span>
                <span className="font-black text-primary text-sm tabular-nums">
                  {health.collections?.products ?? 0} کالا
                </span>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <span className="text-slate-400 block mb-1">تعداد دسته‌بندی‌ها:</span>
                <span className="font-black text-primary text-sm tabular-nums">
                  {health.collections?.categories ?? 0} دسته
                </span>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 text-xs text-slate-600 space-y-2 leading-relaxed">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-secondary" />
                <span>معماری یکپارچه بدون نیاز به کانفیگ دستی</span>
              </div>
              <p>
                تمامی کالکشن‌های فروشگاه در مسیر <code className="font-mono">backend/database/mongodb/*.json</code> ذخیره شده و از طریق هسته MongoDB به صورت خودکار خوانده و نوشته می‌شوند.
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-rose-50 text-rose-600 p-4 rounded-2xl text-xs font-bold">
            خطا در ارتباط با API: {health?.error || 'پاسخی دریافت نشد'}
          </div>
        )}
      </div>
    </div>
  );
};

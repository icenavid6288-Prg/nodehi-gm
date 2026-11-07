import React, { useEffect, useState, useMemo } from 'react';
import { HelpCircle, ChevronDown, Search } from 'lucide-react';
import { api } from '../lib/api';
import { SeoHead } from '../components/SeoHead';
import { buildFaqSchema } from '../lib/seo';

export const Faq: React.FC = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState<number | null>(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getFaqs()
      .then((res) => {
        if (res.ok) setCategories(res.categories || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filteredCategories = useMemo(() => {
    return categories
      .filter((cat) => activeCategory === 'all' || cat.slug === activeCategory)
      .map((cat) => ({
        ...cat,
        faqs: (cat.faqs || []).filter(
          (f: any) =>
            !search ||
            f.question.includes(search) ||
            f.answer.includes(search)
        ),
      }))
      .filter((cat) => cat.faqs.length > 0);
  }, [categories, activeCategory, search]);

  const faqSchema = useMemo(() => buildFaqSchema(categories), [categories]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
      <SeoHead
        title="سوالات متداول خرید، ارسال و گارانتی"
        description="پاسخ به پرتکرارترین سوالات درباره نحوه ثبت سفارش، شرایط خرید اقساطی، ارسال اکسپرس و گارانتی اصالت کالا در فروشگاه نودهی."
        canonicalPath="/faq"
        schemas={faqSchema ? [faqSchema] : []}
      />

      <div className="text-center space-y-3">
        <div className="w-14 h-14 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center mx-auto">
          <HelpCircle className="w-7 h-7" />
        </div>
        <h1 className="text-3xl font-black text-slate-900">سوالات متداول</h1>
        <p className="text-sm text-slate-500">
          پاسخ به پرتکرارترین پرسش‌ها درباره نحوه خرید، ارسال، گارانتی و شرایط اقساط
        </p>

        <div className="max-w-md mx-auto relative pt-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو در سوالات..."
            className="w-full bg-white border border-slate-200 rounded-2xl py-3 pr-10 pl-4 text-sm outline-none focus:border-secondary"
          />
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 mt-1" />
        </div>

        {/* Category Filter Tabs */}
        {categories.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 pt-3">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                activeCategory === 'all'
                  ? 'bg-primary text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-secondary'
              }`}
            >
              همه موضوعات
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.slug)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                  activeCategory === cat.slug
                    ? 'bg-primary text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-secondary'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 bg-slate-200 rounded-2xl" />
          ))}
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          سوالی مطابق با جستجوی شما یافت نشد.
        </div>
      ) : (
        <div className="space-y-6">
          {filteredCategories.map((cat) => (
            <div key={cat.id} className="space-y-3">
              <h2 className="font-black text-base text-primary px-2">{cat.name}</h2>
              {cat.faqs.map((faq: any) => {
                const isOpen = openId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden transition-all"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? null : faq.id)}
                      className="w-full p-5 text-right flex items-center justify-between gap-4 font-bold text-sm text-slate-800 hover:text-primary"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                          isOpen ? 'rotate-180 text-secondary' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 pt-2 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

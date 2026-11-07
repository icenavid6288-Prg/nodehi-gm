import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { ArticleCard } from '../components/ArticleCard';
import { SeoHead } from '../components/SeoHead';

export const Blog: React.FC = () => {
  const [articles, setArticles] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCat, setSelectedCat] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getArticles(selectedCat || undefined)
      .then((res) => {
        if (res.ok) {
          setArticles(res.articles || []);
          setCategories(res.categories || []);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedCat]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-8">
      <SeoHead
        title="مجله تخصصی لوازم خانگی و راهنمای خرید جهیزیه"
        description="مقالات تخصصی بررسی، مقایسه، عیب‌یابی و راهنمای خرید انواع یخچال، ماشین لباسشویی، ظرفشویی و لوازم برقی در مجله نودهی."
        canonicalPath="/blog"
      />

      <div className="bg-white rounded-3xl border border-slate-200/80 p-8 text-center">
        <h1 className="text-3xl font-black text-slate-900 mb-2">مجله تخصصی لوازم خانگی نودهی</h1>
        <p className="text-sm text-slate-500 max-w-xl mx-auto">
          مقالات آموزشی، راهنمای خرید جهیزیه، ترفندهای کاهش مصرف انرژی و نگهداری اصولی از لوازم برقی
        </p>

        {categories.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
            <button
              type="button"
              onClick={() => setSelectedCat('')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                !selectedCat ? 'bg-primary text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              همه مقالات
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCat(cat.slug)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                  selectedCat === cat.slug
                    ? 'bg-primary text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-80 bg-slate-200 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </div>
  );
};

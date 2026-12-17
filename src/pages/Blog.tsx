import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { ArticleCard } from '../components/ArticleCard';
import { SeoHead } from '../components/SeoHead';
import { FALLBACK_ARTICLES, FALLBACK_ARTICLE_CATEGORIES } from '../lib/fallbackCatalog';

export const Blog: React.FC = () => {
  const [articles, setArticles] = useState<any[]>(FALLBACK_ARTICLES);
  const [categories, setCategories] = useState<any[]>(FALLBACK_ARTICLE_CATEGORIES);
  const [selectedCat, setSelectedCat] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getArticles(selectedCat || undefined)
      .then((res) => {
        if (res && res.ok && Array.isArray(res.articles)) {
          setArticles(res.articles);
          if (Array.isArray(res.categories) && res.categories.length > 0) {
            setCategories(res.categories);
          }
        } else {
          setArticles(
            selectedCat
              ? FALLBACK_ARTICLES.filter((a) => a.category?.slug === selectedCat)
              : FALLBACK_ARTICLES
          );
        }
      })
      .catch(() => {
        setArticles(
          selectedCat
            ? FALLBACK_ARTICLES.filter((a) => a.category?.slug === selectedCat)
            : FALLBACK_ARTICLES
        );
      })
      .finally(() => setLoading(false));
  }, [selectedCat]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-8">
      <SeoHead
        title="مقالات بررسی مشخصات و راهنمای خرید"
        description="مقالات بررسی مشخصات، مقایسه و راهنمای انتخاب انواع یخچال، ماشین لباسشویی، ظرفشویی و لوازم برقی در نودهی."
        canonicalPath="/blog"
      />

      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 text-center">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mb-2">مقالات بررسی مشخصات لوازم خانگی نودهی</h1>
        <p className="text-sm text-slate-500 max-w-xl mx-auto">
          مقالات آموزشی، راهنمای بررسی مشخصات فنی، ترفندهای کاهش مصرف انرژی و نگهداری از لوازم برقی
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

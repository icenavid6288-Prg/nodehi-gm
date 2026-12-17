import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Clock, ArrowRight } from 'lucide-react';
import { api } from '../lib/api';
import { formatDate, estimatePersianReadTime } from '../lib/format';
import { ProductCard } from '../components/ProductCard';
import { ArticleCard } from '../components/ArticleCard';
import { SeoHead } from '../components/SeoHead';
import { buildArticleSchema, buildBreadcrumbSchema } from '../lib/seo';
import { STUDIO_MEDIA, normalizePublicMediaUrl } from '../lib/siteConfig';
import { FALLBACK_ARTICLES, FALLBACK_PRODUCTS } from '../lib/fallbackCatalog';

export const BlogPost: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    api
      .getArticle(slug)
      .then((res) => {
        if (res && res.ok && res.article) {
          setData(res);
        } else {
          const fb = FALLBACK_ARTICLES.find((a) => a.slug === slug);
          if (fb) {
            setData({
              ok: true,
              article: fb,
              relatedArticles: FALLBACK_ARTICLES.filter((a) => a.slug !== slug).slice(0, 2),
              relatedProducts: FALLBACK_PRODUCTS.slice(0, 4),
            });
          } else {
            setData(null);
          }
        }
      })
      .catch(() => {
        const fb = FALLBACK_ARTICLES.find((a) => a.slug === slug);
        if (fb) {
          setData({
            ok: true,
            article: fb,
            relatedArticles: FALLBACK_ARTICLES.filter((a) => a.slug !== slug).slice(0, 2),
            relatedProducts: FALLBACK_PRODUCTS.slice(0, 4),
          });
        } else {
          setData(null);
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const article = data?.article;

  const seoSchemas = useMemo(() => {
    if (!article) return [];
    return [
      buildArticleSchema(article),
      buildBreadcrumbSchema([
        { name: 'صفحه اصلی', path: '/' },
        { name: 'مجله نودهی', path: '/blog' },
        { name: article.title, path: `/blog/${article.slug}` },
      ]),
    ];
  }, [article]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 animate-pulse space-y-6">
        <div className="h-80 bg-slate-200 rounded-3xl" />
        <div className="h-64 bg-slate-200 rounded-3xl" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <SeoHead
          title="مقاله مورد نظر یافت نشد"
          description="مقاله درخواستی در بخش مقالات لوازم خانگی نودهی یافت نشد."
          noindex
        />
        <h1 className="text-xl font-black text-slate-800">مقاله مورد نظر یافت نشد</h1>
        <Link to="/blog" className="inline-block bg-primary text-white px-6 py-3 rounded-xl text-xs font-bold">
          بازگشت به مقالات
        </Link>
      </div>
    );
  }

  const coverImg = normalizePublicMediaUrl(article.image || article.cover_image) || STUDIO_MEDIA.kitchenFridge;
  const readTimeLabel = estimatePersianReadTime(article.body || article.content || article.excerpt, 1);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-12">
      <SeoHead
        title={article.title}
        description={article.excerpt}
        canonicalPath={`/blog/${article.slug}`}
        ogImage={coverImg}
        ogType="article"
        schemas={seoSchemas}
      />

      <Link
        to="/blog"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-primary"
      >
        <ArrowRight className="w-4 h-4" />
        <span>بازگشت به لیست مقالات</span>
      </Link>

      <article className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs">
        <div className="aspect-[21/9] bg-slate-100 overflow-hidden">
          <img
            src={coverImg}
            alt={article.title}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = STUDIO_MEDIA.kitchenFridge;
            }}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
            {article.category && (
              <span className="bg-secondary/10 text-secondary-dark font-bold px-3 py-1 rounded-full">
                {article.category.name}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {article.date || formatDate(article.published_at)}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {readTimeLabel}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
            {article.title}
          </h1>

          <p className="text-sm font-bold text-slate-600 bg-slate-50 p-5 rounded-2xl border border-slate-200/80 leading-relaxed">
            {article.excerpt}
          </p>

          <div className="text-sm text-slate-700 leading-loose space-y-4 whitespace-pre-line">
            {article.body || article.content}
          </div>
        </div>
      </article>

      {data.relatedArticles && data.relatedArticles.length > 0 && (
        <section>
          <h2 className="text-xl font-black text-slate-900 mb-6">مقالات مرتبط</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.relatedArticles.map((rel: any) => (
              <ArticleCard key={rel.id} article={rel} />
            ))}
          </div>
        </section>
      )}

      {data.relatedProducts && data.relatedProducts.length > 0 && (
        <section>
          <h2 className="text-xl font-black text-slate-900 mb-6">محصولات پیشنهادی مرتبط</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {data.relatedProducts.map((p: any) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

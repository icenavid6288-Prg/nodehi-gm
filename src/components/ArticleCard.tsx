import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { formatDate, estimatePersianReadTime } from '../lib/format';
import { STUDIO_MEDIA, normalizePublicMediaUrl } from '../lib/siteConfig';

export const ArticleCard: React.FC<{ article: any }> = ({ article }) => {
  const imageSrc =
    normalizePublicMediaUrl(article.image || article.cover_image) || STUDIO_MEDIA.kitchenFridge;
  const readTimeLabel = estimatePersianReadTime(
    article.body || article.content || article.excerpt,
    1
  );
  const pubDate = article.date || formatDate(article.published_at);

  return (
    <Link
      to={`/blog/${article.slug}`}
      className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden flex flex-col justify-between transition-all duration-300 hover:shadow-xl hover:border-secondary/40 hover:-translate-y-1"
    >
      <div>
        <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
          <img
            src={imageSrc}
            alt={article.title}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = STUDIO_MEDIA.kitchenFridge;
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>

        <div className="p-5">
          <div className="text-xs text-slate-500 font-medium mb-2.5 flex items-center gap-1.5 flex-wrap">
            {article.category && (
              <>
                <span className="text-secondary-dark font-bold">{article.category.name}</span>
                <span>·</span>
              </>
            )}
            <span>{readTimeLabel}</span>
            <span>·</span>
            <span>{pubDate}</span>
          </div>

          <h3 className="text-base font-extrabold text-slate-800 mb-2 line-clamp-2 group-hover:text-primary transition-colors leading-relaxed">
            {article.title}
          </h3>

          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {article.excerpt}
          </p>
        </div>
      </div>

      <div className="px-5 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-secondary">
        <span>مطالعه کامل راهنما</span>
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
      </div>
    </Link>
  );
};

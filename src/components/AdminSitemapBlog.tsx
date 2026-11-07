import React, { useState } from 'react';
import {
  Globe,
  FileCode2,
  RefreshCw,
  Plus,
  Trash2,
  ExternalLink,
  Copy,
  CheckCircle2,
  BookOpen,
  Package,
  Layers,
  Search,
  Sparkles,
  Eye,
} from 'lucide-react';
import { api } from '../lib/api';
import { buildDynamicSitemapXml } from '../lib/sitemap';

interface AdminSitemapBlogProps {
  products: any[];
  categories: any[];
  brands: any[];
  articles: any[];
  setArticles: React.Dispatch<React.SetStateAction<any[]>>;
  articleCategories: any[];
  sitemapData: {
    xml: string;
    stats: any;
    urls: any[];
  } | null;
  setSitemapData: React.Dispatch<React.SetStateAction<any>>;
  showToast: (msg: string) => void;
}

export const AdminSitemapBlogView: React.FC<AdminSitemapBlogProps> = ({
  products,
  categories,
  brands,
  articles,
  setArticles,
  articleCategories,
  sitemapData,
  setSitemapData,
  showToast,
}) => {
  const [regenerating, setRegenerating] = useState(false);
  const [urlFilter, setUrlFilter] = useState<'all' | 'product' | 'article' | 'category' | 'static'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showXmlPreview, setShowXmlPreview] = useState(false);

  // New Blog Post State
  const [newTitle, setNewTitle] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newCategoryId, setNewCategoryId] = useState<number>(1);
  const [newAuthor, setNewAuthor] = useState('تحریریه تخصصی نودهی');
  const [newReadTime, setNewReadTime] = useState('۶ دقیقه');
  const [newCoverImage, setNewCoverImage] = useState('/src/assets/images/hero_modern_kitchen_1794039281589.jpg');
  const [newExcerpt, setNewExcerpt] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newTags, setNewTags] = useState('لوازم خانگی, راهنمای خرید, بهینه‌سازی مصرف انرژی');
  const [creatingArticle, setCreatingArticle] = useState(false);

  const originUrl = typeof window !== 'undefined' ? window.location.origin : 'https://nodehi.ir';

  // Fallback to client-computed dynamic sitemap if not yet loaded from backend
  const computedSitemap = React.useMemo(() => {
    if (sitemapData && sitemapData.xml && sitemapData.stats) {
      return sitemapData;
    }
    return buildDynamicSitemapXml({
      baseUrl: originUrl,
      products,
      articles,
      categories,
      brands,
    });
  }, [sitemapData, originUrl, products, articles, categories, brands]);

  const handleRegenerateSitemap = async () => {
    setRegenerating(true);
    try {
      const res = await api.regenerateAdminSitemap(originUrl);
      if (res.ok) {
        setSitemapData({
          xml: res.xml,
          stats: res.stats,
          urls: res.urls || [],
        });
        showToast(
          res.message ||
            `نقشه سایت (sitemap.xml) با ${res.stats?.totalUrls || 0} آدرس فعال بازسازی شد.`
        );
      }
    } catch (err: any) {
      showToast(err.message || 'خطا در بازسازی نقشه سایت');
    } finally {
      setRegenerating(false);
    }
  };

  const handleCopySitemapUrl = () => {
    const fullUrl = `${originUrl}/sitemap.xml`;
    navigator.clipboard?.writeText(fullUrl);
    showToast(`آدرس نقشه سایت کپی شد: ${fullUrl}`);
  };

  const handleCopyXmlContent = () => {
    navigator.clipboard?.writeText(computedSitemap.xml);
    showToast('کد کامل فایل XML نقشه سایت در حافظه کپی شد.');
  };

  const handleCreateArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setCreatingArticle(true);
    try {
      const res = await api.createAdminArticle({
        title: newTitle.trim(),
        slug:
          newSlug.trim() ||
          newTitle
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
            .replace(/^-+|-+$/g, ''),
        category_id: newCategoryId,
        author: newAuthor,
        read_time: newReadTime,
        cover_image: newCoverImage,
        excerpt: newExcerpt.trim() || newTitle.trim(),
        content: newContent.trim() || newExcerpt.trim() || newTitle.trim(),
        tags: newTags
          .split(/[،,]/)
          .map((t) => t.trim())
          .filter(Boolean),
        is_published: true,
      });

      if (res.ok && res.article) {
        setArticles((prev) => [res.article, ...prev]);
        setNewTitle('');
        setNewSlug('');
        setNewExcerpt('');
        setNewContent('');
        // Refresh full sitemap payload so the URL list and XML preview reflect the new blog post immediately
        const smRes = await api.getAdminSitemap();
        if (smRes.ok) {
          setSitemapData({
            xml: smRes.xml,
            stats: smRes.stats,
            urls: smRes.urls || [],
          });
        }
        showToast(
          res.message ||
            'مقاله جدید منتشر شد و به صورت خودکار به فایل sitemap.xml اضافه گردید.'
        );
      }
    } catch (err: any) {
      showToast(err.message || 'خطا در انتشار مقاله جدید');
    } finally {
      setCreatingArticle(false);
    }
  };

  const handleToggleArticlePublish = async (article: any) => {
    const nextPublished = article.is_published === false ? true : false;
    try {
      const res = await api.updateAdminArticle(article.id, { is_published: nextPublished });
      if (res.ok) {
        setArticles((prev) =>
          prev.map((a) => (a.id === article.id ? { ...a, is_published: nextPublished } : a))
        );
        const smRes = await api.getAdminSitemap();
        if (smRes.ok) {
          setSitemapData({
            xml: smRes.xml,
            stats: smRes.stats,
            urls: smRes.urls || [],
          });
        }
        showToast(
          nextPublished
            ? `مقاله «${article.title}» منتشر و در sitemap.xml فعال شد.`
            : `مقاله «${article.title}» به حالت پیش‌نویس تغییر یافت و از sitemap.xml خارج شد.`
        );
      }
    } catch (err: any) {
      showToast(err.message || 'خطا در تغییر وضعیت انتشار مقاله');
    }
  };

  const handleDeleteArticle = async (id: number) => {
    try {
      const res = await api.deleteAdminArticle(id);
      if (res.ok) {
        setArticles((prev) => prev.filter((a) => a.id !== id));
        const smRes = await api.getAdminSitemap();
        if (smRes.ok) {
          setSitemapData({
            xml: smRes.xml,
            stats: smRes.stats,
            urls: smRes.urls || [],
          });
        }
        showToast(res.message || 'مقاله حذف شد و نقشه سایت (sitemap.xml) به‌روزرسانی گردید.');
      }
    } catch (err: any) {
      showToast(err.message || 'خطا در حذف مقاله');
    }
  };

  const filteredUrls = (computedSitemap.urls || []).filter((u: any) => {
    const matchesType =
      urlFilter === 'all' ||
      u.type === urlFilter ||
      (urlFilter === 'category' && (u.type === 'category' || u.type === 'brand'));
    const matchesSearch =
      !searchQuery.trim() ||
      String(u.loc || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(u.title || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Dynamic Sitemap.xml Generator Status & Controls */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
              <Globe className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black text-slate-900">
                  موتور تولید خودکار نقشه سایت پویا (Dynamic Sitemap.xml Generator)
                </h2>
                <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-black flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>بروزرسانی آنی (Auto-Sync)</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                به محض افزودن، ویرایش یا حذف هر محصول یا مقاله وبلاگ، فایل{' '}
                <code className="font-mono text-primary">/sitemap.xml</code> به همراه تگ‌های تصویر گوگل (
                <code className="font-mono">image:image</code>) و زمان دقیق آخرین تغییر (
                <code className="font-mono">lastmod</code>) به صورت خودکار بازسازی می‌شود.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowXmlPreview((prev) => !prev)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <FileCode2 className="w-4 h-4 text-primary" />
              <span>{showXmlPreview ? 'بستن پیش‌نمایش کد XML' : 'مشاهده کد خام XML'}</span>
            </button>
            <button
              type="button"
              onClick={handleRegenerateSitemap}
              disabled={regenerating}
              className="px-4 py-2.5 rounded-xl bg-secondary hover:bg-secondary-dark text-white font-black text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${regenerating ? 'animate-spin' : ''}`} />
              <span>
                {regenerating ? 'در حال بازسازی نقشه سایت...' : 'بازسازی فوری نقشه سایت (Sitemap.xml)'}
              </span>
            </button>
          </div>
        </div>

        {/* Live Sitemap Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-3.5">
            <span className="text-[11px] text-slate-500 block">کل آدرس‌های نقشه سایت</span>
            <strong className="text-lg font-black text-primary font-mono tabular-nums mt-1 block">
              {computedSitemap.stats?.totalUrls || 0} URL
            </strong>
          </div>
          <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-3.5">
            <span className="text-[11px] text-slate-500 block">محصولات فعال ایندکس‌شده</span>
            <strong className="text-lg font-black text-emerald-700 font-mono tabular-nums mt-1 block">
              {computedSitemap.stats?.productsCount || 0} کالا
            </strong>
          </div>
          <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-3.5">
            <span className="text-[11px] text-slate-500 block">مقالات وبلاگ ایندکس‌شده</span>
            <strong className="text-lg font-black text-secondary font-mono tabular-nums mt-1 block">
              {computedSitemap.stats?.articlesCount || 0} مقاله
            </strong>
          </div>
          <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-3.5">
            <span className="text-[11px] text-slate-500 block">دسته‌بندی‌ها و برندها</span>
            <strong className="text-lg font-black text-slate-800 font-mono tabular-nums mt-1 block">
              {(computedSitemap.stats?.categoriesCount || 0) + (computedSitemap.stats?.brandsCount || 0)} صفحه
            </strong>
          </div>
          <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-3.5">
            <span className="text-[11px] text-slate-500 block">صفحات ثابت فروشگاهی</span>
            <strong className="text-lg font-black text-slate-800 font-mono tabular-nums mt-1 block">
              {computedSitemap.stats?.staticCount || 12} صفحه
            </strong>
          </div>
          <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-3.5">
            <span className="text-[11px] text-slate-500 block">آخرین بروزرسانی خودکار</span>
            <strong
              className="text-xs font-black text-slate-800 font-mono tabular-nums mt-1.5 block truncate"
              dir="ltr"
            >
              {computedSitemap.stats?.lastModified || 'هم‌اکنون'}
            </strong>
          </div>
        </div>

        {/* Sitemap Endpoint Bar */}
        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold text-slate-500 block">
              آدرس رسمی نقشه سایت جهت ثبت در Google Search Console:
            </span>
            <code className="text-xs font-mono font-black text-primary" dir="ltr">
              {originUrl}/sitemap.xml
            </code>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopySitemapUrl}
              className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>کپی لینک Sitemap</span>
            </button>
            <button
              type="button"
              onClick={handleCopyXmlContent}
              className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span>کپی کد XML</span>
            </button>
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-xl bg-primary text-white text-xs font-bold flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>باز کردن /sitemap.xml</span>
            </a>
          </div>
        </div>

        {/* Collapsible Raw XML Inspector */}
        {showXmlPreview && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-700">
                خروجی زنده استاندارد Sitemap 0.9 + Google Image Sitemap 1.1:
              </span>
              <span className="text-[11px] font-mono text-slate-400" dir="ltr">
                Content-Type: application/xml; charset=utf-8
              </span>
            </div>
            <pre
              className="bg-slate-900 text-emerald-300 p-4 rounded-2xl text-[11px] font-mono overflow-x-auto max-h-80 leading-relaxed"
              dir="ltr"
            >
              {computedSitemap.xml}
            </pre>
          </div>
        )}

        {/* Indexed URLs Explorer Table */}
        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all', label: `همه آدرس‌ها (${computedSitemap.urls?.length || 0})` },
                { id: 'product', label: `محصولات (${computedSitemap.stats?.productsCount || 0})` },
                { id: 'article', label: `مقالات وبلاگ (${computedSitemap.stats?.articlesCount || 0})` },
                {
                  id: 'category',
                  label: `دسته‌بندی و برند (${(computedSitemap.stats?.categoriesCount || 0) + (computedSitemap.stats?.brandsCount || 0)})`,
                },
                { id: 'static', label: `صفحات اصلی (${computedSitemap.stats?.staticCount || 12})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setUrlFilter(tab.id as any)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    urlFilter === tab.id
                      ? 'bg-primary text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجو در آدرس‌ها یا عناوین..."
                className="bg-slate-50 border border-slate-200 rounded-xl py-2 pr-8 pl-3 text-xs w-60"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div className="overflow-x-auto max-h-80 border border-slate-100 rounded-2xl">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 sticky top-0">
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 px-3">نوع صفحه</th>
                  <th className="py-2.5 px-3">عنوان سئو / <code className="font-mono">image:title</code></th>
                  <th className="py-2.5 px-3">آدرس کامل (<code className="font-mono">loc</code>)</th>
                  <th className="py-2.5 px-3">آخرین تغییر (<code className="font-mono">lastmod</code>)</th>
                  <th className="py-2.5 px-3">بازه خزش (<code className="font-mono">changefreq</code>)</th>
                  <th className="py-2.5 px-3">اولویت (<code className="font-mono">priority</code>)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUrls.slice(0, 40).map((u: any, idx: number) => (
                  <tr key={`${u.loc}-${idx}`} className="hover:bg-slate-50/80">
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          u.type === 'product'
                            ? 'bg-emerald-50 text-emerald-700'
                            : u.type === 'article'
                            ? 'bg-sky-50 text-sky-700'
                            : u.type === 'category' || u.type === 'brand'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {u.type === 'product'
                          ? 'محصول'
                          : u.type === 'article'
                          ? 'مقاله وبلاگ'
                          : u.type === 'category'
                          ? 'دسته‌بندی'
                          : u.type === 'brand'
                          ? 'برند'
                          : 'صفحه ثابت'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-bold text-slate-800 max-w-xs truncate">
                      {u.title || '—'}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-primary max-w-sm truncate" dir="ltr">
                      {u.loc}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600 tabular-nums" dir="ltr">
                      {u.lastmod}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600" dir="ltr">
                      {u.changefreq}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] font-bold text-slate-800 tabular-nums" dir="ltr">
                      {u.priority}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Blog Posts (Articles) Management with Live Sitemap Sync */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Create New Blog Post Form */}
        <form
          onSubmit={handleCreateArticle}
          className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4 h-fit"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-secondary" />
              <span>انتشار مقاله جدید در مجله نودهی</span>
            </h3>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
              ثبت خودکار در Sitemap.xml
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">عنوان مقاله *</label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="مثلاً: راهنمای خرید بهترین ظرفشویی ۱۴ نفره در سال ۱۴۰۴"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs font-bold"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                نامک سئو (Slug انگلیسی)
              </label>
              <input
                type="text"
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value)}
                placeholder="best-dishwasher-guide-2026"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-mono text-left"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">دسته‌بندی مقاله</label>
              <select
                value={newCategoryId}
                onChange={(e) => setNewCategoryId(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-bold"
              >
                {(articleCategories.length > 0
                  ? articleCategories
                  : [
                      { id: 1, name: 'راهنمای خرید' },
                      { id: 2, name: 'بررسی فناوری' },
                      { id: 3, name: 'نگهداری و بهینه‌سازی' },
                    ]
                ).map((cat: any) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">نویسنده</label>
              <input
                type="text"
                value={newAuthor}
                onChange={(e) => setNewAuthor(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">زمان مطالعه</label>
              <input
                type="text"
                value={newReadTime}
                onChange={(e) => setNewReadTime(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              چکیده سئو (Meta Description مقاله)
            </label>
            <textarea
              rows={2}
              value={newExcerpt}
              onChange={(e) => setNewExcerpt(e.target.value)}
              placeholder="خلاصه ۱ تا ۲ خطی مقاله برای نمایش در نتایج گوگل و کارت‌های مجله..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">متن کامل مقاله</label>
            <textarea
              rows={4}
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="متن کامل مقاله تخصصی..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs leading-relaxed"
            />
          </div>

          <button
            type="submit"
            disabled={creatingArticle}
            className="w-full py-3 rounded-xl bg-primary hover:bg-primary-light text-white font-black text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>
              {creatingArticle
                ? 'در حال انتشار و ثبت در نقشه سایت...'
                : 'انتشار مقاله و بروزرسانی خودکار Sitemap.xml'}
            </span>
          </button>
        </form>

        {/* Published Blog Articles List */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-black text-slate-900">
                فهرست مقالات مجله نودهی ({articles.length} مقاله)
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                هر مقاله منتشرشده به صورت خودکار دارای لینک اختصاصی در{' '}
                <code className="font-mono text-primary">/sitemap.xml</code> و اسکیمای JSON-LD است.
              </p>
            </div>
            <a
              href="/blog"
              target="_blank"
              rel="noreferrer"
              className="text-xs font-bold text-secondary hover:underline flex items-center gap-1"
            >
              <span>مشاهده مجله در سایت</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="space-y-3">
            {articles.map((art) => {
              const isPublished = art.is_published !== false;
              return (
                <div
                  key={art.id}
                  className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-black text-slate-900">{art.title}</span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          isPublished
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {isPublished ? 'در Sitemap.xml فعال است' : 'پیش‌نویس (خارج از Sitemap)'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-slate-500 font-mono" dir="ltr">
                      <span>/blog/{art.slug}</span>
                      <span>·</span>
                      <span>{art.updated_at || art.date || '۱۴۰۳/۰۸/۱۵'}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleArticlePublish(art)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer ${
                        isPublished
                          ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                          : 'bg-emerald-600 border-emerald-600 text-white'
                      }`}
                    >
                      {isPublished ? 'تبدیل به پیش‌نویس' : 'انتشار در نقشه سایت'}
                    </button>
                    <a
                      href={`/blog/${art.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-primary"
                      title="مشاهده مقاله"
                    >
                      <Eye className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDeleteArticle(art.id)}
                      className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer"
                      title="حذف مقاله"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

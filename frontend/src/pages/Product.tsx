import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  ShieldCheck,
  Truck,
  Star,
  Check,
  Bell,
  MessageSquare,
  Heart,
  ArrowLeftRight,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { api } from '../lib/api';
import { formatPrice, formatDate } from '../lib/format';
import { useCart } from '../context/CartContext';
import { ProductCard } from '../components/ProductCard';
import { ProductImage } from '../components/ProductImage';
import { SeoHead } from '../components/SeoHead';
import { buildProductSchema, buildBreadcrumbSchema } from '../lib/seo';
import { calculateDiscountPercent } from '../lib/commerce';
import {
  getCanonicalProductPath,
  isLegacyProductSlug,
  resolveCanonicalProductSlug,
} from '../lib/productSlugs';
import { STUDIO_MEDIA, isRealProductPhoto, normalizePublicMediaUrl } from '../lib/siteConfig';
import { getFallbackProductBySlug } from '../lib/fallbackCatalog';

export const Product: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'specs' | 'desc' | 'reviews'>('specs');
  const [addedMessage, setAddedMessage] = useState(false);

  // Review Form State
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewStatus, setReviewStatus] = useState<string | null>(null);

  // Stock alert state
  const [alertPhone, setAlertPhone] = useState('');
  const [alertStatus, setAlertStatus] = useState<string | null>(null);

  const {
    addToCart,
    toggleWishlist,
    isInWishlist,
    toggleCompare,
    isInCompare,
  } = useCart();

  const applyProductPayload = useCallback(
    (payload: any, rawSlug: string) => {
      if (payload?.product?.slug && payload.product.slug !== rawSlug) {
        navigate(getCanonicalProductPath(payload.product), { replace: true });
      }
      setData(payload);
      const colors = payload.product.colors || [];
      setSelectedColor(colors.length > 0 ? colors[0] : '');
      const initialImg = normalizePublicMediaUrl(
        payload.product.thumbnail || (payload.product.images && payload.product.images[0]) || ''
      );
      setSelectedImage(initialImg);
    },
    [navigate]
  );

  const loadProduct = useCallback(async () => {
    if (!slug) return;
    // Redirect legacy/alias slugs immediately to canonical product URL
    if (isLegacyProductSlug(slug)) {
      navigate(getCanonicalProductPath(slug), { replace: true });
      return;
    }

    const canonicalSlug = resolveCanonicalProductSlug(slug);
    setLoading(true);
    setUsingFallback(false);
    try {
      const res = await api.getProduct(canonicalSlug);
      if (res && res.ok && res.product) {
        applyProductPayload(res, slug);
      } else {
        const fb = getFallbackProductBySlug(canonicalSlug);
        if (fb) {
          applyProductPayload(fb, slug);
          setUsingFallback(true);
        } else {
          setData(null);
        }
      }
    } catch {
      const fb = getFallbackProductBySlug(canonicalSlug);
      if (fb) {
        applyProductPayload(fb, slug);
        setUsingFallback(true);
      } else {
        setData(null);
      }
    } finally {
      setLoading(false);
    }
  }, [slug, navigate, applyProductPayload]);

  useEffect(() => {
    void loadProduct();
  }, [loadProduct]);

  const product = data?.product;
  const reviews = data?.reviews || [];
  const related = data?.related || [];

  const seoSchemas = useMemo(() => {
    if (!product) return [];
    const crumbs = [
      { name: 'صفحه اصلی', path: '/' },
      { name: 'فروشگاه', path: '/shop' },
    ];
    if (product.category) {
      crumbs.push({
        name: product.category.name_fa,
        path: `/shop?category=${product.category.slug}`,
      });
    }
    crumbs.push({ name: product.name, path: getCanonicalProductPath(product) });

    return [
      buildProductSchema(product, reviews),
      buildBreadcrumbSchema(crumbs),
    ];
  }, [product, reviews]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 animate-pulse space-y-8">
        <div className="h-96 bg-slate-200 rounded-3xl" />
        <div className="h-64 bg-slate-200 rounded-3xl" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <SeoHead
          title="محصول مورد نظر یافت نشد"
          description="محصول درخواستی در کاتالوگ فروشگاه اینترنتی لوازم خانگی نودهی یافت نشد."
          noindex
        />
        <h1 className="text-2xl font-black text-slate-800">محصول مورد نظر یافت نشد</h1>
        <p className="text-xs sm:text-sm text-slate-500">
          ممکن است نشانی محصول تغییر کرده باشد یا این مدل از کاتالوگ خارج شده باشد.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to="/shop"
            className="inline-block bg-primary text-white px-6 py-3 rounded-xl text-sm font-bold"
          >
            بازگشت به فروشگاه
          </Link>
          <Link
            to="/"
            className="inline-block bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-3 rounded-xl text-sm font-bold"
          >
            صفحه اصلی
          </Link>
        </div>
      </div>
    );
  }

  const discountPercent = calculateDiscountPercent(product.price, product.compare_price);
  const wished = isInWishlist(product.id);
  const compared = isInCompare(product.id);

  const handleAddToCart = () => {
    addToCart(product, quantity, selectedColor, true);
    setAddedMessage(true);
    setTimeout(() => setAddedMessage(false), 2500);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product?.slug) return;
    try {
      const res = await api.submitReview(product.slug, {
        author_name: reviewName,
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      });
      if (res.ok) {
        setReviewStatus(res.message || 'دیدگاه شما با موفقیت ثبت و منتشر شد.');
        if (res.review) {
          setData((prev: any) => ({
            ...prev,
            reviews: [res.review, ...(prev?.reviews || [])],
          }));
        }
        setReviewName('');
        setReviewTitle('');
        setReviewComment('');
      }
    } catch (err: any) {
      setReviewStatus(err.message || 'خطا در ثبت دیدگاه');
    }
  };

  const handleStockAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.createStockAlert({ product_id: product.id, phone: alertPhone });
      if (res.ok) setAlertStatus(res.message);
    } catch (err: any) {
      setAlertStatus(err.message);
    }
  };

  const realGalleryImages = Array.from(
    new Set(
      [product.thumbnail, ...(product.images || [])]
        .map((u) => normalizePublicMediaUrl(u))
        .filter((u) => isRealProductPhoto(u))
    )
  );
  const canonicalPath = getCanonicalProductPath(product);
  const ogImage = realGalleryImages[0] || STUDIO_MEDIA.kitchenFridge;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-10">
      <SeoHead
        title={`خرید و قیمت ${product.name}`}
        description={
          product.short_description ||
          `بررسی مشخصات فنی و استعلام خرید ${product.name} در فروشگاه لوازم خانگی نودهی.`
        }
        canonicalPath={canonicalPath}
        ogImage={ogImage}
        ogType="product"
        schemas={seoSchemas}
      />

      {usingFallback && (
        <div
          role="status"
          className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-xs text-amber-900"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>اطلاعات این محصول از کاتالوگ آفلاین نمایش داده شده است (قیمت و موجودی را تلفنی استعلام کنید).</span>
          </div>
          <button
            type="button"
            onClick={() => void loadProduct()}
            className="inline-flex items-center gap-1.5 font-bold bg-white border border-amber-300 px-3 py-1.5 rounded-xl hover:bg-amber-100 shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>تلاش مجدد</span>
          </button>
        </div>
      )}

      {/* Breadcrumbs */}
      <nav aria-label="مسیر صفحه" className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
        <Link to="/" className="hover:text-primary">
          صفحه اصلی
        </Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-primary">
          فروشگاه
        </Link>
        {product.category && (
          <>
            <span>/</span>
            <Link to={`/shop?category=${product.category.slug}`} className="hover:text-primary">
              {product.category.name_fa}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-slate-800 font-bold">{product.name}</span>
      </nav>

      {/* Main Product Showcase */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 shadow-xs">
        {/* Image Gallery */}
        <div className="lg:col-span-5 flex flex-col gap-3 sm:gap-4">
          <div className="aspect-square bg-slate-50 rounded-2xl p-4 sm:p-6 flex items-center justify-center relative border border-slate-100 overflow-hidden">
            {discountPercent > 0 && (
              <span className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 bg-rose-600 text-white text-[11px] sm:text-xs font-extrabold px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl shadow-xs tabular-nums">
                {discountPercent}٪ تخفیف ویژه
              </span>
            )}
            <ProductImage
              src={selectedImage || product.thumbnail}
              alt={product.name}
              brandName={product.brand?.name_fa}
              categorySlug={product.category?.slug}
              categoryName={product.category?.name_fa}
              className="w-full h-full object-cover rounded-xl"
            />
          </div>

          {realGalleryImages.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {realGalleryImages.map((imgUrl: string, idx: number) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(imgUrl)}
                  className={`w-16 h-16 rounded-xl bg-slate-50 p-1.5 border transition-all shrink-0 overflow-hidden ${
                    selectedImage === imgUrl
                      ? 'border-secondary ring-2 ring-secondary/20'
                      : 'border-slate-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={imgUrl} alt="" className="w-full h-full object-cover rounded-lg" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details & Contiguous Purchase Module */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="text-xs text-slate-500 font-medium flex items-center gap-2 flex-wrap">
                {product.brand && (
                  <Link
                    to={`/shop?brand=${product.brand.slug}`}
                    className="text-secondary-dark font-extrabold hover:underline"
                  >
                    برند {product.brand.name_fa}
                  </Link>
                )}
                <span>·</span>
                <span className="font-mono">SKU: {product.sku}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors ${
                    wished
                      ? 'bg-rose-50 border-rose-200 text-rose-600'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${wished ? 'fill-rose-500 text-rose-500' : ''}`} />
                  <span>{wished ? 'در علاقه‌مندی‌ها' : 'علاقه‌مندی'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleCompare(product)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors ${
                    compared
                      ? 'bg-secondary text-white border-secondary'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  <span>مقایسه</span>
                </button>
              </div>
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug mb-1.5">
              {product.name}
            </h1>
            {product.name_en && (
              <p className="text-xs text-slate-400 font-mono mb-4">{product.name_en}</p>
            )}

            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              {product.short_description}
            </p>

            {/* Key Highlights */}
            {product.features && product.features.length > 0 && (
              <div className="mb-6">
                <h3 className="text-xs font-bold text-slate-700 mb-2.5">ویژگی‌های برجسته دستگاه:</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {product.features.map((feat: string, i: number) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 text-xs text-slate-700 bg-slate-50 px-3 py-2 rounded-xl border border-slate-100"
                    >
                      <Check className="w-3.5 h-3.5 text-secondary shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Color Selector */}
            {product.colors && product.colors.length > 0 && (
              <div className="mb-6">
                <span className="text-xs font-bold text-slate-700 block mb-2">
                  رنگ انتخابی: <span className="text-primary">{selectedColor}</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color: string) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                        selectedColor === color
                          ? 'border-primary bg-primary text-white shadow-xs'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Contiguous Purchase & Warranty Box */}
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/80 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 pb-4 border-b border-slate-200/70">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-secondary shrink-0" />
                <span>{product.warranty || 'وضعیت گارانتی: نامشخص / پیش از خرید استعلام شود'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-primary shrink-0" />
                <span>شرایط و هزینه ارسال پیش از ثبت نهایی سفارش اعلام و هماهنگ می‌شود</span>
              </div>
            </div>

            {product.stock > 0 ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  {product.compare_price && product.compare_price > product.price && (
                    <div className="text-xs text-slate-400 line-through tabular-nums">
                      {formatPrice(product.compare_price)} تومان
                    </div>
                  )}
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl sm:text-3xl font-black text-primary tabular-nums">
                      {formatPrice(product.price)}
                    </span>
                    <span className="text-xs font-bold text-slate-600">تومان</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-slate-200 bg-white rounded-xl">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="px-3 py-2.5 text-slate-600 hover:text-primary font-bold"
                    >
                      -
                    </button>
                    <span className="px-3 text-sm font-bold tabular-nums">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                      className="px-3 py-2.5 text-slate-600 hover:text-primary font-bold"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddToCart}
                    data-testid="add-to-cart-btn"
                    className="flex-1 sm:flex-initial bg-accent hover:bg-accent-dark text-white font-black px-6 py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 shadow-md transition-all"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>{addedMessage ? 'به سبد اضافه شد!' : 'افزودن به سبد خرید'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="text-rose-600 font-bold text-sm">
                  این محصول در حال حاضر ناموجود است.
                </div>
                <form onSubmit={handleStockAlert} className="flex gap-2">
                  <input
                    type="tel"
                    value={alertPhone}
                    onChange={(e) => setAlertPhone(e.target.value)}
                    placeholder="شماره موبایل برای اطلاع از موجودی..."
                    className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs"
                    required
                  />
                  <button
                    type="submit"
                    className="bg-primary text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>خبرم کن</span>
                  </button>
                </form>
                {alertStatus && <p className="text-xs text-emerald-600 font-bold">{alertStatus}</p>}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs: Specs, Description, Reviews */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-8">
        <div className="flex flex-wrap items-center gap-3 sm:gap-6 border-b border-slate-200 pb-3 sm:pb-4 mb-5 sm:mb-6 text-xs sm:text-sm font-bold">
          {[
            { id: 'specs', label: 'مشخصات فنی' },
            { id: 'desc', label: 'نقد و بررسی تخصصی' },
            { id: 'reviews', label: `دیدگاه خریداران (${reviews.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as any)}
              className={`pb-2 whitespace-nowrap transition-colors shrink-0 ${
                activeTab === t.id
                  ? 'text-primary border-b-2 border-secondary font-black'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === 'specs' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {product.specs &&
              Object.entries(product.specs).map(([key, val]: [string, any]) => (
                <div
                  key={key}
                  className="flex items-center justify-between bg-slate-50 px-4 py-3.5 rounded-xl border border-slate-100 text-xs"
                >
                  <span className="text-slate-500 font-medium">{key}</span>
                  <span className="text-slate-800 font-bold">{val}</span>
                </div>
              ))}
          </div>
        )}

        {activeTab === 'desc' && (
          <div className="text-sm text-slate-700 leading-loose space-y-4">
            <p>{product.description || product.short_description}</p>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-4">
              {reviews.length === 0 ? (
                <p className="text-xs text-slate-500">
                  هنوز دیدگاهی برای این محصول ثبت نشده است. اولین نفر باشید!
                </p>
              ) : (
                reviews.map((rev: any) => (
                  <div
                    key={rev.id}
                    className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-800">{rev.author_name}</span>
                      <div className="flex items-center gap-1 text-amber-500 text-xs font-bold tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span>{rev.rating} از ۵</span>
                      </div>
                    </div>
                    {rev.title && (
                      <h4 className="font-bold text-xs text-primary">{rev.title}</h4>
                    )}
                    <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                    <div className="text-[10px] text-slate-400">{formatDate(rev.created_at)}</div>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleReviewSubmit}
              className="lg:col-span-5 bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-4"
            >
              <h4 className="font-black text-sm text-slate-800 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-secondary" />
                <span>ثبت دیدگاه جدید</span>
              </h4>
              <input
                type="text"
                value={reviewName}
                onChange={(e) => setReviewName(e.target.value)}
                placeholder="نام و نام خانوادگی"
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs"
                required
              />
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-slate-600">امتیاز شما:</span>
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} ستاره
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="عنوان دیدگاه"
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs"
              />
              <textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="تجربه خرید یا نظر خود را بنویسید..."
                rows={3}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs"
                required
              />
              <button
                type="submit"
                className="w-full bg-primary hover:bg-primary-light text-white font-bold py-2.5 rounded-xl text-xs transition-colors"
              >
                ثبت دیدگاه
              </button>
              {reviewStatus && (
                <p className="text-xs text-emerald-600 font-bold">{reviewStatus}</p>
              )}
            </form>
          </div>
        )}
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section>
          <h2 className="text-xl font-black text-slate-900 mb-5">محصولات مشابه و مکمل</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {related.map((item: any) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

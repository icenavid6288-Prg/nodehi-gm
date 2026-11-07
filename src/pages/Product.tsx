import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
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
  Calculator,
} from 'lucide-react';
import { api } from '../lib/api';
import { formatPrice, formatDate } from '../lib/format';
import { useCart } from '../context/CartContext';
import { ProductCard } from '../components/ProductCard';
import { SeoHead } from '../components/SeoHead';
import { buildProductSchema, buildBreadcrumbSchema } from '../lib/seo';
import { calculateDiscountPercent, calculateInstallmentPlan } from '../lib/commerce';

export const Product: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'specs' | 'desc' | 'installment' | 'reviews'>('specs');
  const [addedMessage, setAddedMessage] = useState(false);

  // Installment Calculator State
  const [installmentMonths, setInstallmentMonths] = useState<number>(12);
  const [downPaymentPercent, setDownPaymentPercent] = useState<number>(30);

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

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    api
      .getProduct(slug)
      .then((res) => {
        if (res.ok && res.product) {
          setData(res);
          const colors = res.product.colors || [];
          if (colors.length > 0) setSelectedColor(colors[0]);
          setSelectedImage(
            res.product.thumbnail || (res.product.images && res.product.images[0]) || '/images/products/refrigerator.svg'
          );
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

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
    crumbs.push({ name: product.name, path: `/product/${product.slug}` });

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
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-black text-slate-800 mb-3">محصول مورد نظر یافت نشد</h1>
        <Link
          to="/shop"
          className="inline-block bg-primary text-white px-6 py-3 rounded-xl text-sm font-bold"
        >
          بازگشت به فروشگاه
        </Link>
      </div>
    );
  }

  const discountPercent = calculateDiscountPercent(product.price, product.compare_price);
  const installmentPlan = calculateInstallmentPlan(
    product.price,
    installmentMonths,
    downPaymentPercent
  );
  const wished = isInWishlist(product.id);
  const compared = isInCompare(product.id);

  const handleAddToCart = () => {
    addToCart(product, quantity, selectedColor, true);
    setAddedMessage(true);
    setTimeout(() => setAddedMessage(false), 2500);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug) return;
    try {
      const res = await api.submitReview(slug, {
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

  const galleryImages = Array.from(
    new Set([product.thumbnail, ...(product.images || [])].filter(Boolean))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-10">
      <SeoHead
        title={`خرید و قیمت ${product.name}`}
        description={
          product.short_description ||
          `خرید آنلاین ${product.name} با گارانتی ${product.warranty || 'معتبر'}، ارسال سریع و شرایط اقساطی در فروشگاه نودهی.`
        }
        canonicalPath={`/product/${product.slug}`}
        ogImage={product.thumbnail}
        ogType="product"
        schemas={seoSchemas}
      />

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
          <div className="aspect-square bg-slate-50 rounded-2xl p-4 sm:p-8 flex items-center justify-center relative border border-slate-100">
            {discountPercent > 0 && (
              <span className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-rose-600 text-white text-[11px] sm:text-xs font-extrabold px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl shadow-xs tabular-nums">
                {discountPercent}٪ تخفیف ویژه
              </span>
            )}
            <img
              src={selectedImage || product.thumbnail || '/images/products/refrigerator.svg'}
              alt={product.name}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/images/products/refrigerator.svg';
              }}
              className="w-full h-full object-contain max-h-64 sm:max-h-80"
            />
          </div>

          {galleryImages.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {galleryImages.map((imgUrl: string, idx: number) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(imgUrl)}
                  className={`w-16 h-16 rounded-xl bg-slate-50 p-2 border transition-all shrink-0 ${
                    selectedImage === imgUrl
                      ? 'border-secondary ring-2 ring-secondary/20'
                      : 'border-slate-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={imgUrl} alt="" className="w-full h-full object-contain" />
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
                <span>·</span>
                <span className="inline-flex items-center gap-1 text-amber-600 font-bold tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {product.rating_cache || 4.8} ({reviews.length || product.reviews_count_cache || 1} دیدگاه)
                </span>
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
                <span>{product.warranty || '۲۴ ماه گارانتی شرکتی معتبر'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-primary shrink-0" />
                <span>
                  {product.is_ready_to_ship
                    ? 'موجود در انبار · آماده ارسال فوری'
                    : 'ارسال ظرف ۲ تا ۴ روز کاری'}
                </span>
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
                  {product.has_installment && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('installment')}
                      className="text-[11px] font-bold text-secondary-dark hover:underline mt-1 flex items-center gap-1 tabular-nums"
                    >
                      <Calculator className="w-3.5 h-3.5" />
                      <span>
                        امکان خرید اقساطی از ماهیانه {formatPrice(installmentPlan.monthlyPayment)} تومان
                      </span>
                    </button>
                  )}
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

      {/* Tabs: Specs, Description, Installment Calculator, Reviews */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-8">
        <div className="flex items-center gap-3 sm:gap-6 border-b border-slate-200 pb-3 sm:pb-4 mb-5 sm:mb-6 text-xs sm:text-sm font-bold overflow-x-auto no-scrollbar">
          {[
            { id: 'specs', label: 'مشخصات فنی' },
            { id: 'desc', label: 'نقد و بررسی تخصصی' },
            { id: 'installment', label: 'محاسبه‌گر اقساط' },
            { id: 'reviews', label: `دیدگاه خریداران (${reviews.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as any)}
              className={`pb-2 whitespace-nowrap transition-colors shrink-0 ${
                activeTab === t.id
                  ? 'text-primary border-b-2 border-secondary font-black'
                  : 'text-slate-400 hover:text-slate-700'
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

        {activeTab === 'installment' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-5">
              <h3 className="text-base font-black text-slate-900">
                محاسبه‌گر آنلاین خرید اقساطی {product.name}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                با انتخاب درصد پیش‌پرداخت و تعداد ماه‌های بازپرداخت، مبلغ دقیق هر قسط را مشاهده کنید.
              </p>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  درصد پیش‌پرداخت: <span className="text-primary tabular-nums">{downPaymentPercent}٪</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[20, 30, 40, 50].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setDownPaymentPercent(pct)}
                      className={`py-2.5 rounded-xl text-xs font-bold border transition-colors tabular-nums ${
                        downPaymentPercent === pct
                          ? 'bg-primary text-white border-primary'
                          : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      {pct}٪ پیش‌پرداخت
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  مدت بازپرداخت: <span className="text-primary tabular-nums">{installmentMonths} ماه</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[6, 12, 18, 24].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setInstallmentMonths(m)}
                      className={`py-2.5 rounded-xl text-xs font-bold border transition-colors tabular-nums ${
                        installmentMonths === m
                          ? 'bg-secondary text-white border-secondary'
                          : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      {m} ماهه
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 bg-slate-50 rounded-2xl p-6 border border-slate-200 space-y-3 text-xs">
              <div className="flex justify-between py-2 border-b border-slate-200/70">
                <span className="text-slate-500">قیمت نقدی کالا:</span>
                <span className="font-bold text-slate-800 tabular-nums">
                  {formatPrice(product.price)} تومان
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-200/70">
                <span className="text-slate-500">مبلغ پیش‌پرداخت ({downPaymentPercent}٪):</span>
                <span className="font-bold text-primary tabular-nums">
                  {formatPrice(installmentPlan.downPayment)} تومان
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-200/70">
                <span className="text-slate-500">مبلغ هر قسط ({installmentMonths} ماه):</span>
                <span className="text-base font-black text-secondary-dark tabular-nums">
                  {formatPrice(installmentPlan.monthlyPayment)} تومان
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-500">مجموع کل بازپرداخت:</span>
                <span className="font-bold text-slate-700 tabular-nums">
                  {formatPrice(installmentPlan.totalPayable)} تومان
                </span>
              </div>
              <div className="pt-2">
                <Link
                  to="/loyalty"
                  className="block w-full text-center bg-primary hover:bg-primary-light text-white font-bold py-3 rounded-xl transition-colors"
                >
                  مشاهده مدارک و ثبت درخواست خرید اقساطی
                </Link>
              </div>
            </div>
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

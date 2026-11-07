import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Star, Heart, ArrowLeftRight, Eye, Check } from 'lucide-react';
import { formatPrice } from '../lib/format';
import { useCart } from '../context/CartContext';
import { calculateDiscountPercent } from '../lib/commerce';

interface ProductCardProps {
  product: any;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const {
    addToCart,
    toggleWishlist,
    isInWishlist,
    toggleCompare,
    isInCompare,
    setQuickViewProduct,
  } = useCart();
  const [added, setAdded] = React.useState(false);

  const discountPercent = calculateDiscountPercent(product.price, product.compare_price);
  const wished = isInWishlist(product.id);
  const compared = isInCompare(product.id);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1, undefined, true);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  const handleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleCompare(product);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setQuickViewProduct(product);
  };

  const thumb =
    product.thumbnail ||
    (product.images && product.images[0]) ||
    '/images/products/refrigerator.svg';

  const metaParts: string[] = [];
  if (product.brand?.name_fa) metaParts.push(product.brand.name_fa);
  if (product.is_inverter) metaParts.push('اینورتر');
  if (product.has_installment) metaParts.push('اقساطی');
  if (product.is_ready_to_ship) metaParts.push('ارسال فوری');

  return (
    <Link
      to={`/product/${product.slug}`}
      data-testid={`product-card-${product.slug}`}
      className="group bg-white rounded-2xl border border-slate-200/80 p-2.5 sm:p-3.5 flex flex-col justify-between transition-all duration-300 hover:shadow-lg hover:border-secondary/40 hover:-translate-y-0.5 relative overflow-hidden"
    >
      {/* Compact Image Container & Quick Action Buttons */}
      <div className="relative h-32 xs:h-36 sm:h-40 bg-slate-50/90 rounded-xl mb-2.5 p-2.5 sm:p-3 flex items-center justify-center overflow-hidden">
        {discountPercent > 0 && (
          <span className="absolute top-2 right-2 z-10 bg-rose-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md shadow-xs tabular-nums">
            {discountPercent}٪ تخفیف
          </span>
        )}

        <div className="absolute top-2 left-2 z-10 flex flex-row sm:flex-col gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={handleWishlist}
            title={wished ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
            aria-label="افزودن به علاقه‌مندی‌ها"
            className={`w-7 h-7 rounded-lg flex items-center justify-center border transition-colors shadow-xs ${
              wished
                ? 'bg-rose-50 border-rose-200 text-rose-600'
                : 'bg-white/95 border-slate-200 text-slate-600 hover:text-rose-600 hover:border-rose-200'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${wished ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleCompare}
            title={compared ? 'حذف از مقایسه' : 'افزودن به مقایسه'}
            aria-label="مقایسه محصول"
            className={`w-7 h-7 rounded-lg flex items-center justify-center border transition-colors shadow-xs ${
              compared
                ? 'bg-secondary text-white border-secondary'
                : 'bg-white/95 border-slate-200 text-slate-600 hover:text-secondary hover:border-secondary/40'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleQuickView}
            title="مشاهده سریع مشخصات"
            aria-label="مشاهده سریع"
            className="hidden sm:flex w-7 h-7 rounded-lg bg-white/95 border border-slate-200 text-slate-600 hover:text-primary hover:border-primary/40 items-center justify-center transition-colors shadow-xs"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        </div>

        <img
          src={thumb}
          alt={product.name}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = '/images/products/refrigerator.svg';
          }}
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
        />
      </div>

      {/* Compact Info */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-1 text-[10px] sm:text-[11px] text-slate-500 mb-1">
            <span className="truncate font-medium">
              {metaParts.slice(0, 2).join(' · ') || 'کالای اصلی'}
            </span>
            <span className="flex items-center gap-0.5 text-amber-600 font-bold shrink-0 tabular-nums">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {product.rating_cache || 4.8}
            </span>
          </div>

          <h3 className="text-[11px] sm:text-xs font-bold text-slate-800 line-clamp-2 leading-snug group-hover:text-primary transition-colors min-h-[2.25rem]">
            {product.name}
          </h3>
        </div>

        <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-end justify-between gap-1">
          <div className="min-w-0">
            {product.compare_price && product.compare_price > product.price && (
              <div className="text-[10px] text-slate-400 line-through tabular-nums leading-none mb-0.5 truncate">
                {formatPrice(product.compare_price)}
              </div>
            )}
            <div className="flex items-baseline gap-0.5 sm:gap-1 flex-wrap">
              <span className="text-xs sm:text-sm font-black text-primary tabular-nums">
                {formatPrice(product.price)}
              </span>
              <span className="text-[9px] sm:text-[10px] font-medium text-slate-500">تومان</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={product.stock <= 0}
            aria-label={`افزودن ${product.name} به سبد خرید`}
            className={`w-8 h-8 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center transition-all shadow-xs shrink-0 ${
              added
                ? 'bg-emerald-600 text-white scale-95'
                : product.stock <= 0
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-primary text-white hover:bg-secondary active:scale-95'
            }`}
            title={product.stock <= 0 ? 'ناموجود' : 'افزودن به سبد خرید'}
          >
            {added ? <Check className="w-3.5 h-3.5" /> : <ShoppingBag className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </Link>
  );
};

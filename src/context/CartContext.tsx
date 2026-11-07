import React, { createContext, useContext, useEffect, useState } from 'react';
import { calculateCartTotals } from '../lib/commerce';
import { useBranding } from './BrandingContext';

export interface CartItem {
  id: number | string;
  name: string;
  slug: string;
  price: number;
  compare_price?: number | null;
  thumbnail?: string;
  quantity: number;
  color?: string;
  stock?: number;
}

interface CartContextType {
  cart: CartItem[];
  cartCount: number;
  subtotal: number;
  shippingCost: number;
  freeShippingProgress: number;
  remainingForFreeShipping: number;
  discount: number;
  couponCode: string;
  total: number;
  isCartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  wishlist: any[];
  toggleWishlist: (product: any) => void;
  isInWishlist: (id: number | string) => boolean;
  compareList: any[];
  toggleCompare: (product: any) => void;
  isInCompare: (id: number | string) => boolean;
  clearCompare: () => void;
  isCompareModalOpen: boolean;
  setCompareModalOpen: (open: boolean) => void;
  quickViewProduct: any | null;
  setQuickViewProduct: (product: any | null) => void;
  addToCart: (product: any, quantity?: number, color?: string, openDrawer?: boolean) => void;
  removeFromCart: (id: number | string) => void;
  updateQuantity: (id: number | string, qty: number) => void;
  clearCart: () => void;
  setCoupon: (code: string, discountAmount: number) => void;
}

const CartContext = createContext<CartContextType | null>(null);

const FREE_SHIPPING_THRESHOLD = 5000000;
const DEFAULT_SHIPPING_FEE = 150000;

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('nodehi_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('nodehi_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [compareList, setCompareList] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('nodehi_compare');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [couponCode, setCouponCode] = useState<string>('');
  const [discount, setDiscount] = useState<number>(0);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState<boolean>(false);
  const [isCompareModalOpen, setCompareModalOpen] = useState<boolean>(false);
  const [quickViewProduct, setQuickViewProduct] = useState<any | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('nodehi_cart', JSON.stringify(cart));
    } catch (e) {
      console.error('Failed to save cart to localStorage', e);
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('nodehi_wishlist', JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem('nodehi_compare', JSON.stringify(compareList));
    } catch {
      // ignore
    }
  }, [compareList]);

  const openCartDrawer = () => setIsCartDrawerOpen(true);
  const closeCartDrawer = () => setIsCartDrawerOpen(false);

  const addToCart = (product: any, quantity = 1, color?: string, openDrawer = true) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex((item) => String(item.id) === String(product.id));
      if (existingIdx > -1) {
        const next = [...prev];
        const newQty = next[existingIdx].quantity + quantity;
        const maxStock = product.stock ?? 99;
        next[existingIdx].quantity = Math.min(newQty, maxStock);
        return next;
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          slug: product.slug,
          price: Number(product.price) || 0,
          compare_price: product.compare_price,
          thumbnail: product.thumbnail || (product.images && product.images[0]) || '/icon.svg',
          quantity,
          color: color || (Array.isArray(product.colors) && product.colors[0]) || undefined,
          stock: product.stock ?? 99,
        },
      ];
    });
    if (openDrawer) {
      setIsCartDrawerOpen(true);
    }
  };

  const removeFromCart = (id: number | string) => {
    setCart((prev) => prev.filter((item) => String(item.id) !== String(id)));
  };

  const updateQuantity = (id: number | string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(id);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (String(item.id) === String(id)) {
          const maxStock = item.stock ?? 99;
          return { ...item, quantity: Math.min(qty, maxStock) };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCart([]);
    setCouponCode('');
    setDiscount(0);
  };

  const setCoupon = (code: string, discountAmount: number) => {
    setCouponCode(code);
    setDiscount(discountAmount);
  };

  const toggleWishlist = (product: any) => {
    setWishlist((prev) => {
      const exists = prev.some((p) => String(p.id) === String(product.id));
      if (exists) {
        return prev.filter((p) => String(p.id) !== String(product.id));
      }
      return [...prev, product];
    });
  };

  const isInWishlist = (id: number | string) => wishlist.some((p) => String(p.id) === String(id));

  const toggleCompare = (product: any) => {
    setCompareList((prev) => {
      const exists = prev.some((p) => String(p.id) === String(product.id));
      if (exists) {
        return prev.filter((p) => String(p.id) !== String(product.id));
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), product];
      }
      return [...prev, product];
    });
  };

  const isInCompare = (id: number | string) => compareList.some((p) => String(p.id) === String(id));
  const clearCompare = () => setCompareList([]);

  const { freeShippingThreshold } = useBranding();
  const totals = calculateCartTotals(
    cart,
    discount,
    freeShippingThreshold || FREE_SHIPPING_THRESHOLD,
    DEFAULT_SHIPPING_FEE
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount: totals.itemCount,
        subtotal: totals.subtotal,
        shippingCost: totals.shippingCost,
        freeShippingProgress: totals.freeShippingProgress,
        remainingForFreeShipping: totals.remainingForFreeShipping,
        discount,
        couponCode,
        total: totals.total,
        isCartDrawerOpen,
        openCartDrawer,
        closeCartDrawer,
        wishlist,
        toggleWishlist,
        isInWishlist,
        compareList,
        toggleCompare,
        isInCompare,
        clearCompare,
        isCompareModalOpen,
        setCompareModalOpen,
        quickViewProduct,
        setQuickViewProduct,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        setCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};

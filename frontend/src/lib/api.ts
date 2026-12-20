const API_BASE = '/api';

export function getAuthToken(): string | null {
  return localStorage.getItem('nodehi_token');
}

export function setAuthToken(token: string | null): void {
  if (token) {
    localStorage.setItem('nodehi_token', token);
  } else {
    localStorage.removeItem('nodehi_token');
  }
}

const DEFAULT_TIMEOUT_MS = 8000;

export async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});
  headers.set('Accept', 'application/json');
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
  const controller = new AbortController();
  const externalSignal = options.signal;
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }
  const timer = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

  try {
    const response = await fetch(url, { ...options, headers, signal: controller.signal });
    const text = await response.text();
    if (!text) {
      if (!response.ok) {
        throw new Error(`خطای سرور (${response.status})`);
      }
      return { ok: false, error: { message: 'پاسخی از سرور دریافت نشد.' } } as unknown as T;
    }
    let parsed: any;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error('پاسخ نامعتبر از سرور دریافت شد.');
    }
    if (!response.ok) {
      throw new Error(parsed?.error?.message || `خطای سرور (${response.status})`);
    }
    return parsed as T;
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      throw new Error('زمان پاسخ‌گویی سرور به پایان رسید.');
    }
    throw new Error(err?.message || 'خطا در ارتباط با سرور');
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export const api = {
  // Installer & Health
  getHealth: () => apiFetch<any>('/health'),
  getInstallStatus: () => apiFetch<any>('/install'),
  saveInstallSetup: (payload: Record<string, any>) =>
    apiFetch<any>('/install', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Home & Catalog
  getHome: () => apiFetch<any>('/home'),
  getCategories: () => apiFetch<{ ok: boolean; categories: any[] }>('/categories'),
  getCategory: (slug: string) => apiFetch<{ ok: boolean; category: any }>(`/categories/${slug}`),
  getBrands: () => apiFetch<{ ok: boolean; brands: any[] }>('/brands'),
  getBrand: (slug: string) => apiFetch<{ ok: boolean; brand: any }>(`/brands/${slug}`),
  getProducts: (params: Record<string, string | number | boolean | undefined> = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        searchParams.append(key, String(val));
      }
    });
    const qs = searchParams.toString();
    return apiFetch<{ ok: boolean; products: any[]; pagination: any }>(`/products${qs ? `?${qs}` : ''}`);
  },
  getProduct: (slug: string) => apiFetch<{ ok: boolean; product: any; related: any[]; reviews: any[] }>(`/products/${slug}`),
  submitReview: (slug: string, body: { author_name: string; rating: number; title?: string; comment: string }) =>
    apiFetch<{ ok: boolean; message: string; review?: any; error?: any }>(`/products/${slug}/reviews`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  search: (q: string) => apiFetch<{ ok: boolean; products: any[]; categories: any[]; brands: any[] }>(`/search?q=${encodeURIComponent(q)}`),

  // Checkout & Orders
  checkout: (payload: any) =>
    apiFetch<{ ok: boolean; order_number?: string; payment_url?: string; total?: number; order?: any; error?: any }>('/checkout', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  submitCheckout: (payload: any) =>
    apiFetch<{ ok: boolean; order_number?: string; payment_url?: string; total?: number; order?: any; error?: any }>('/checkout', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  validateCoupon: (code: string, subtotal: number) =>
    apiFetch<{ ok: boolean; discount: number; coupon: any; error?: any }>('/checkout/validate-coupon', {
      method: 'POST',
      body: JSON.stringify({ code, subtotal }),
    }),
  trackOrder: (
    orderOrPayload: string | { order_number: string; phone?: string },
    phoneArg?: string
  ) => {
    const body =
      typeof orderOrPayload === 'string'
        ? { order_number: orderOrPayload, phone: phoneArg || '' }
        : orderOrPayload;
    return apiFetch<{ ok: boolean; order?: any; error?: any }>('/orders/track', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  // Auth (OTP)
  requestOtp: (phone: string) =>
    apiFetch<{ ok: boolean; expires_in?: number; message: string; error?: any }>('/auth/otp/request', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    }),
  verifyOtp: (phone: string, code: string) =>
    apiFetch<{ ok: boolean; token: string; user: any; needsProfile?: boolean; error?: any }>('/auth/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ phone, code }),
    }),
  getSession: () => apiFetch<{ ok: boolean; user?: any }>('/auth/session'),
  logout: () =>
    apiFetch<{ ok: boolean }>('/auth/logout', {
      method: 'POST',
    }),

  // Account
  updateProfile: (payload: { name: string }) =>
    apiFetch<{ ok: boolean; user: any; message?: string; error?: any }>('/account/profile', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getAddresses: () => apiFetch<{ ok: boolean; addresses: any[] }>('/account/addresses'),
  storeAddress: (payload: any) =>
    apiFetch<{ ok: boolean; address: any }>('/account/addresses', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  createAddress: (payload: any) =>
    apiFetch<{ ok: boolean; address: any }>('/account/addresses', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteAddress: (id: number) =>
    apiFetch<{ ok: boolean }>(`/account/addresses/${id}`, {
      method: 'DELETE',
    }),
  getUserOrders: () => apiFetch<{ ok: boolean; orders: any[]; pagination: any }>('/account/orders'),
  getMyOrders: () => apiFetch<{ ok: boolean; orders: any[]; pagination: any }>('/account/orders'),

  // Content
  getArticles: (params?: string | { category?: string; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (typeof params === 'string') {
      if (params) searchParams.set('category', params);
    } else if (params) {
      if (params.category) searchParams.set('category', params.category);
      if (params.limit) searchParams.set('limit', String(params.limit));
    }
    const qs = searchParams.toString();
    return apiFetch<{ ok: boolean; articles: any[]; categories: any[] }>(`/articles${qs ? `?${qs}` : ''}`);
  },
  getArticle: (slug: string) =>
    apiFetch<{ ok: boolean; article: any; relatedArticles: any[]; relatedProducts: any[] }>(`/articles/${slug}`),
  getFaqs: () => apiFetch<{ ok: boolean; categories: any[] }>('/faqs'),
  getLegal: (slug: string) => apiFetch<{ ok: boolean; page: any }>(`/legal/${slug}`),

  // Engagement
  submitContact: (payload: { name: string; phone: string; email?: string; subject: string; message: string }) =>
    apiFetch<{ ok: boolean; message: string; error?: any }>('/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  submitStockAlert: (payload: { product_id: number; phone: string; email?: string }) =>
    apiFetch<{ ok: boolean; message: string; error?: any }>('/stock-alerts', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  createStockAlert: (payload: { product_id: number; phone: string; email?: string }) =>
    apiFetch<{ ok: boolean; message: string; error?: any }>('/stock-alerts', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Settings
  getPublicSettings: () => apiFetch<{ ok: boolean; settings: any }>('/settings/public'),
  getPaymentMethods: () => apiFetch<{ ok: boolean; methods?: any[]; gateways?: any[] }>('/payments/methods'),

  // Admin
  getAdminDashboard: () => apiFetch<{ ok: boolean; stats: any; recentOrders: any[] }>('/admin/dashboard'),
  getAdminOrders: (status?: string) =>
    apiFetch<{ ok: boolean; orders: any[]; pagination: any }>(`/admin/orders${status ? `?status=${status}` : ''}`),
  updateAdminOrderStatus: (id: number, status: string, tracking_code?: string) =>
    apiFetch<{ ok: boolean; order: any }>(`/admin/orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status, tracking_code }),
    }),
  updateAdminOrder: (id: number, payload: { status: string; tracking_code?: string }) =>
    apiFetch<{ ok: boolean; order: any }>(`/admin/orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  getAdminProducts: () => apiFetch<{ ok: boolean; products: any[] }>('/admin/products'),
  createAdminProduct: (payload: Record<string, any>) =>
    apiFetch<{ ok: boolean; product?: any; message?: string; error?: any }>('/admin/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateAdminProduct: (id: number, payload: Record<string, any>) =>
    apiFetch<{ ok: boolean; product?: any; message?: string; error?: any }>(`/admin/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteAdminProduct: (id: number) =>
    apiFetch<{ ok: boolean; message?: string }>(`/admin/products/${id}`, {
      method: 'DELETE',
    }),
  getAdminCoupons: () => apiFetch<{ ok: boolean; coupons: any[] }>('/admin/coupons'),
  createAdminCoupon: (payload: Record<string, any>) =>
    apiFetch<{ ok: boolean; coupon?: any; message?: string; error?: any }>('/admin/coupons', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteAdminCoupon: (id: number) =>
    apiFetch<{ ok: boolean }>(`/admin/coupons/${id}`, {
      method: 'DELETE',
    }),
  getAdminContacts: () => apiFetch<{ ok: boolean; contacts: any[] }>('/admin/contacts'),
  getAdminReviews: () => apiFetch<{ ok: boolean; reviews: any[] }>('/admin/reviews'),
  deleteAdminReview: (id: number) =>
    apiFetch<{ ok: boolean }>(`/admin/reviews/${id}`, {
      method: 'DELETE',
    }),
  updateAdminSettings: (values: Record<string, any>) =>
    apiFetch<{ ok: boolean; settings?: any; message?: string; error?: any }>('/admin/settings', {
      method: 'POST',
      body: JSON.stringify({ values }),
    }),
  saveAdminSettings: (values: Record<string, any>) =>
    apiFetch<{ ok: boolean; settings?: any; message?: string; error?: any }>('/admin/settings', {
      method: 'POST',
      body: JSON.stringify({ values }),
    }),

  // Admin Users & Role Management
  getAdminUsers: () => apiFetch<{ ok: boolean; users: any[] }>('/admin/users'),
  createAdminUser: (payload: { name: string; phone: string; email?: string; role: string }) =>
    apiFetch<{ ok: boolean; user?: any; message?: string; error?: any }>('/admin/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateAdminUser: (id: number, payload: Record<string, any>) =>
    apiFetch<{ ok: boolean; user?: any; message?: string; error?: any }>(`/admin/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteAdminUser: (id: number) =>
    apiFetch<{ ok: boolean; message?: string; error?: any }>(`/admin/users/${id}`, {
      method: 'DELETE',
    }),

  // Admin Payment Gateways & Snapp! Pay
  getAdminPaymentGateways: () =>
    apiFetch<{ ok: boolean; gateways: any[]; snappayConfig: any }>('/admin/payment-gateways'),
  updateAdminPaymentGateway: (id: number, payload: Record<string, any>) =>
    apiFetch<{ ok: boolean; gateway?: any; message?: string }>(`/admin/payment-gateways/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  testSnappPayIntegration: (amount_toman = 40000000) =>
    apiFetch<{ ok: boolean; message: string; trace: any }>('/admin/integrations/snappay/test', {
      method: 'POST',
      body: JSON.stringify({ amount_toman }),
    }),

  // Admin SMS Gateway & Pattern Dispatcher
  getAdminSms: () => apiFetch<{ ok: boolean; config: any; logs: any[] }>('/admin/sms'),
  testAdminSms: (payload: {
    provider: string;
    receptor: string;
    pattern_code: string;
    token: string;
    sender_line?: string;
  }) =>
    apiFetch<{ ok: boolean; log: any; message: string }>('/admin/sms/test', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Admin Marketplaces: Torob & Digikala Seller Open API
  getAdminMarketplaces: () =>
    apiFetch<{ ok: boolean; torob: any; digikala: any }>('/admin/integrations/marketplaces'),
  getTorobFeed: (page = 1) =>
    apiFetch<{ count: number; max_pages: number; products: any[] }>(`/torob/products?page=${page}`),
  syncDigikalaVariants: (lead_time_days = 1) =>
    apiFetch<{
      ok: boolean;
      synced_at: string;
      variants_count: number;
      endpoint: string;
      stock_endpoint: string;
      variants: any[];
      message: string;
    }>('/admin/integrations/digikala/sync', {
      method: 'POST',
      body: JSON.stringify({ lead_time_days }),
    }),

  // Admin Blog Articles & Dynamic Sitemap Generator
  getAdminArticles: () =>
    apiFetch<{ ok: boolean; articles: any[]; categories: any[] }>('/admin/articles'),
  createAdminArticle: (payload: Record<string, any>) =>
    apiFetch<{ ok: boolean; article?: any; sitemapStats?: any; message?: string; error?: any }>(
      '/admin/articles',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),
  updateAdminArticle: (id: number, payload: Record<string, any>) =>
    apiFetch<{ ok: boolean; article?: any; sitemapStats?: any; message?: string; error?: any }>(
      `/admin/articles/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      }
    ),
  deleteAdminArticle: (id: number) =>
    apiFetch<{ ok: boolean; sitemapStats?: any; message?: string }>(`/admin/articles/${id}`, {
      method: 'DELETE',
    }),
  getAdminSitemap: () =>
    apiFetch<{
      ok: boolean;
      xml: string;
      stats: any;
      urls: any[];
      sitemapUrl: string;
      message?: string;
    }>('/admin/sitemap'),
  regenerateAdminSitemap: (base_url?: string) =>
    apiFetch<{
      ok: boolean;
      xml: string;
      stats: any;
      urls: any[];
      sitemapUrl: string;
      message?: string;
    }>('/admin/sitemap/regenerate', {
      method: 'POST',
      body: JSON.stringify({ base_url }),
    }),
};


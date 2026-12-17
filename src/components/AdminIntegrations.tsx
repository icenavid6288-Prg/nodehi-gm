import React, { useState } from 'react';
import {
  Users,
  ShieldCheck,
  Plus,
  Trash2,
  CreditCard,
  MessageSquare,
  Send,
  Globe,
  RefreshCw,
  CheckCircle2,
  ExternalLink,
  Save,
  Copy,
  Code2,
  Sparkles,
  Search,
} from 'lucide-react';
import { api } from '../lib/api';
import { formatPrice } from '../lib/format';
import {
  buildSnappPayTokenPayload,
  buildSmsProviderPayload,
  calculateSnappPayInstallments,
} from '../lib/integrations';

export const ROLE_META: Record<
  string,
  { label: string; desc: string; badgeClass: string }
> = {
  SUPER_ADMIN: {
    label: 'مدیر ارشد کل (Super Admin)',
    desc: 'دسترسی کامل به تمام تنظیمات، درگاه‌ها، کاربران و دیتابیس',
    badgeClass: 'bg-primary text-white',
  },
  ADMIN: {
    label: 'مدیر فروشگاه (Admin)',
    desc: 'مدیریت محصولات، سفارش‌ها، تخفیف‌ها و محتوا',
    badgeClass: 'bg-secondary text-white',
  },
  SUPPORT: {
    label: 'کارشناس پشتیبانی و لجستیک (Support)',
    desc: 'بررسی سفارش‌ها، تغییر وضعیت ارسال و پاسخگویی به پیام‌ها',
    badgeClass: 'bg-amber-600 text-white',
  },
  SELLER: {
    label: 'همکار / تأمین‌کننده (Seller)',
    desc: 'مدیریت موجودی و قیمت کالاهای تامین‌کننده در ترب و دیجی‌کالا',
    badgeClass: 'bg-indigo-600 text-white',
  },
  USER: {
    label: 'مشتری عادی (Customer)',
    desc: 'ثبت سفارش، پیگیری مرسوله و ثبت دیدگاه در فروشگاه',
    badgeClass: 'bg-slate-200 text-slate-700',
  },
};

/* ============================================================================
 * 1. USERS & ROLE MANAGEMENT VIEW
 * ========================================================================== */
export const AdminUsersView: React.FC<{
  users: any[];
  setUsers: React.Dispatch<React.SetStateAction<any[]>>;
  showToast: (msg: string) => void;
}> = ({ users, setUsers, showToast }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState('ADMIN');
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      `${u.name || ''} ${u.phone || ''} ${u.email || ''}`.toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;
    setSubmitting(true);
    try {
      const res = await api.createAdminUser({
        name: newName.trim(),
        phone: newPhone.trim(),
        email: newEmail.trim(),
        role: newRole,
      });
      if (res.ok && res.user) {
        setUsers((prev) => [...prev, { ...res.user, orders_count: 0 }]);
        setNewName('');
        setNewPhone('');
        setNewEmail('');
        showToast(res.message || 'کاربر جدید با موفقیت اضافه شد.');
      }
    } catch (err: any) {
      showToast(err.message || 'خطا در ایجاد کاربر جدید');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleChange = async (userObj: any, nextRole: string) => {
    setUpdatingId(userObj.id);
    try {
      const res = await api.updateAdminUser(userObj.id, { role: nextRole });
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userObj.id ? { ...u, role: nextRole } : u))
        );
        showToast(
          `نقش کاربری «${userObj.name}» به «${ROLE_META[nextRole]?.label || nextRole}» تغییر یافت.`
        );
      }
    } catch (err: any) {
      showToast(err.message || 'خطا در تغییر نقش کاربر');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteUser = async (userObj: any) => {
    if (userObj.phone === '09120000000') {
      showToast('حذف حساب مدیر کل اصلی سیستم مجاز نیست.');
      return;
    }
    try {
      const res = await api.deleteAdminUser(userObj.id);
      if (res.ok) {
        setUsers((prev) => prev.filter((u) => u.id !== userObj.id));
        showToast(`حساب کاربری «${userObj.name}» حذف شد.`);
      }
    } catch (err: any) {
      showToast(err.message || 'خطا در حذف کاربر');
    }
  };

  return (
    <div className="space-y-6">
      {/* Role Permissions Guide */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-secondary" />
            <h2 className="font-black text-base text-slate-900">
              مدیریت کاربران و سطوح دسترسی (RBAC)
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            مجموع کاربران ثبت‌شده: <strong className="tabular-nums text-slate-900">{users.length}</strong> نفر
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {Object.entries(ROLE_META).map(([roleKey, meta]) => {
            const count = users.filter((u) => (u.role || 'USER') === roleKey).length;
            return (
              <div
                key={roleKey}
                className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-slate-800">{meta.label}</span>
                  <span className="text-xs font-mono font-bold text-primary tabular-nums">
                    {count} نفر
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">{meta.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Create New User / Staff Form */}
        <form
          onSubmit={handleCreateUser}
          className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4 h-fit"
        >
          <h3 className="font-black text-sm text-slate-900 pb-3 border-b border-slate-100 flex items-center gap-2">
            <Plus className="w-4 h-4 text-secondary" />
            <span>افزودن کاربر یا مدیر جدید</span>
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              نام و نام خانوادگی *
            </label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="مثلاً: رضا نودهی"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              شماره موبایل (۱۱ رقمی جهت ورود OTP) *
            </label>
            <input
              type="tel"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              placeholder="09123456789"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-mono tabular-nums"
              dir="ltr"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              ایمیل سازمانی (اختیاری)
            </label>
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="staff@nodehi.ir"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-mono"
              dir="ltr"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              نقش و سطح دسترسی در سیستم *
            </label>
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold"
            >
              {Object.entries(ROLE_META).map(([roleKey, meta]) => (
                <option key={roleKey} value={roleKey}>
                  {meta.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-primary hover:bg-primary-light text-white font-bold py-3 rounded-xl text-xs transition-colors"
          >
            {submitting ? 'در حال ثبت...' : 'ایجاد حساب و تخصیص نقش'}
          </button>
        </form>

        {/* Users List & Live Role Switcher */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <h3 className="font-black text-sm text-slate-900">
              فهرست کاربران و تغییر آنی نقش ({filteredUsers.length})
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="جستجوی نام یا موبایل..."
                  className="bg-slate-50 border border-slate-200 rounded-xl pr-8 pl-3 py-1.5 text-xs"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                aria-label="فیلتر بر اساس نقش کاربری"
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold"
              >
                <option value="ALL">همه نقش‌ها</option>
                {Object.entries(ROLE_META).map(([k, m]) => (
                  <option key={k} value={k}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400">
                  <th className="pb-3 pr-2">نام کاربر</th>
                  <th className="pb-3">شماره موبایل</th>
                  <th className="pb-3">ایمیل</th>
                  <th className="pb-3">سفارش‌ها</th>
                  <th className="pb-3">نقش فعلی و تغییر سطح دسترسی</th>
                  <th className="pb-3">حذف</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-2 font-bold text-slate-800">{u.name}</td>
                    <td className="py-3.5 font-mono text-slate-600 tabular-nums" dir="ltr">
                      {u.phone}
                    </td>
                    <td className="py-3.5 font-mono text-slate-500 text-[11px]" dir="ltr">
                      {u.email || '-'}
                    </td>
                    <td className="py-3.5 font-bold text-slate-700 tabular-nums">
                      {u.orders_count ?? 0} سفارش
                    </td>
                    <td className="py-3.5">
                      <select
                        value={u.role || 'USER'}
                        disabled={updatingId === u.id}
                        aria-label={`تغییر نقش ${u.name}`}
                        onChange={(e) => handleRoleChange(u, e.target.value)}
                        className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 focus:border-secondary outline-none"
                      >
                        {Object.entries(ROLE_META).map(([roleKey, meta]) => (
                          <option key={roleKey} value={roleKey}>
                            {meta.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5">
                      {u.phone !== '09120000000' && (
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u)}
                          className="text-slate-400 hover:text-rose-600 p-1.5"
                          title={`حذف کاربر ${u.name}`}
                          aria-label={`حذف کاربر ${u.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. PAYMENT GATEWAYS & SNAPP! PAY INTEGRATION VIEW
 * ========================================================================== */
export const AdminPaymentsView: React.FC<{
  gateways: any[];
  setGateways: React.Dispatch<React.SetStateAction<any[]>>;
  snappayConfig: any;
  setSnappayConfig: React.Dispatch<React.SetStateAction<any>>;
  onSaveSettings: (values: Record<string, any>) => Promise<void>;
  showToast: (msg: string) => void;
}> = ({
  gateways,
  setGateways,
  snappayConfig,
  setSnappayConfig,
  onSaveSettings,
  showToast,
}) => {
  const [testAmount, setTestAmount] = useState(48000000);
  const [testingSnapp, setTestingSnapp] = useState(false);
  const [snappTrace, setSnappTrace] = useState<any | null>(null);
  const [savingConfig, setSavingConfig] = useState(false);

  const installmentPreview = calculateSnappPayInstallments(testAmount, {
    enabled: true,
    minAmountToman: snappayConfig.min_amount,
    maxAmountToman: snappayConfig.max_amount,
    installmentsCount: snappayConfig.installments_count,
  });

  const sampleTokenPayload = buildSnappPayTokenPayload({
    orderNumber: 'ORD-1403-88501',
    totalToman: testAmount,
    discountToman: 0,
    mobile: '09120000000',
    returnUrl: 'https://nodehi.ir/track',
    items: [
      {
        id: 1,
        name: 'یخچال ساید بای ساید سامسونگ مدل RS68',
        quantity: 1,
        priceToman: testAmount,
        categoryName: 'یخچال و فریزر',
      },
    ],
  });

  const handleToggleGateway = async (gw: any) => {
    const nextActive = !gw.is_active;
    const res = await api.updateAdminPaymentGateway(gw.id, { is_active: nextActive });
    if (res.ok) {
      setGateways((prev) =>
        prev.map((item) => (item.id === gw.id ? { ...item, is_active: nextActive } : item))
      );
      showToast(`درگاه «${gw.title}» ${nextActive ? 'فعال' : 'غیرفعال'} شد.`);
    }
  };

  const handleGatewayFieldBlur = async (gw: any, patch: Record<string, any>) => {
    const res = await api.updateAdminPaymentGateway(gw.id, patch);
    if (res.ok) {
      setGateways((prev) =>
        prev.map((item) => (item.id === gw.id ? { ...item, ...patch } : item))
      );
      showToast(`تنظیمات درگاه «${gw.title}» ذخیره شد.`);
    }
  };

  const handleSaveSnappPaySettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    try {
      await onSaveSettings({
        snappay_base_url: snappayConfig.base_url,
        snappay_client_id: snappayConfig.client_id,
        snappay_client_secret: snappayConfig.client_secret,
        snappay_username: snappayConfig.username,
        snappay_password: snappayConfig.password,
        snappay_min_amount: String(snappayConfig.min_amount),
        snappay_max_amount: String(snappayConfig.max_amount),
        snappay_installments_count: String(snappayConfig.installments_count),
        snappay_sandbox: String(snappayConfig.sandbox),
      });
      showToast('پارامترهای اتصال وب‌سرویس اسنپ‌پی (Snapp! Pay API) ذخیره شد.');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleTestSnappPay = async () => {
    setTestingSnapp(true);
    try {
      const res = await api.testSnappPayIntegration(testAmount);
      if (res.ok) {
        setSnappTrace(res.trace);
        showToast(res.message);
      }
    } catch (err: any) {
      showToast(err.message || 'خطا در تست اتصال اسنپ‌پی');
    } finally {
      setTestingSnapp(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* All Payment Gateways List */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-secondary" />
            <h2 className="font-black text-base text-slate-900">
              مدیریت درگاه‌های پرداخت بانکی در صفحه تسویه‌حساب
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            در حال حاضر فقط پرداخت نقدی/آنلاین شتاب در تسویه‌حساب فعال است
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {gateways.map((gw) => (
            <div
              key={gw.id}
              className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-black text-primary uppercase">
                    {gw.code || gw.name}
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="text-xs font-bold text-slate-700">{gw.driver}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleGateway(gw)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                    gw.is_active
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {gw.is_active ? 'فعال در تسویه‌حساب' : 'غیرفعال'}
                </button>
              </div>

              <div className="space-y-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    عنوان نمایشی درگاه برای مشتری
                  </label>
                  <input
                    type="text"
                    defaultValue={gw.title}
                    onBlur={(e) => {
                      if (e.target.value !== gw.title) {
                        handleGatewayFieldBlur(gw, { title: e.target.value });
                      }
                    }}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    مرچنت کد / شناسه ترمینال (Merchant ID)
                  </label>
                  <input
                    type="text"
                    defaultValue={gw.merchant_id || ''}
                    onBlur={(e) => {
                      if (e.target.value !== gw.merchant_id) {
                        handleGatewayFieldBlur(gw, { merchant_id: e.target.value });
                      }
                    }}
                    placeholder="Merchant ID / Terminal Key"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono"
                    dir="ltr"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Snapp! Pay Dedicated API Configuration & Live Sandbox Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSaveSnappPaySettings}
          className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-black text-base text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-secondary" />
                <span>پیکربندی آتی درگاه اسنپ‌پی (غیرفعال در تسویه‌حساب فعلی)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                امکان پرداخت با اسنپ‌پی تا اتصال رسمی در فروشگاه عمومی غیرفعال است (`oauth/token` · `offer/v1/eligible` · `payment/v1/token`)
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                آدرس پایه وب‌سرویس اسنپ‌پی (Base Endpoint URL)
              </label>
              <input
                type="text"
                value={snappayConfig.base_url}
                onChange={(e) =>
                  setSnappayConfig({ ...snappayConfig, base_url: e.target.value })
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                شناسه کلاینت (OAuth2 `client_id`)
              </label>
              <input
                type="text"
                value={snappayConfig.client_id}
                onChange={(e) =>
                  setSnappayConfig({ ...snappayConfig, client_id: e.target.value })
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                کلید امنیتی کلاینت (OAuth2 `client_secret`)
              </label>
              <input
                type="text"
                value={snappayConfig.client_secret}
                onChange={(e) =>
                  setSnappayConfig({ ...snappayConfig, client_secret: e.target.value })
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                نام کاربری پذیرنده (`username`)
              </label>
              <input
                type="text"
                value={snappayConfig.username}
                onChange={(e) =>
                  setSnappayConfig({ ...snappayConfig, username: e.target.value })
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                رمز عبور پذیرنده (`password`)
              </label>
              <input
                type="password"
                value={snappayConfig.password}
                onChange={(e) =>
                  setSnappayConfig({ ...snappayConfig, password: e.target.value })
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                حداقل مبلغ مجاز سرویس اعتباری (تومان)
              </label>
              <input
                type="number"
                value={snappayConfig.min_amount}
                onChange={(e) =>
                  setSnappayConfig({
                    ...snappayConfig,
                    min_amount: Number(e.target.value),
                  })
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono tabular-nums"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                حداکثر سقف مجاز سرویس اعتباری (تومان)
              </label>
              <input
                type="number"
                value={snappayConfig.max_amount}
                onChange={(e) =>
                  setSnappayConfig({
                    ...snappayConfig,
                    max_amount: Number(e.target.value),
                  })
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono tabular-nums"
                dir="ltr"
              />
            </div>
          </div>

          {/* Official Snapp! Pay Endpoints Reference */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
            <div className="font-black text-slate-800">
              مراحل استاندارد چرخه تراکنش در مستندات Snapp! Pay:
            </div>
            <ul className="space-y-1.5 text-slate-600 font-mono text-[11px]" dir="ltr">
              <li>1. POST /api/online/v1/oauth/token (scope: online-merchant)</li>
              <li>2. GET  /api/online/offer/v1/eligible?amount={'{amountIRR}'}</li>
              <li>3. POST /api/online/payment/v1/token (returns paymentToken & paymentPageUrl)</li>
              <li>4. POST /api/online/payment/v1/verify (validates returned paymentToken)</li>
              <li>5. POST /api/online/payment/v1/settle (finalizes installment settlement)</li>
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleTestSnappPay}
              disabled={testingSnapp}
              className="px-4 py-2.5 rounded-xl bg-secondary hover:bg-secondary-dark text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${testingSnapp ? 'animate-spin' : ''}`} />
              <span>تست اتصال OAuth2 و صدور توکن اسنپ‌پی</span>
            </button>

            <button
              type="submit"
              disabled={savingConfig}
              className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-light text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{savingConfig ? 'در حال ذخیره...' : 'ذخیره تنظیمات اسنپ‌پی'}</span>
            </button>
          </div>
        </form>

        {/* Live Eligibility & Token Payload Inspector */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
          <h3 className="font-black text-sm text-slate-900 pb-3 border-b border-slate-100 flex items-center gap-2">
            <Code2 className="w-4 h-4 text-secondary" />
            <span>شبیه‌ساز فنی پیلود JSON وب‌سرویس اسنپ‌پی (پیش‌نمایش داخلی)</span>
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              مبلغ سبد خرید آزمایشی (تومان)
            </label>
            <input
              type="number"
              value={testAmount}
              onChange={(e) => setTestAmount(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono tabular-nums"
              dir="ltr"
            />
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">وضعیت استعلام فنی (`eligible`):</span>
              <span className="font-bold text-emerald-700">
                {installmentPreview.eligible ? 'در بازه مجاز وب‌سرویس' : 'خارج از بازه مجاز'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">مبلغ معادل ریالی (`amount`):</span>
              <span className="font-mono font-bold text-slate-800 tabular-nums">
                {formatPrice(installmentPreview.totalRial)} ریال
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">پیش‌پرداخت (قسط اول):</span>
              <span className="font-bold text-primary tabular-nums">
                {formatPrice(installmentPreview.upfrontToman)} تومان
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">۳ قسط ماهانه بعدی:</span>
              <span className="font-bold text-slate-800 tabular-nums">
                هر ماه {formatPrice(installmentPreview.perMonthToman)} تومان
              </span>
            </div>
          </div>

          {snappTrace && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs space-y-1.5">
              <div className="font-black text-emerald-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>پاسخ تست زنده وب‌سرویس اسنپ‌پی:</span>
              </div>
              <div className="font-mono text-[11px] text-emerald-800" dir="ltr">
                Token: {snappTrace.step3_token?.paymentToken}
              </div>
              <div className="font-mono text-[11px] text-emerald-700 truncate" dir="ltr">
                Redirect: {snappTrace.step3_token?.paymentPageUrl}
              </div>
            </div>
          )}

          <div>
            <span className="block text-[11px] font-bold text-slate-500 mb-1.5">
              نمونه بدنه ارسالی به `POST /api/online/payment/v1/token`:
            </span>
            <pre
              className="bg-slate-900 text-slate-100 p-3.5 rounded-2xl text-[11px] font-mono overflow-x-auto max-h-56"
              dir="ltr"
            >
              {JSON.stringify(sampleTokenPayload, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. SMS GATEWAY SETTINGS & PATTERN/OTP DISPATCHER VIEW
 * ========================================================================== */
export const AdminSmsView: React.FC<{
  smsConfig: any;
  setSmsConfig: React.Dispatch<React.SetStateAction<any>>;
  smsLogs: any[];
  setSmsLogs: React.Dispatch<React.SetStateAction<any[]>>;
  onSaveSettings: (values: Record<string, any>) => Promise<void>;
  showToast: (msg: string) => void;
}> = ({ smsConfig, setSmsConfig, smsLogs, setSmsLogs, onSaveSettings, showToast }) => {
  const [testReceptor, setTestReceptor] = useState('09120000000');
  const [testToken, setTestToken] = useState('48291');
  const [sendingTest, setSendingTest] = useState(false);
  const [savingSms, setSavingSms] = useState(false);

  const livePayload = buildSmsProviderPayload({
    provider: smsConfig.sms_provider || 'kavenegar',
    apiKey: smsConfig.sms_api_key || '',
    senderLine: smsConfig.sms_sender_line || '10008663',
    receptor: testReceptor,
    patternCode: smsConfig.sms_otp_pattern || 'nodehi-otp-verify',
    token: testToken,
    username: smsConfig.sms_username || 'nodehi_store',
  });

  const handleSaveSmsSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSms(true);
    try {
      await onSaveSettings({
        sms_provider: smsConfig.sms_provider,
        sms_api_key: smsConfig.sms_api_key,
        sms_sender_line: smsConfig.sms_sender_line,
        sms_username: smsConfig.sms_username,
        sms_admin_mobile: smsConfig.sms_admin_mobile,
        sms_otp_pattern: smsConfig.sms_otp_pattern,
        sms_order_pattern: smsConfig.sms_order_pattern,
        sms_shipped_pattern: smsConfig.sms_shipped_pattern,
        sms_admin_alert_pattern: smsConfig.sms_admin_alert_pattern,
        sms_enable_otp: String(smsConfig.sms_enable_otp),
        sms_enable_order_confirm: String(smsConfig.sms_enable_order_confirm),
        sms_enable_shipping_tracking: String(smsConfig.sms_enable_shipping_tracking),
        sms_enable_admin_alert: String(smsConfig.sms_enable_admin_alert),
      });
      showToast('تنظیمات درگاه پیامکی و کدهای پترن با موفقیت ذخیره شد.');
    } finally {
      setSavingSms(false);
    }
  };

  const handleSendTestSms = async () => {
    setSendingTest(true);
    try {
      const res = await api.testAdminSms({
        provider: smsConfig.sms_provider,
        receptor: testReceptor,
        pattern_code: smsConfig.sms_otp_pattern,
        token: testToken,
        sender_line: smsConfig.sms_sender_line,
      });
      if (res.ok && res.log) {
        setSmsLogs((prev) => [res.log, ...prev]);
        showToast(res.message);
      }
    } catch (err: any) {
      showToast(err.message || 'خطا در ارسال پیامک آزمایشی');
    } finally {
      setSendingTest(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* SMS Configuration Form */}
        <form
          onSubmit={handleSaveSmsSettings}
          className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6 space-y-5"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-secondary" />
              <div>
                <h2 className="font-black text-base text-slate-900">
                  تنظیمات وب‌سرویس پیامکی و پترن‌های خدماتی (OTP & Order SMS)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  پشتیبانی از کاوه‌نگار، SMS.ir، فراز اس‌ام‌اس (IPPanel) و ملی‌پیامک بر اساس ارسال سریع پترن
                </p>
              </div>
            </div>
          </div>

          {/* Provider Selector */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { id: 'kavenegar', label: 'کاوه‌نگار (Kavenegar)', sub: 'Lookup Verify API' },
              { id: 'smsir', label: 'اس‌ام‌اس آی‌آر (SMS.ir)', sub: 'Verify REST v1' },
              { id: 'farazsms', label: 'فراز اس‌ام‌اس (IPPanel)', sub: 'Edge Pattern API' },
              { id: 'melipayamak', label: 'ملی‌پیامک', sub: 'BaseServiceNumber' },
            ].map((prov) => (
              <button
                key={prov.id}
                type="button"
                onClick={() => setSmsConfig({ ...smsConfig, sms_provider: prov.id })}
                className={`p-3 rounded-2xl border text-right transition-all ${
                  smsConfig.sms_provider === prov.id
                    ? 'border-secondary bg-secondary/10 text-primary font-black'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="text-xs font-bold">{prov.label}</div>
                <div className="text-[10px] text-slate-500 font-mono mt-0.5">{prov.sub}</div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                کلید وب‌سرویس / توکن امنیتی (`API Key` / `X-API-KEY`)
              </label>
              <input
                type="text"
                value={smsConfig.sms_api_key}
                onChange={(e) => setSmsConfig({ ...smsConfig, sms_api_key: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                شماره خط خدماتی ارسال‌کننده (`Sender Line`)
              </label>
              <input
                type="text"
                value={smsConfig.sms_sender_line}
                onChange={(e) =>
                  setSmsConfig({ ...smsConfig, sms_sender_line: e.target.value })
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono tabular-nums"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                شماره موبایل مدیر جهت دریافت هشدار سفارش جدید
              </label>
              <input
                type="tel"
                value={smsConfig.sms_admin_mobile}
                onChange={(e) =>
                  setSmsConfig({ ...smsConfig, sms_admin_mobile: e.target.value })
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono tabular-nums"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                کد پترن ورود دو مرحله‌ای (`OTP Template / Pattern Code`)
              </label>
              <input
                type="text"
                value={smsConfig.sms_otp_pattern}
                onChange={(e) =>
                  setSmsConfig({ ...smsConfig, sms_otp_pattern: e.target.value })
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                کد پترن ثبت سفارش موفق مشتری (`Order Placed Pattern`)
              </label>
              <input
                type="text"
                value={smsConfig.sms_order_pattern}
                onChange={(e) =>
                  setSmsConfig({ ...smsConfig, sms_order_pattern: e.target.value })
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                کد پترن ارسال مرسوله و کد رهگیری (`Order Shipped Pattern`)
              </label>
              <input
                type="text"
                value={smsConfig.sms_shipped_pattern}
                onChange={(e) =>
                  setSmsConfig({ ...smsConfig, sms_shipped_pattern: e.target.value })
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                کد پترن اطلاع‌رسانی سفارش جدید به مدیر (`Admin Alert Pattern`)
              </label>
              <input
                type="text"
                value={smsConfig.sms_admin_alert_pattern}
                onChange={(e) =>
                  setSmsConfig({ ...smsConfig, sms_admin_alert_pattern: e.target.value })
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono"
                dir="ltr"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            {[
              { key: 'sms_enable_otp', label: 'ارسال خودکار کد تایید ورود (OTP)' },
              { key: 'sms_enable_order_confirm', label: 'ارسال پیامک ثبت سفارش به خریدار' },
              { key: 'sms_enable_shipping_tracking', label: 'ارسال پیامک کد رهگیری باربری/پست' },
              { key: 'sms_enable_admin_alert', label: 'ارسال پیامک سفارش جدید به مدیر کل' },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer text-xs font-bold text-slate-700"
              >
                <input
                  type="checkbox"
                  checked={Boolean(smsConfig[item.key])}
                  onChange={(e) =>
                    setSmsConfig({ ...smsConfig, [item.key]: e.target.checked })
                  }
                  className="w-4 h-4 accent-secondary rounded"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingSms}
              className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-light text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{savingSms ? 'در حال ذخیره...' : 'ذخیره تنظیمات پیامکی'}</span>
            </button>
          </div>
        </form>

        {/* Live Pattern Tester & Request Inspector */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
          <h3 className="font-black text-sm text-slate-900 pb-3 border-b border-slate-100 flex items-center gap-2">
            <Send className="w-4 h-4 text-secondary" />
            <span>تست زنده ارسال پترن و مشاهده ساختار وب‌سرویس</span>
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                شماره گیرنده آزمایشی
              </label>
              <input
                type="tel"
                value={testReceptor}
                onChange={(e) => setTestReceptor(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono tabular-nums"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                مقدار متغیر (`%token%` / `Code`)
              </label>
              <input
                type="text"
                value={testToken}
                onChange={(e) => setTestToken(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono tabular-nums"
                dir="ltr"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleSendTestSms}
            disabled={sendingTest}
            className="w-full bg-secondary hover:bg-secondary-dark text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            <span>
              {sendingTest
                ? 'در حال ارسال به وب‌سرویس...'
                : `ارسال پیامک آزمایشی با ${livePayload.providerName}`}
            </span>
          </button>

          <div className="space-y-1.5">
            <span className="block text-[11px] font-bold text-slate-500">
              درخواست HTTP تولیدشده طبق مستندات {livePayload.providerName}:
            </span>
            <pre
              className="bg-slate-900 text-slate-100 p-3.5 rounded-2xl text-[11px] font-mono overflow-x-auto max-h-52"
              dir="ltr"
            >
              {JSON.stringify(
                {
                  endpoint: livePayload.endpoint,
                  headers: livePayload.headers,
                  body: livePayload.body,
                },
                null,
                2
              )}
            </pre>
          </div>
        </div>
      </div>

      {/* Sent SMS Outbox Log */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
        <h3 className="font-black text-sm text-slate-900 pb-3 border-b border-slate-100">
          گزارش آخرین پیامک‌های ارسالی سیستم ({smsLogs.length})
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400">
                <th className="pb-2.5 pr-2">درگاه</th>
                <th className="pb-2.5">شماره گیرنده</th>
                <th className="pb-2.5">کد پترن</th>
                <th className="pb-2.5">متن / متغیر</th>
                <th className="pb-2.5">وضعیت</th>
                <th className="pb-2.5">زمان</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {smsLogs.map((log, i) => (
                <tr key={log.id || i} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-2 font-mono font-bold text-primary uppercase">
                    {log.provider}
                  </td>
                  <td className="py-3 font-mono text-slate-700 tabular-nums" dir="ltr">
                    {log.receptor}
                  </td>
                  <td className="py-3 font-mono text-slate-600">{log.pattern_code}</td>
                  <td className="py-3 text-slate-600">{log.message}</td>
                  <td className="py-3">
                    <span className="text-emerald-700 font-bold">{log.status}</span>
                  </td>
                  <td className="py-3 font-mono text-slate-400 text-[11px] tabular-nums" dir="ltr">
                    {log.created_at}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. TOROB & DIGIKALA SELLER OPEN API MARKETPLACES VIEW
 * ========================================================================== */
export const AdminMarketplacesView: React.FC<{
  products: any[];
  onUpdateProduct: (prod: any, patch: Record<string, any>) => Promise<void>;
  marketplaceConfig: { torob: any; digikala: any };
  setMarketplaceConfig: React.Dispatch<React.SetStateAction<{ torob: any; digikala: any }>>;
  onSaveSettings: (values: Record<string, any>) => Promise<void>;
  showToast: (msg: string) => void;
}> = ({
  products,
  onUpdateProduct,
  marketplaceConfig,
  setMarketplaceConfig,
  onSaveSettings,
  showToast,
}) => {
  const [torobPreview, setTorobPreview] = useState<any | null>(null);
  const [loadingTorob, setLoadingTorob] = useState(false);
  const [syncingDigikala, setSyncingDigikala] = useState(false);
  const [digikalaSyncResult, setDigikalaSyncResult] = useState<any | null>(null);
  const [savingMp, setSavingMp] = useState(false);

  const handleFetchTorobPreview = async () => {
    setLoadingTorob(true);
    try {
      const feed = await api.getTorobFeed(1);
      setTorobPreview(feed);
      showToast(
        `فید رسمی ترب (/api/torob/products) با ${feed.count} محصول فعال تولید و اعتبارسنجی شد.`
      );
    } catch (err: any) {
      showToast(err.message || 'خطا در دریافت فید ترب');
    } finally {
      setLoadingTorob(false);
    }
  };

  const handleSyncDigikala = async () => {
    setSyncingDigikala(true);
    try {
      const res = await api.syncDigikalaVariants(
        Number(marketplaceConfig.digikala?.lead_time_days || 1)
      );
      if (res.ok) {
        setDigikalaSyncResult(res);
        setMarketplaceConfig((prev) => ({
          ...prev,
          digikala: { ...prev.digikala, last_sync: res.synced_at },
        }));
        showToast(res.message);
      }
    } catch (err: any) {
      showToast(err.message || 'خطا در همگام‌سازی با دیجی‌کالا');
    } finally {
      setSyncingDigikala(false);
    }
  };

  const handleSaveMarketplaceSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingMp(true);
    try {
      await onSaveSettings({
        torob_enabled: String(marketplaceConfig.torob?.enabled ?? true),
        torob_price_markup_percent: String(
          marketplaceConfig.torob?.price_markup_percent ?? 0
        ),
        torob_guarantee_override:
          marketplaceConfig.torob?.guarantee_override ?? '',
        digikala_enabled: String(marketplaceConfig.digikala?.enabled ?? true),
        digikala_seller_id: marketplaceConfig.digikala?.seller_id ?? '',
        digikala_api_key: marketplaceConfig.digikala?.api_key ?? '',
        digikala_lead_time_days: String(
          marketplaceConfig.digikala?.lead_time_days ?? 1
        ),
        digikala_max_per_order: String(
          marketplaceConfig.digikala?.max_per_order ?? 2
        ),
      });
      showToast('تنظیمات اتصال به ترب و پنل فروشندگان دیجی‌کالا ذخیره شد.');
    } finally {
      setSavingMp(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSaveMarketplaceSettings}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        {/* Torob Official Feed Integration Card */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="font-black text-base text-slate-900 flex items-center gap-2">
                <Globe className="w-5 h-5 text-secondary" />
                <span>اتصال رسمی به موتور جستجوی ترب (Torob API v3/v4)</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                فید استاندارد JSON منطبق با مستندات ربات خزنده ترب (`page_unique`, `current_price`, `availability: instock`)
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
            <div>
              <span className="text-[11px] text-slate-500 block">
                آدرس وب‌سرویس فید محصولات ترب (Torob Endpoint):
              </span>
              <code className="text-xs font-mono font-black text-primary" dir="ltr">
                /api/torob/products
              </code>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(
                    `${window.location.origin}/api/torob/products`
                  );
                  showToast('لینک وب‌سرویس فید ترب کپی شد.');
                }}
                className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold flex items-center gap-1 hover:bg-slate-100"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>کپی لینک</span>
              </button>
              <a
                href="/api/torob/products"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-xl bg-primary text-white text-xs font-bold flex items-center gap-1"
              >
                <span>مشاهده فید</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                درصد تعدیل قیمت ویژه ترب (مثلاً `-1` برای ۱٪ تخفیف رقابتی)
              </label>
              <input
                type="number"
                step="0.5"
                value={marketplaceConfig.torob?.price_markup_percent ?? 0}
                onChange={(e) =>
                  setMarketplaceConfig((prev) => ({
                    ...prev,
                    torob: {
                      ...prev.torob,
                      price_markup_percent: Number(e.target.value),
                    },
                  }))
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono tabular-nums"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                عنوان گارانتی پیش‌فرض ارسالی به ترب (`guarantee`)
              </label>
              <input
                type="text"
                value={marketplaceConfig.torob?.guarantee_override ?? ''}
                onChange={(e) =>
                  setMarketplaceConfig((prev) => ({
                    ...prev,
                    torob: { ...prev.torob, guarantee_override: e.target.value },
                  }))
                }
                placeholder="وضعیت گارانتی: نامشخص / پیش از خرید استعلام شود"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={handleFetchTorobPreview}
              disabled={loadingTorob}
              className="px-4 py-2.5 rounded-xl bg-secondary hover:bg-secondary-dark text-white font-bold text-xs flex items-center gap-1.5"
            >
              <RefreshCw className={`w-4 h-4 ${loadingTorob ? 'animate-spin' : ''}`} />
              <span>تست و پیش‌نمایش زنده خروجی فید ترب</span>
            </button>

            <button
              type="submit"
              disabled={savingMp}
              className="px-4 py-2.5 rounded-xl bg-primary text-white font-bold text-xs flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>ذخیره تنظیمات مارکت‌پلیس‌ها</span>
            </button>
          </div>

          {torobPreview && (
            <div className="space-y-1.5 pt-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-emerald-700">
                  تعداد کل محصولات در فید: {torobPreview.count} کالا (max_pages:{' '}
                  {torobPreview.max_pages})
                </span>
              </div>
              <pre
                className="bg-slate-900 text-slate-100 p-3.5 rounded-2xl text-[11px] font-mono overflow-x-auto max-h-48"
                dir="ltr"
              >
                {JSON.stringify(
                  {
                    count: torobPreview.count,
                    max_pages: torobPreview.max_pages,
                    products: (torobPreview.products || []).slice(0, 2),
                  },
                  null,
                  2
                )}
              </pre>
            </div>
          )}
        </div>

        {/* Digikala Seller Open API v1 Card */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="font-black text-base text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-accent" />
                <span>اتصال به پنل فروشندگان دیجی‌کالا (Digikala Seller Open API)</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                به‌روزرسانی خودکار موجودی و قیمت ریالی تنوع‌ها (`DKPC`) از طریق `/open-api/v1/batch/variant/update`
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                شناسه فروشنده دیجی‌کالا (`Seller ID`)
              </label>
              <input
                type="text"
                value={marketplaceConfig.digikala?.seller_id ?? ''}
                onChange={(e) =>
                  setMarketplaceConfig((prev) => ({
                    ...prev,
                    digikala: { ...prev.digikala, seller_id: e.target.value },
                  }))
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                بازه ارسال فروشنده (`shipping_lead_time` روز کاری)
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={marketplaceConfig.digikala?.lead_time_days ?? 1}
                onChange={(e) =>
                  setMarketplaceConfig((prev) => ({
                    ...prev,
                    digikala: {
                      ...prev.digikala,
                      lead_time_days: Number(e.target.value),
                    },
                  }))
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono tabular-nums"
                dir="ltr"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                توکن اختصاصی Open API فروشندگان دیجی‌کالا (`Authorization Key`)
              </label>
              <input
                type="text"
                value={marketplaceConfig.digikala?.api_key ?? ''}
                onChange={(e) =>
                  setMarketplaceConfig((prev) => ({
                    ...prev,
                    digikala: { ...prev.digikala, api_key: e.target.value },
                  }))
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono"
                dir="ltr"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">آخرین همگام‌سازی موفق با دیجی‌کالا:</span>
              <span className="font-mono font-bold text-slate-800 tabular-nums" dir="ltr">
                {marketplaceConfig.digikala?.last_sync || '-'}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 font-mono" dir="ltr">
              POST https://seller.digikala.com/open-api/v1/batch/variant/update
            </div>
          </div>

          <button
            type="button"
            onClick={handleSyncDigikala}
            disabled={syncingDigikala}
            className="w-full bg-accent hover:bg-accent-dark text-white font-black py-3 rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${syncingDigikala ? 'animate-spin' : ''}`} />
            <span>
              {syncingDigikala
                ? 'در حال ارسال دسته‌ای به سرور دیجی‌کالا...'
                : 'همگام‌سازی آنی موجودی و قیمت تمام کالاها با دیجی‌کالا (Batch Sync)'}
            </span>
          </button>

          {digikalaSyncResult && (
            <div className="space-y-1.5 pt-1">
              <div className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {digikalaSyncResult.variants_count} کد تنوع (`DKPC`) با موفقیت همگام‌سازی شد:
                </span>
              </div>
              <pre
                className="bg-slate-900 text-slate-100 p-3.5 rounded-2xl text-[11px] font-mono overflow-x-auto max-h-48"
                dir="ltr"
              >
                {JSON.stringify(
                  {
                    endpoint: digikalaSyncResult.endpoint,
                    synced_at: digikalaSyncResult.synced_at,
                    variants: (digikalaSyncResult.variants || []).slice(0, 3),
                  },
                  null,
                  2
                )}
              </pre>
            </div>
          )}
        </div>
      </form>

      {/* Product Mapping Table for DKP / DKPC & Torob Visibility */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-black text-sm text-slate-900">
              جدول نگاشت کد کالای دیجی‌کالا (`DKP` / `DKPC`) و وضعیت انتشار در فید ترب
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              کد تنوع (`DKPC`) هر کالا و قیمت معادل ریالی ارسالی به دیجی‌کالا و ترب را به صورت مستقیم مدیریت کنید
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400">
                <th className="pb-3 pr-2">محصول</th>
                <th className="pb-3">قیمت سایت (تومان)</th>
                <th className="pb-3">معادل دیجی‌کالا (ریال)</th>
                <th className="pb-3">موجودی</th>
                <th className="pb-3">کد کالا (`DKP`)</th>
                <th className="pb-3">کد تنوع (`DKPC`)</th>
                <th className="pb-3">انتشار در ترب</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((prod) => (
                <tr key={prod.id} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-2 font-bold text-slate-800">{prod.name}</td>
                  <td className="py-3 font-bold text-slate-700 tabular-nums">
                    {formatPrice(prod.price)} ت
                  </td>
                  <td className="py-3 font-mono text-primary font-bold tabular-nums">
                    {formatPrice(Number(prod.price || 0) * 10)} ریال
                  </td>
                  <td className="py-3 font-mono font-bold tabular-nums">{prod.stock}</td>
                  <td className="py-3">
                    <input
                      type="text"
                      defaultValue={
                        prod.dkp || `DKP-1420${String(prod.id).padStart(2, '0')}`
                      }
                      onBlur={(e) => {
                        if (e.target.value !== prod.dkp) {
                          onUpdateProduct(prod, { dkp: e.target.value });
                        }
                      }}
                      className="w-28 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 font-mono text-[11px]"
                      dir="ltr"
                    />
                  </td>
                  <td className="py-3">
                    <input
                      type="text"
                      defaultValue={
                        prod.dkpc || `8831${String(prod.id).padStart(2, '0')}`
                      }
                      onBlur={(e) => {
                        if (e.target.value !== prod.dkpc) {
                          onUpdateProduct(prod, { dkpc: e.target.value });
                        }
                      }}
                      className="w-24 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 font-mono text-[11px]"
                      dir="ltr"
                    />
                  </td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProduct(prod, {
                          torob_enabled: prod.torob_enabled === false ? true : false,
                        })
                      }
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                        prod.torob_enabled !== false
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {prod.torob_enabled !== false ? 'فعال در ترب' : 'مخفی در ترب'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

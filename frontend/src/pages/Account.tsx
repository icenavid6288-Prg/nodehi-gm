import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Package, MapPin, LogOut, Plus, Trash2, Shield, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { api } from '../lib/api';
import { formatPrice, formatDate, getOrderStatusLabel } from '../lib/format';
import { ProductCard } from '../components/ProductCard';
import { SeoHead } from '../components/SeoHead';

export const Account: React.FC = () => {
  const { user, logout, isAdmin, refreshSession } = useAuth();
  const { wishlist } = useCart();
  const navigate = useNavigate();

  const [orders, setOrders] = useState<any[]>([]);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'orders' | 'addresses' | 'wishlist' | 'profile'>('orders');

  // Profile Name Edit
  const [profileName, setProfileName] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // New Address Form
  const [title, setTitle] = useState('منزل');
  const [province, setProvince] = useState('تهران');
  const [city, setCity] = useState('تهران');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    setProfileName(user.name || '');
    api.getMyOrders().then((res) => {
      if (res.ok) setOrders(res.orders || []);
    });
    api.getAddresses().then((res) => {
      if (res.ok) setAddresses(res.addresses || []);
    });
  }, [user, navigate]);

  if (!user) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = profileName.trim();
    if (trimmed.length < 2) {
      setProfileMsg({ type: 'err', text: 'نام و نام خانوادگی باید حداقل ۲ کاراکتر باشد.' });
      return;
    }
    setProfileSaving(true);
    setProfileMsg(null);
    try {
      const res = await api.updateProfile({ name: trimmed });
      if (res.ok) {
        await refreshSession();
        setProfileMsg({ type: 'ok', text: res.message || 'نام و مشخصات حساب با موفقیت ذخیره شد.' });
      } else {
        setProfileMsg({ type: 'err', text: res.error?.message || 'خطا در ذخیره نام' });
      }
    } catch (err: any) {
      setProfileMsg({ type: 'err', text: err.message || 'خطا در ذخیره نام' });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.createAddress({
        title,
        recipient_name: user.name,
        phone: user.phone,
        province,
        city,
        address,
        postal_code: postalCode,
      });
      if (res.ok) {
        setAddresses([res.address, ...addresses]);
        setAddress('');
        setPostalCode('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAddress = async (id: number) => {
    await api.deleteAddress(id);
    setAddresses(addresses.filter((a) => a.id !== id));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <SeoHead
        title="حساب کاربری من"
        description="مدیریت سفارش‌ها، آدرس‌های منتخب و لیست علاقه‌مندی‌ها در فروشگاه لوازم خانگی نودهی."
        canonicalPath="/account"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center font-black">
                <User className="w-6 h-6" />
              </div>
              <div>
                <div className="font-black text-sm text-slate-800">{user.name || 'نام ثبت نشده'}</div>
                <div className="text-xs text-slate-400 font-mono tabular-nums">{user.phone}</div>
              </div>
            </div>

            <div className="space-y-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-xl transition-colors ${
                  activeTab === 'orders'
                    ? 'bg-primary text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Package className="w-4 h-4" />
                <span>سفارش‌های من ({orders.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('addresses')}
                className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-xl transition-colors ${
                  activeTab === 'addresses'
                    ? 'bg-primary text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <MapPin className="w-4 h-4" />
                <span>آدرس‌های منتخب ({addresses.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('wishlist')}
                className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-xl transition-colors ${
                  activeTab === 'wishlist'
                    ? 'bg-primary text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Heart className="w-4 h-4" />
                <span>علاقه‌مندی‌ها ({wishlist.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-xl transition-colors ${
                  activeTab === 'profile'
                    ? 'bg-primary text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <User className="w-4 h-4" />
                <span>ویرایش مشخصات</span>
              </button>

              {isAdmin && (
                <Link
                  to="/admin"
                  className="w-full flex items-center gap-2.5 px-4 py-3 rounded-xl bg-amber-50 text-amber-800 hover:bg-amber-100"
                >
                  <Shield className="w-4 h-4" />
                  <span>پنل مدیریت فروشگاه</span>
                </Link>
              )}

              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="w-full flex items-center gap-2.5 px-4 py-3 rounded-xl text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="w-4 h-4" />
                <span>خروج از حساب</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9">
          {activeTab === 'profile' && (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
              <h2 className="font-black text-lg text-slate-800 pb-3 border-b border-slate-100">
                ویرایش نام و مشخصات حساب کاربری
              </h2>
              <form onSubmit={handleSaveProfile} className="max-w-md space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    نام و نام خانوادگی *
                  </label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    minLength={2}
                    placeholder="نام و نام خانوادگی خود را وارد کنید"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    شماره موبایل (غیرقابل ویرایش)
                  </label>
                  <input
                    type="text"
                    value={user.phone}
                    disabled
                    dir="ltr"
                    className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono text-left text-slate-500"
                  />
                </div>
                {profileMsg && (
                  <div
                    className={`text-xs font-bold p-3 rounded-xl ${
                      profileMsg.type === 'ok'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-rose-50 text-rose-600 border border-rose-200'
                    }`}
                  >
                    {profileMsg.text}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="bg-primary hover:bg-primary-light disabled:opacity-50 text-white px-6 py-2.5 rounded-xl text-xs font-bold transition-colors"
                >
                  {profileSaving ? 'در حال ذخیره...' : 'ذخیره نام کاربری'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
              <h2 className="font-black text-lg text-slate-800 pb-3 border-b border-slate-100">
                تاریخچه سفارش‌ها
              </h2>
              {orders.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  شما هنوز سفارشی ثبت نکرده‌اید.
                </p>
              ) : (
                orders.map((order) => {
                  const st = getOrderStatusLabel(order.status);
                  return (
                    <div
                      key={order.id}
                      className="border border-slate-100 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 bg-slate-50"
                    >
                      <div>
                        <div className="font-mono font-black text-sm text-primary">
                          {order.order_number}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          {formatDate(order.created_at)}
                        </div>
                      </div>
                      <div className="text-sm font-black text-slate-800 tabular-nums">
                        {formatPrice(order.total)} تومان
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${st.color}`}>
                        {st.label}
                      </span>
                      <Link
                        to={`/track?order=${order.order_number}&phone=${order.phone}`}
                        className="text-xs font-bold text-secondary hover:underline"
                      >
                        مشاهده جزئیات
                      </Link>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
                <h2 className="font-black text-lg text-slate-800 pb-3 border-b border-slate-100">
                  آدرس‌های ثبت‌شده
                </h2>
                {addresses.length === 0 ? (
                  <p className="text-xs text-slate-500">آدرسی ثبت نشده است.</p>
                ) : (
                  addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-100"
                    >
                      <div className="text-xs space-y-1">
                        <span className="font-black text-primary">{addr.title}</span>
                        <p className="text-slate-600">
                          {addr.province}، {addr.city} - {addr.address}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="text-slate-400 hover:text-rose-500 p-2"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={handleAddAddress}
                className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4"
              >
                <h3 className="font-black text-sm text-slate-800 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-secondary" />
                  <span>افزودن آدرس جدید</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="عنوان (منزل / محل کار)"
                    className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                    required
                  />
                  <input
                    type="text"
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    placeholder="استان"
                    className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                    required
                  />
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="شهر"
                    className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                    required
                  />
                </div>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="نشانی دقیق پستی..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs"
                  required
                />
                <button
                  type="submit"
                  className="bg-primary text-white px-5 py-2.5 rounded-xl text-xs font-bold"
                >
                  ذخیره آدرس
                </button>
              </form>
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
              <h2 className="font-black text-lg text-slate-800 pb-3 border-b border-slate-100">
                کالاهای مورد علاقه من
              </h2>
              {wishlist.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  لیست علاقه‌مندی‌های شما خالی است.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {wishlist.map((prod) => (
                    <ProductCard key={prod.id} product={prod} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

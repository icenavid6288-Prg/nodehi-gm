import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone, ShieldCheck, KeyRound, User } from 'lucide-react';
import { api, setAuthToken } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { SeoHead } from '../components/SeoHead';

export const Login: React.FC = () => {
  const [step, setStep] = useState<'phone' | 'otp' | 'profile'>('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [fullName, setFullName] = useState('');
  const [pendingToken, setPendingToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { setSession } = useAuth();
  const navigate = useNavigate();

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.requestOtp(phone);
      if (res.ok) {
        setCode('');
        setStep('otp');
      }
    } catch (err: any) {
      setError(err.message || 'خطا در ارسال کد تأیید');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.verifyOtp(phone, code);
      if (res.ok) {
        const needsProfile = Boolean(res.needsProfile) || !String(res.user?.name || '').trim();
        if (needsProfile) {
          setAuthToken(res.token);
          setPendingToken(res.token);
          setFullName(String(res.user?.name || '').trim());
          setStep('profile');
          return;
        }
        setSession(res.token, res.user);
        navigate('/account');
      }
    } catch (err: any) {
      setError(err.message || 'کد تأیید نامعتبر است');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = fullName.trim();
    if (trimmed.length < 2) {
      setError('وارد کردن نام و نام خانوادگی (حداقل ۲ کاراکتر) الزامی است.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.updateProfile({ name: trimmed });
      if (res.ok && res.user && pendingToken) {
        setSession(pendingToken, res.user);
        navigate('/account');
      } else {
        setError(res.error?.message || 'خطا در ذخیره نام کاربری');
      }
    } catch (err: any) {
      setError(err.message || 'خطا در ذخیره اطلاعات حساب');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <SeoHead
        title="ورود و ثبت‌نام با شماره موبایل"
        description="ورود سریع با کد پیامکی یک‌بارمصرف به حساب کاربری فروشگاه لوازم خانگی نودهی."
        canonicalPath="/login"
      />

      <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-lg space-y-6">
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-primary text-white flex items-center justify-center mx-auto mb-4 shadow-md">
            {step === 'profile' ? <User className="w-7 h-7" /> : <KeyRound className="w-7 h-7" />}
          </div>
          <h1 className="text-xl font-black text-slate-900">
            {step === 'profile' ? 'تکمیل مشخصات حساب' : 'ورود | ثبت‌نام در نودهی'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {step === 'phone'
              ? 'برای ورود یا عضویت، شماره موبایل خود را وارد کنید'
              : step === 'otp'
              ? `کد ۵ رقمی ارسال‌شده به شماره ${phone} را وارد کنید`
              : 'برای تکمیل ثبت‌نام، نام و نام خانوادگی خود را وارد کنید'}
          </p>
        </div>

        {step === 'phone' && (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">شماره موبایل</label>
              <div className="relative">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09120000000"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pr-10 pl-4 text-sm font-mono text-left tabular-nums"
                  dir="ltr"
                  required
                />
                <Phone className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {error && (
              <div className="bg-rose-50 text-rose-600 text-xs font-bold p-3 rounded-xl">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-light text-white font-bold py-3.5 rounded-xl text-sm transition-colors"
            >
              {loading ? 'در حال ارسال کد...' : 'دریافت کد تأیید'}
            </button>
          </form>
        )}

        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">کد تأیید ۵ رقمی</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                maxLength={5}
                inputMode="numeric"
                autoComplete="one-time-code"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-center text-lg font-mono tracking-widest tabular-nums"
                dir="ltr"
                required
              />
            </div>

            {error && (
              <div className="bg-rose-50 text-rose-600 text-xs font-bold p-3 rounded-xl">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-secondary hover:bg-secondary-dark text-white font-bold py-3.5 rounded-xl text-sm transition-colors"
            >
              {loading ? 'در حال بررسی...' : 'تأیید و ادامه'}
            </button>

            <button
              type="button"
              onClick={() => {
                setError(null);
                setCode('');
                setStep('phone');
              }}
              className="w-full text-xs text-slate-500 hover:text-primary font-bold py-1"
            >
              ویرایش شماره موبایل
            </button>
          </form>
        )}

        {step === 'profile' && (
          <form onSubmit={handleCompleteProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                نام و نام خانوادگی *
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="مثال: علی رضایی"
                minLength={2}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm"
                required
                autoFocus
              />
            </div>

            {error && (
              <div className="bg-rose-50 text-rose-600 text-xs font-bold p-3 rounded-xl">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || fullName.trim().length < 2}
              className="w-full bg-secondary hover:bg-secondary-dark disabled:opacity-50 text-white font-bold py-3.5 rounded-xl text-sm transition-colors"
            >
              {loading ? 'در حال ذخیره...' : 'تکمیل ثبت‌نام و ورود'}
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <ShieldCheck className="w-4 h-4 text-secondary" />
          <span>ورود شما به منزله پذیرش قوانین حریم خصوصی نودهی است</span>
        </div>
      </div>
    </div>
  );
};

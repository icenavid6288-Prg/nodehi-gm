import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Phone,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  Mail,
  AlertCircle,
  MessageSquare,
  Headphones,
  ShieldCheck,
  HelpCircle,
  BookOpen,
  Smartphone,
  RefreshCw,
} from 'lucide-react';
import { api } from '../lib/api';
import { useBranding } from '../context/BrandingContext';
import { SeoHead } from '../components/SeoHead';
import { buildContactPageSchema, buildBreadcrumbSchema } from '../lib/seo';

function normalizeDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

interface FormErrors {
  name?: string;
  phone?: string;
  email?: string;
  subject?: string;
  message?: string;
}

const SUBJECT_PRESETS = [
  'مشاوره تخصصی خرید لوازم خانگی و جهیزیه',
  'پیگیری وضعیت ارسال سفارش',
  'سوال درباره شرایط خرید اقساطی',
  'درخواست هماهنگی نصب و گارانتی',
  'پیشنهاد، انتقاد یا همکاری سازمانی',
];

export const Contact: React.FC = () => {
  const {
    storeName,
    brandName,
    supportPhone,
    mobilePhone,
    email,
    address,
    workingHours,
    logoUrl,
    refreshBranding,
  } = useBranding();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [refreshingSettings, setRefreshingSettings] = useState(false);

  const validateForm = (): { valid: boolean; normalizedPhone: string } => {
    const nextErrors: FormErrors = {};
    const cleanName = name.trim();
    const cleanPhone = normalizeDigits(phone).replace(/[^0-9]/g, '');
    const cleanEmail = userEmail.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (!cleanName || cleanName.length < 3) {
      nextErrors.name = 'لطفاً نام و نام خانوادگی خود را به صورت کامل (حداقل ۳ حرف) وارد کنید.';
    }

    if (!/^09\d{9}$/.test(cleanPhone)) {
      nextErrors.phone = 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود (مانند 09123456789).';
    }

    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      nextErrors.email = 'فرمت آدرس ایمیل واردشده معتبر نیست.';
    }

    if (!cleanSubject || cleanSubject.length < 3) {
      nextErrors.subject = 'لطفاً موضوع پیام خود را انتخاب یا تایپ نمایید.';
    }

    if (!cleanMessage || cleanMessage.length < 10) {
      nextErrors.message = 'متن پیام باید حداقل ۱۰ کاراکتر باشد تا کارشناسان بتوانند دقیق پاسخ دهند.';
    }

    setErrors(nextErrors);
    return { valid: Object.keys(nextErrors).length === 0, normalizedPhone: cleanPhone };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setSubmitError(null);

    const { valid, normalizedPhone } = validateForm();
    if (!valid) return;

    setSubmitting(true);
    try {
      const res = await api.submitContact({
        name: name.trim(),
        phone: normalizedPhone,
        email: userEmail.trim() || undefined,
        subject: subject.trim(),
        message: message.trim(),
      });
      if (res.ok) {
        setSuccessMessage(
          res.message || 'پیام شما با موفقیت ثبت شد. کارشناسان ما در کوتاه‌ترین زمان با شما تماس خواهند گرفت.'
        );
        setName('');
        setPhone('');
        setUserEmail('');
        setSubject('');
        setMessage('');
        setErrors({});
      } else {
        setSubmitError(res.error?.message || 'ثبت پیام با خطا مواجه شد. لطفاً مجدداً تلاش کنید.');
      }
    } catch (err: any) {
      setSubmitError(err?.message || 'خطا در برقراری ارتباط با سرور. لطفاً اتصال اینترنت خود را بررسی نمایید.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefreshContactInfo = async () => {
    setRefreshingSettings(true);
    try {
      await refreshBranding();
    } finally {
      setRefreshingSettings(false);
    }
  };

  const contactSchema = useMemo(
    () =>
      buildContactPageSchema({
        storeName,
        brandName,
        phone: supportPhone,
        mobilePhone,
        email,
        address,
        workingHours,
        logoUrl,
      }),
    [storeName, brandName, supportPhone, mobilePhone, email, address, workingHours, logoUrl]
  );

  const breadcrumbSchema = useMemo(
    () =>
      buildBreadcrumbSchema([
        { label: 'صفحه اصلی', to: '/' },
        { label: 'تماس با ما', to: '/contact' },
      ]),
    []
  );

  return (
    <article className="max-w-7xl mx-auto px-4 py-8 sm:py-12 space-y-10" dir="rtl">
      <SeoHead
        title={`تماس با ما، آدرس و مشاوره خرید | ${storeName || `فروشگاه ${brandName}`}`}
        description={`راه‌های ارتباطی، شماره تلفن پشتیبانی (${supportPhone})، موبایل مشاوره، ایمیل، ساعات کاری و نشانی دفتر مرکزی ${storeName}. ارسال پیام مستقیم به واحد فروش و خدمات پس از فروش.`}
        keywords={[
          `تماس با ${brandName}`,
          'شماره تلفن فروشگاه لوازم خانگی',
          'مشاوره خرید جهیزیه',
          'پشتیبانی سفارش لوازم خانگی',
          'آدرس فروشگاه نودهی',
        ]}
        canonicalPath="/contact"
        schemas={[contactSchema, breadcrumbSchema]}
      />

      {/* Breadcrumbs */}
      <nav aria-label="مسیر راهنما" className="text-xs text-slate-500 flex items-center gap-2">
        <Link to="/" className="hover:text-primary transition-colors">
          صفحه اصلی
        </Link>
        <span>/</span>
        <span className="font-bold text-slate-800">تماس با ما</span>
      </nav>

      {/* Hero Header */}
      <header className="bg-gradient-to-l from-primary via-primary-light to-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-lg">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3.5 py-1.5 rounded-xl text-xs font-bold text-secondary-light">
            <Headphones className="w-4 h-4" />
            <span>پشتیبانی تخصصی پیش و پس از خرید</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black leading-tight">
            تماس با پشتیبانی و واحد فروش {brandName}
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            کارشناسان فروش، مشاوره جهیزیه و پیگیری مرسولات در {storeName} آماده پاسخگویی تلفنی، پیامکی و آنلاین به پرسش‌های شما درباره انتخاب محصول، استعلام موجودی، شرایط خرید اقساطی و هماهنگی نصب هستند.
          </p>
        </div>
      </header>

      {/* Main Grid: Dynamic Contact Info (Left/Right) + Validated Contact Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Dynamic Contact Cards read directly from Site Settings */}
        <section aria-labelledby="contact-details-heading" className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 id="contact-details-heading" className="text-base sm:text-lg font-black text-slate-900">
              اطلاعات تماس و راه‌های ارتباطی
            </h2>
            <button
              type="button"
              onClick={handleRefreshContactInfo}
              disabled={refreshingSettings}
              title="بروزرسانی اطلاعات تماس از سرور"
              className="text-xs font-bold text-slate-500 hover:text-secondary inline-flex items-center gap-1"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshingSettings ? 'animate-spin text-secondary' : ''}`} />
              <span>بروزرسانی</span>
            </button>
          </div>

          <address className="not-italic space-y-4">
            {/* Landline Support Phone */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 flex items-start gap-4 shadow-2xs">
              <div className="w-12 h-12 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
                <Phone className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <h3 className="font-black text-sm text-slate-800">تلفن ثابت مشاوره و فروش</h3>
                <a
                  href={`tel:${supportPhone.replace(/[^0-9+]/g, '')}`}
                  className="text-base font-black text-primary hover:text-secondary transition-colors block tabular-nums"
                  dir="ltr"
                >
                  {supportPhone}
                </a>
                <p className="text-xs text-slate-500">
                  پاسخگویی مستقیم کارشناسان فروش و پیگیری سفارشات
                </p>
              </div>
            </div>

            {/* Mobile Support Phone */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 flex items-start gap-4 shadow-2xs">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                <Smartphone className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <h3 className="font-black text-sm text-slate-800">تلفن همراه و پشتیبانی پیامکی / آنلاین</h3>
                <a
                  href={`tel:${mobilePhone.replace(/[^0-9+]/g, '')}`}
                  className="text-base font-black text-emerald-700 hover:text-emerald-800 transition-colors block tabular-nums"
                  dir="ltr"
                >
                  {mobilePhone}
                </a>
                <p className="text-xs text-slate-500">
                  پشتیبانی سریع در پیام‌رسان‌ها و مشاوره خرید جهیزیه
                </p>
              </div>
            </div>

            {/* Email & Working Hours */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 flex items-start gap-4 shadow-2xs">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <div>
                  <h3 className="font-black text-sm text-slate-800">ساعات پاسخگویی</h3>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{workingHours}</p>
                </div>
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-[11px] font-bold text-slate-400 block">پست الکترونیکی رسمی:</span>
                  <a
                    href={`mailto:${email}`}
                    className="text-xs font-bold text-primary hover:text-secondary inline-flex items-center gap-1.5 font-mono mt-0.5"
                    dir="ltr"
                  >
                    <Mail className="w-3.5 h-3.5 text-secondary" />
                    <span>{email}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Physical Address */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 flex items-start gap-4 shadow-2xs">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <MapPin className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <h3 className="font-black text-sm text-slate-800">نشانی نمایشگاه و دفتر مرکزی</h3>
                <p className="text-xs text-slate-600 leading-loose">{address}</p>
              </div>
            </div>
          </address>

          {/* Quick Self-Service Links */}
          <div className="bg-slate-100/80 rounded-3xl p-5 border border-slate-200/70 space-y-3">
            <h3 className="text-xs font-black text-slate-700">دسترسی سریع به بخش‌های راهنما:</h3>
            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              <Link
                to="/track"
                className="bg-white rounded-xl p-2.5 border border-slate-200/80 hover:border-secondary text-slate-700 flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-secondary shrink-0" />
                <span>پیگیری سفارش</span>
              </Link>
              <Link
                to="/faq"
                className="bg-white rounded-xl p-2.5 border border-slate-200/80 hover:border-secondary text-slate-700 flex items-center gap-2"
              >
                <HelpCircle className="w-4 h-4 text-secondary shrink-0" />
                <span>سوالات متداول</span>
              </Link>
              <Link
                to="/guides"
                className="bg-white rounded-xl p-2.5 border border-slate-200/80 hover:border-secondary text-slate-700 flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4 text-secondary shrink-0" />
                <span>راهنمای خرید</span>
              </Link>
              <Link
                to="/legal/warranty"
                className="bg-white rounded-xl p-2.5 border border-slate-200/80 hover:border-secondary text-slate-700 flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-secondary shrink-0" />
                <span>شرایط گارانتی</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Contact Form */}
        <section aria-labelledby="contact-form-heading" className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 space-y-5 shadow-xs"
          >
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center shrink-0">
                <MessageSquare className="w-5 h-5 text-secondary-light" />
              </div>
              <div>
                <h2 id="contact-form-heading" className="font-black text-base sm:text-lg text-slate-900">
                  ارسال پیام مستقیم به واحد فروش و پشتیبانی
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  فیلدهای ستاره‌دار (*) الزامی هستند. پیام شما مستقیماً در پنل پشتیبانی ثبت و بررسی می‌شود.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Name */}
              <div>
                <label htmlFor="contact-name" className="block text-xs font-bold text-slate-700 mb-1.5">
                  نام و نام خانوادگی *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="مثلاً: علی محمدی"
                  aria-invalid={Boolean(errors.name)}
                  className={`w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 text-sm outline-none transition-colors ${
                    errors.name
                      ? 'border-rose-400 bg-rose-50/30 focus:border-rose-500'
                      : 'border-slate-200 focus:bg-white focus:border-secondary'
                  }`}
                  required
                />
                {errors.name && (
                  <p className="text-[11px] text-rose-600 font-bold mt-1">{errors.name}</p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="contact-phone" className="block text-xs font-bold text-slate-700 mb-1.5">
                  شماره موبایل *
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  placeholder="09123456789"
                  aria-invalid={Boolean(errors.phone)}
                  className={`w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 text-sm tabular-nums outline-none transition-colors ${
                    errors.phone
                      ? 'border-rose-400 bg-rose-50/30 focus:border-rose-500'
                      : 'border-slate-200 focus:bg-white focus:border-secondary'
                  }`}
                  dir="ltr"
                  required
                />
                {errors.phone && (
                  <p className="text-[11px] text-rose-600 font-bold mt-1">{errors.phone}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Email */}
              <div>
                <label htmlFor="contact-email" className="block text-xs font-bold text-slate-700 mb-1.5">
                  آدرس ایمیل (اختیاری)
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={userEmail}
                  onChange={(e) => {
                    setUserEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  className={`w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 text-sm outline-none transition-colors ${
                    errors.email
                      ? 'border-rose-400 bg-rose-50/30 focus:border-rose-500'
                      : 'border-slate-200 focus:bg-white focus:border-secondary'
                  }`}
                  dir="ltr"
                />
                {errors.email && (
                  <p className="text-[11px] text-rose-600 font-bold mt-1">{errors.email}</p>
                )}
              </div>

              {/* Subject */}
              <div>
                <label htmlFor="contact-subject" className="block text-xs font-bold text-slate-700 mb-1.5">
                  موضوع پیام *
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value);
                    if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
                  }}
                  placeholder="مشاوره خرید جهیزیه / پیگیری سفارش"
                  aria-invalid={Boolean(errors.subject)}
                  className={`w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 text-sm outline-none transition-colors ${
                    errors.subject
                      ? 'border-rose-400 bg-rose-50/30 focus:border-rose-500'
                      : 'border-slate-200 focus:bg-white focus:border-secondary'
                  }`}
                  required
                />
                {errors.subject && (
                  <p className="text-[11px] text-rose-600 font-bold mt-1">{errors.subject}</p>
                )}
              </div>
            </div>

            {/* Quick Subject Chips */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-slate-400 block">انتخاب سریع موضوع:</span>
              <div className="flex flex-wrap gap-1.5">
                {SUBJECT_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setSubject(preset);
                      if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
                    }}
                    className={`text-[11px] font-bold px-3 py-1.5 rounded-xl border transition-colors ${
                      subject === preset
                        ? 'bg-secondary text-white border-secondary'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-secondary'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Message */}
            <div>
              <label htmlFor="contact-message" className="block text-xs font-bold text-slate-700 mb-1.5">
                متن پیام *
              </label>
              <textarea
                id="contact-message"
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                }}
                rows={5}
                placeholder="لطفاً مدل دستگاه، شماره سفارش یا سوال خود را با جزئیات بنویسید..."
                aria-invalid={Boolean(errors.message)}
                className={`w-full bg-slate-50 border rounded-xl p-3.5 text-sm outline-none transition-colors ${
                  errors.message
                    ? 'border-rose-400 bg-rose-50/30 focus:border-rose-500'
                    : 'border-slate-200 focus:bg-white focus:border-secondary'
                }`}
                required
              />
              {errors.message && (
                <p className="text-[11px] text-rose-600 font-bold mt-1">{errors.message}</p>
              )}
            </div>

            {/* Success & Error Messages */}
            {successMessage && (
              <div
                role="status"
                className="bg-emerald-50 text-emerald-800 text-xs font-bold p-4 rounded-2xl flex items-start gap-2.5 border border-emerald-200"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p>{successMessage}</p>
                  <p className="text-[11px] font-normal text-emerald-700">
                    در موارد فوری می‌توانید با شماره {supportPhone} نیز تماس بگیرید.
                  </p>
                </div>
              </div>
            )}

            {submitError && (
              <div
                role="alert"
                className="bg-rose-50 text-rose-800 text-xs font-bold p-4 rounded-2xl flex items-center gap-2.5 border border-rose-200"
              >
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
              <p className="text-[11px] text-slate-400">
                اطلاعات تماس شما نزد {storeName} کاملاً محرمانه محفوظ می‌ماند.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="bg-primary hover:bg-primary-light disabled:opacity-60 text-white font-bold px-7 py-3.5 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'در حال ثبت پیام...' : 'ارسال پیام به پشتیبانی'}</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </article>
  );
};

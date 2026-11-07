import React, { useState } from 'react';
import { Phone, MapPin, Clock, Send, CheckCircle2, Mail } from 'lucide-react';
import { api } from '../lib/api';
import { useBranding } from '../context/BrandingContext';
import { SeoHead } from '../components/SeoHead';

export const Contact: React.FC = () => {
  const { brandName, supportPhone, mobilePhone, email, address, workingHours } = useBranding();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.submitContact({
        name,
        phone,
        email: userEmail,
        subject,
        message,
      });
      if (res.ok) {
        setSentMessage(res.message || 'پیام شما با موفقیت ثبت شد.');
        setName('');
        setPhone('');
        setUserEmail('');
        setSubject('');
        setMessage('');
      }
    } catch (err: any) {
      setSentMessage(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <SeoHead
        title={`تماس با ما و مشاوره خرید | فروشگاه ${brandName}`}
        description={`راه‌های ارتباطی، شماره تلفن پشتیبانی و آدرس نمایشگاه مرکزی فروشگاه لوازم خانگی ${brandName}.`}
        canonicalPath="/contact"
      />

      <div className="text-center max-w-2xl mx-auto mb-10">
        <h1 className="text-3xl font-black text-slate-900 mb-3">تماس با پشتیبانی {brandName}</h1>
        <p className="text-sm text-slate-500">
          کارشناسان فروش و خدمات پس از فروش ما آماده پاسخگویی به سوالات شما درباره انتخاب کالا، شرایط اقساط و پیگیری سفارش‌ها هستند.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-black text-sm text-slate-800 mb-1">تلفن‌های مشاوره و فروش</h3>
              <p className="text-sm font-bold text-primary tabular-nums" dir="ltr">
                {supportPhone}
              </p>
              <p className="text-xs text-slate-500 mt-1 tabular-nums" dir="ltr">
                پشتیبانی واتساپ و تلگرام: {mobilePhone}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-black text-sm text-slate-800 mb-1">نشانی نمایشگاه و دفتر مرکزی</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{address}</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-black text-sm text-slate-800 mb-1">ساعات پاسخگویی و ایمیل</h3>
              <p className="text-xs text-slate-600">{workingHours}</p>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-1 font-mono">
                <Mail className="w-3.5 h-3.5" /> {email}
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 space-y-4"
        >
          <h2 className="font-black text-lg text-slate-800 pb-3 border-b border-slate-100">
            ارسال پیام مستقیم به واحد فروش و پشتیبانی
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                نام و نام خانوادگی *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">شماره تماس *</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09123456789"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                ایمیل (اختیاری)
              </label>
              <input
                type="email"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">موضوع پیام</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="مشاوره خرید جهیزیه / پیگیری سفارش"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">متن پیام *</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-sm"
              required
            />
          </div>

          {sentMessage && (
            <div className="bg-emerald-50 text-emerald-700 text-xs font-bold p-3.5 rounded-xl flex items-center gap-2 border border-emerald-200">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{sentMessage}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="bg-primary hover:bg-primary-light text-white font-bold px-6 py-3.5 rounded-xl text-sm flex items-center gap-2 transition-colors"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? 'در حال ارسال...' : 'ارسال پیام'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

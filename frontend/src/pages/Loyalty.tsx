import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Award, CheckCircle2, ArrowLeft, Calculator } from 'lucide-react';
import { api } from '../lib/api';
import { formatPrice } from '../lib/format';
import { calculateInstallmentPlan } from '../lib/commerce';
import { SeoHead } from '../components/SeoHead';

export const Loyalty: React.FC = () => {
  const [tiers, setTiers] = useState<any[]>([]);
  const [installments, setInstallments] = useState<any[]>([]);
  const [steps, setSteps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Interactive Calculator State
  const [calcAmount, setCalcAmount] = useState<number>(45000000);
  const [calcMonths, setCalcMonths] = useState<number>(12);
  const [calcDownPct, setCalcDownPct] = useState<number>(30);

  useEffect(() => {
    api
      .getLoyalty()
      .then((res) => {
        if (res.ok) {
          setTiers(res.tiers || []);
          setInstallments(res.installments || []);
          setSteps(res.steps || []);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const plan = calculateInstallmentPlan(calcAmount, calcMonths, calcDownPct);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-12">
      <SeoHead
        title="خرید اقساطی لوازم خانگی و باشگاه مشتریان"
        description="شرایط خرید اقساطی لوازم خانگی و جهیزیه تا ۲۴ ماه بدون ضامن با چک صیادی در فروشگاه نودهی به همراه مزایای باشگاه مشتریان."
        canonicalPath="/loyalty"
      />

      <div className="bg-gradient-to-l from-primary via-primary-light to-slate-900 rounded-3xl p-8 sm:p-12 text-white">
        <span className="inline-block bg-secondary/20 text-secondary-light text-xs font-bold px-3 py-1 rounded-full mb-4">
          طرح تسهیلات جهیزیه و خانواده نودهی
        </span>
        <h1 className="text-2xl sm:text-4xl font-black mb-4">
          خرید اقساطی آسان تا سقف ۱۵۰ میلیون تومان بدون ضامن
        </h1>
        <p className="text-slate-300 text-sm max-w-2xl leading-relaxed mb-6">
          با ارائه چک صیادی بنفش یا اعتبارسنجی بانکی، لوازم خانگی مورد نیاز خود را همین امروز تحویل بگیرید و هزینه آن را در اقساط ۶، ۱۲، ۱۸ یا ۲۴ ماهه پرداخت کنید.
        </p>
        <Link
          to="/shop?installment=1"
          className="inline-flex items-center gap-2 bg-accent hover:bg-accent-dark text-white font-bold px-6 py-3.5 rounded-2xl text-sm shadow-lg"
        >
          <span>مشاهده کالاهای دارای شرایط اقساط</span>
          <ArrowLeft className="w-4 h-4" />
        </Link>
      </div>

      {/* Interactive Installment Calculator */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-2 mb-6">
          <Calculator className="w-5 h-5 text-secondary" />
          <h2 className="text-xl font-black text-slate-900">محاسبه‌گر آنلاین اقساط لوازم خانگی</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-2">
                <span>مبلغ کل خرید شما:</span>
                <span className="text-primary font-black tabular-nums">
                  {formatPrice(calcAmount)} تومان
                </span>
              </div>
              <input
                type="range"
                min={10000000}
                max={150000000}
                step={5000000}
                value={calcAmount}
                onChange={(e) => setCalcAmount(Number(e.target.value))}
                className="w-full accent-secondary cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 mt-1 tabular-nums">
                <span>۱۰ میلیون تومان</span>
                <span>۸۰ میلیون تومان</span>
                <span>۱۵۰ میلیون تومان</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">درصد پیش‌پرداخت</label>
                <div className="flex gap-2">
                  {[20, 30, 40].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setCalcDownPct(pct)}
                      className={`flex-1 py-2.5 rounded-xl text-xs font-bold border tabular-nums ${
                        calcDownPct === pct
                          ? 'bg-primary text-white border-primary'
                          : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      {pct}٪
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">تعداد اقساط</label>
                <div className="flex gap-2">
                  {[6, 12, 18, 24].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setCalcMonths(m)}
                      className={`flex-1 py-2.5 rounded-xl text-xs font-bold border tabular-nums ${
                        calcMonths === m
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
          </div>

          <div className="lg:col-span-5 bg-slate-50 rounded-2xl p-6 border border-slate-200 space-y-3 text-xs">
            <div className="flex justify-between py-2 border-b border-slate-200/70">
              <span className="text-slate-500">مبلغ پیش‌پرداخت نقدی:</span>
              <span className="font-bold text-slate-800 tabular-nums">
                {formatPrice(plan.downPayment)} تومان
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-200/70">
              <span className="text-slate-500">مبلغ تسهیلات اعتباری:</span>
              <span className="font-bold text-slate-800 tabular-nums">
                {formatPrice(plan.principal)} تومان
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-200/70">
              <span className="text-slate-500">مبلغ هر قسط ماهانه:</span>
              <span className="text-base font-black text-secondary-dark tabular-nums">
                {formatPrice(plan.monthlyPayment)} تومان
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-500">مجموع کل بازپرداخت:</span>
              <span className="font-bold text-primary tabular-nums">
                {formatPrice(plan.totalPayable)} تومان
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Installment Plans & Steps */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
            <CreditCard className="w-8 h-8 text-secondary" />
            <h3 className="font-black text-lg text-slate-800">شرایط اقساط با چک صیادی</h3>
            <ul className="space-y-2 text-xs text-slate-600">
              {installments.length > 0 ? (
                installments.map((inst) => (
                  <li key={inst.id} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>
                      {inst.title}: پیش‌پرداخت {inst.down_payment} · کارمزد ماهانه {inst.interest}
                    </span>
                  </li>
                ))
              ) : (
                <>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" /> پیش‌پرداخت از ۲۵٪ تا ۴۰٪ مبلغ کل
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" /> بازپرداخت ۶، ۱۲، ۱۸ و ۲۴ ماهه
                  </li>
                </>
              )}
            </ul>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
            <Award className="w-8 h-8 text-amber-500" />
            <h3 className="font-black text-lg text-slate-800">سطوح باشگاه مشتریان</h3>
            <ul className="space-y-2 text-xs text-slate-600">
              {tiers.map((tier) => (
                <li key={tier.id} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-800">{tier.name}:</strong>{' '}
                    {Array.isArray(tier.benefits) ? tier.benefits.join('، ') : tier.min_points}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
            <CheckCircle2 className="w-8 h-8 text-primary" />
            <h3 className="font-black text-lg text-slate-800">مراحل دریافت اعتبار</h3>
            <ol className="space-y-2 text-xs text-slate-600 list-decimal list-inside">
              {steps.map((st) => (
                <li key={st.id}>
                  <strong className="text-slate-800">{st.title}:</strong> {st.description}
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
};

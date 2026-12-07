import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { subscriptionPlans } from '../../data/economyData';
import { SubscriptionPlan, PaymentReceipt } from '../../types';
import { appStorage } from '../../utils/storage';
import { soundFx } from '../../utils/audio';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Check,
  CreditCard,
  Copy,
  Clock,
  AlertCircle,
  ShieldCheck,
  Upload,
  Coins,
  ArrowRight,
  Gift,
} from 'lucide-react';

export const SubscriptionView: React.FC = () => {
  const { user, config, t } = useApp();

  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan>(subscriptionPlans[2]); // default 6-month
  const [discountCode, setDiscountCode] = useState('');
  const [discountApplied, setDiscountApplied] = useState(false);
  const [discountPercent, setDiscountPercent] = useState(0);

  // Manual payment form fields
  const [trackingCode, setTrackingCode] = useState('');
  const [cardLastFour, setCardLastFour] = useState('');
  const [userNotes, setUserNotes] = useState('');
  const [receiptImage, setReceiptImage] = useState<string>('');
  const [receiptImageName, setReceiptImageName] = useState('');
  const [submittedReceipt, setSubmittedReceipt] = useState<PaymentReceipt | null>(null);

  const [copiedCard, setCopiedCard] = useState(false);

  const calculateFinalPrice = () => {
    if (!discountApplied) return selectedPlan.priceToman;
    return selectedPlan.priceToman * (1 - discountPercent / 100);
  };

  const handleApplyDiscount = () => {
    if (discountCode.trim().toUpperCase() === 'STUDENT20' || discountCode.trim().toUpperCase() === 'FARZ20') {
      setDiscountApplied(true);
      setDiscountPercent(20);
      soundFx.win();
    } else {
      soundFx.wrong();
      alert(t('کد تخفیف نامعتبر است. (کد تست: STUDENT20)', 'Invalid discount code. (Try test code: STUDENT20)'));
    }
  };

  const handleCopyCard = () => {
    navigator.clipboard.writeText(config.cardPaymentNumber);
    setCopiedCard(true);
    setTimeout(() => setCopiedCard(false), 2000);
  };



  const handleSubmitReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!receiptImage) {
      alert(t('لطفاً تصویر فیش پرداخت را بارگذاری کنید.', 'Please upload an image of your payment receipt.'));
      return;
    }

    const newReceipt: PaymentReceipt = {
      id: `rcpt_${Date.now()}`,
      userId: user.id,
      username: user.username,
      planId: selectedPlan.id,
      planName: selectedPlan.nameFa,
      amountToman: calculateFinalPrice(),
      trackingCode: '',
      cardLastFour: '',
      receiptImage,
      notes: userNotes.trim(),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    const currentReceipts = appStorage.getReceipts();
    appStorage.saveReceipts([newReceipt, ...currentReceipts]);

    setSubmittedReceipt(newReceipt);
    setReceiptImage('');
    setReceiptImageName('');
    soundFx.win();
    confetti({ particleCount: 50, spread: 50 });
  };

  return (
    <div className="max-w-5xl mx-auto py-6 px-4 space-y-8">
      {/* Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-amber-950 border border-slate-800 text-white shadow-xl space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400">
          <Sparkles className="w-4 h-4" />
          <span>{t('طرح‌های اشتراک ویژه دانش‌آموزی (VIP Pass)', 'Student VIP Subscription')}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black">
          {t('دسترسی نامحدود به تمامی مراحل، جوایز و رقابت‌ها', 'Unlimited Stages, Quizzes & Cosmic Identity')}
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
          {t(
            'با تهیه اشتراک ویژه، تمام مراحل آموزشی ۸ گانه باز شده و فریم‌های اختصاصی پروفایل به همراه سکه‌های جایزه به حسابتان واریز می‌گردد. (خرید اشتراک هیچ مزیت رقابتی ناعادلانه‌ای در بازی‌ها ایجاد نمی‌کند).',
            'Unlock all 8 educational stages, exclusive animated frames, and bonus coins. No pay-to-win mechanics.'
          )}
        </p>
      </div>

      {/* 4 Subscription Plans Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {subscriptionPlans.map((plan) => {
          const isSelected = selectedPlan.id === plan.id;
          return (
            <div
              key={plan.id}
              onClick={() => setSelectedPlan(plan)}
              className={`p-5 rounded-3xl border-2 transition-all cursor-pointer flex flex-col justify-between space-y-4 relative ${
                isSelected
                  ? 'border-amber-400 bg-amber-500/10 shadow-lg ring-2 ring-amber-400/20'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {plan.isPopular && (
                <div className="absolute -top-3 start-1/2 -translate-x-1/2 px-3 py-0.5 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 text-[10px] font-black rounded-full uppercase shadow-sm">
                  {t('محبوب‌ترین طرح', 'Most Popular')}
                </div>
              )}

              <div className="space-y-3">
                <span className="text-xs font-bold text-indigo-500 block">
                  {plan.durationMonths} {t('ماهه', 'Months')}
                  {plan.bonusMonths > 0 && (
                    <span className="text-amber-500"> + {plan.bonusMonths} {t('ماه هدیه', 'Bonus Mo')}</span>
                  )}
                </span>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t(plan.nameFa, plan.nameEn)}</h3>

                <div className="pt-2">
                  <span className="text-xl font-black text-slate-900 dark:text-white tabular-nums">
                    {plan.priceToman.toLocaleString(t('fa-IR', 'en-US'))}
                  </span>
                  <span className="text-xs text-slate-400 ltr:ml-1 rtl:mr-1">{t('تومان', 'Toman')}</span>
                </div>

                {/* Coin Reward Pill */}
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-500 text-xs font-bold">
                  <Coins className="w-3.5 h-3.5" />
                  <span>+{plan.coinReward} {t('سکه هدیه', 'Bonus Coins')}</span>
                </div>

                {/* Perks Checklist */}
                <div className="space-y-1.5 pt-2 text-xs text-slate-600 dark:text-slate-400">
                  {plan.perksFa.map((perk, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span className="leading-snug">{perk}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                className={`w-full py-2 rounded-xl text-xs font-bold transition-colors ${
                  isSelected
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {isSelected ? t('طرح انتخابی ✓', 'Selected Plan ✓') : t('انتخاب این طرح', 'Select Plan')}
              </button>
            </div>
          );
        })}
      </div>

      {/* Manual Payment Instructions & Receipt Submission Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
        {/* Left: Payment Instructions Card */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-5 shadow-sm">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-indigo-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t('اطلاعات کارت جهت واریز وجه', 'Card Transfer Instructions')}
            </h3>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            {t(
              'جهت فعال‌سازی اشتراک، مبلغ را به شماره کارت بالا واریز کنید و تصویر فیش را در فرم زیر بارگذاری کنید.',
              'Transfer the plan amount to the bank card and upload an image of your receipt below.'
            )}
          </p>

          <div className="space-y-3">
            {/* Card Number */}
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-slate-400 block">{t('شماره کارت بانکی', 'Bank Card Number')}</span>
                <span className="text-sm font-mono font-bold text-slate-900 dark:text-white tracking-widest">
                  {config.cardPaymentNumber}
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">{config.cardOwnerName}</span>
              </div>
              <button
                onClick={handleCopyCard}
                className="p-2 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-indigo-500 hover:text-white transition-colors"
                title={t('کپی شماره کارت', 'Copy Card')}
              >
                {copiedCard ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            {/* SLA Time Note */}
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-start gap-2.5 text-xs text-amber-600 dark:text-amber-400 leading-relaxed">
              <Clock className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {t(
                  'تأیید رسیدهای واریزی توسط واحد مالی معمولاً ظرف کمتر از ۲۴ ساعت کاری انجام شده و پیامک/نوتیفیکیشن فعال‌سازی برای شما ارسال می‌گردد.',
                  'Receipt reviews are handled by admin within 24 hours. You will receive immediate in-app activation.'
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Submit Receipt Form */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Upload className="w-5 h-5 text-indigo-500" />
              <span>{t('بارگذاری تصویر فیش پرداختی', 'Upload Payment Receipt')}</span>
            </h3>
            <span className="text-xs text-indigo-500 font-bold">{selectedPlan.nameFa}</span>
          </div>

          {submittedReceipt ? (
            <div className="p-6 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto text-xl">
                ✓
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                {t('فیش شما با موفقیت ثبت شد!', 'Receipt Submitted Successfully!')}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t(
                  `کد رهگیری فیش شما (${submittedReceipt.trackingCode}) در وضعیت «در حال بررسی مدیریت» قرار گرفت. حداکثر تا ۲۴ ساعت آینده اشتراک فعال می‌شود.`,
                  `Your receipt (${submittedReceipt.trackingCode}) is in pending admin verification status.`
                )}
              </p>
              <button
                onClick={() => setSubmittedReceipt(null)}
                className="text-xs text-indigo-500 hover:underline font-bold"
              >
                {t('ثبت فیش دیگر', 'Submit another receipt')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitReceipt} className="space-y-4 text-xs">
              {/* Discount Code Input */}
              <div>
                <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                  {t('کد تخفیف (در صورت وجود):', 'Discount Code:')}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="STUDENT20"
                    value={discountCode}
                    onChange={(e) => setDiscountCode(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white uppercase font-mono"
                  />
                  <button
                    type="button"
                    onClick={handleApplyDiscount}
                    className="px-4 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-indigo-600 hover:text-white text-slate-800 dark:text-slate-200 rounded-xl font-bold transition-colors"
                  >
                    {t('اعمال کد', 'Apply')}
                  </button>
                </div>
                {discountApplied && (
                  <span className="text-[11px] text-emerald-500 font-bold mt-1 block">
                    ✓ {t(`تخفیف ${discountPercent}٪ با موفقیت اعمال گردید!`, `${discountPercent}% discount applied!`)}
                  </span>
                )}
              </div>

              {/* Amount to Pay */}
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500">{t('مبلغ قابل واریز:', 'Payable Amount:')}</span>
                <span className="text-base font-black text-slate-900 dark:text-white tabular-nums">
                  {calculateFinalPrice().toLocaleString(t('fa-IR', 'en-US'))} {t('تومان', 'Toman')}
                </span>
              </div>

              {/* Receipt image upload */}
              <div className="space-y-2">
                <label className="text-slate-700 dark:text-slate-300 font-semibold block">
                  {t('تصویر فیش پرداختی *', 'Payment receipt image *')}
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  required={!receiptImage}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
                      alert(t('فقط فایل JPG، PNG یا WebP مجاز است.', 'Only JPG, PNG, or WebP images are allowed.'));
                      event.target.value = '';
                      return;
                    }
                    if (file.size > 2.5 * 1024 * 1024) {
                      alert(t('حجم تصویر باید کمتر از ۲٫۵ مگابایت باشد.', 'Image must be smaller than 2.5 MB.'));
                      event.target.value = '';
                      return;
                    }
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === 'string') {
                        setReceiptImage(reader.result);
                        setReceiptImageName(file.name);
                      }
                    };
                    reader.onerror = () => alert(t('خواندن تصویر ناموفق بود.', 'Could not read the image.'));
                    reader.readAsDataURL(file);
                  }}
                  className="block w-full text-xs file:me-3 file:px-3 file:py-2 file:rounded-lg file:border-0 file:bg-indigo-600 file:text-white"
                />
                {receiptImage && (
                  <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-2">
                    <img src={receiptImage} alt="Payment receipt preview" className="max-h-48 max-w-full mx-auto rounded-lg object-contain" />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-500 truncate">{receiptImageName}</span>
                      <button type="button" onClick={() => { setReceiptImage(''); setReceiptImageName(''); }} className="text-xs text-rose-500 font-bold">{t('حذف تصویر', 'Remove image')}</button>
                    </div>
                  </div>
                )}
              </div>

              {/* Optional notes */}
              <div>
                <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                  {t('توضیحات (اختیاری):', 'Notes (Optional):')}
                </label>
                <input type="text" value={userNotes} onChange={(e) => setUserNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white" />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-amber-600 hover:from-indigo-500 hover:to-amber-500 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 transition-all"
              >
                {t('ثبت نهایی فیش و ارسال به مدیریت', 'Submit Receipt for Verification')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

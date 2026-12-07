import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { soundFx } from '../../utils/audio';
import { ShieldCheck, Phone, KeyRound, Check, X, ArrowLeft } from 'lucide-react';

export const AuthModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { authenticateUser, t } = useApp();

  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phoneNumber }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setDevOtpHint(typeof data.devCode === 'string' ? data.devCode : null);
        setStep('otp');
        soundFx.win();
      } else {
        setErrorMessage(data.error || 'خطا در ارسال کد');
        soundFx.wrong();
      }
    } catch {
      setErrorMessage('ارتباط با سرور برقرار نشد. لطفاً اتصال و سرور را بررسی کنید.');
      soundFx.wrong();
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phoneNumber, code: otpCode }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.user) {
        authenticateUser({
          id: data.user.id,
          phone: data.user.phone,
          role: data.user.role,
          username: data.user.username,
          displayName: data.user.displayName,
          avatar: data.user.avatar,
        });
        soundFx.win();
        onClose();
      } else {
        setErrorMessage(data.error || 'کد وارد شده اشتباه است');
        soundFx.wrong();
      }
    } catch {
      setErrorMessage('ارتباط با سرور برقرار نشد. ورود آفلاین امکان‌پذیر نیست.');
      soundFx.wrong();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-sm w-full p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-500" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {t('ورود یا ثبت‌نام با موبایل', 'Sign In with Mobile')}
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-sm">
            ✕
          </button>
        </div>

        {errorMessage && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 rounded-xl text-xs font-semibold">
            {errorMessage}
          </div>
        )}

        {step === 'phone' ? (
          <form onSubmit={handleSendOtp} className="space-y-4 text-xs">
            <div>
              <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                {t('شماره موبایل (ایران):', 'Mobile Number (Iran):')}
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute start-3 top-2.5" />
                <input
                  type="tel"
                  required
                  placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full ps-9 pe-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono text-center tracking-widest text-sm"
                />
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">
                {t('کد تأیید فقط از طریق سرویس پیامک پیکربندی‌شده ارسال می‌شود.', 'Verification requires a configured SMS provider.')}
              </span>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl font-bold shadow-md transition-all text-xs"
            >
              {isLoading ? t('در حال ارسال...', 'Sending...') : t('دریافت کد تأیید پیامکی', 'Send SMS Code')}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4 text-xs">
            <div>
              <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                {t('کد ۵ رقمی ارسالی به شماره:', 'Enter 5-digit verification code:')}
              </label>
              <span className="text-slate-500 font-mono block mb-2">{phoneNumber}</span>

              {/* Dev Hint Helper */}
              {devOtpHint && (
                <div className="p-2 mb-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 rounded-xl text-center flex items-center justify-between">
                  <span>کد تستی ارسالی: <strong className="font-mono text-sm">{devOtpHint}</strong></span>
                  <button
                    type="button"
                    onClick={() => setOtpCode(devOtpHint)}
                    className="px-2 py-0.5 bg-indigo-600 text-white rounded-lg text-[10px] font-bold"
                  >
                    درج خودکار
                  </button>
                </div>
              )}

              <input
                type="text"
                required
                maxLength={5}
                placeholder="۱۲۳۴۵"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono text-center text-lg tracking-widest"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep('phone')}
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold"
              >
                ← {t('تغییر شماره', 'Back')}
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl font-bold shadow-md transition-all"
              >
                {isLoading ? t('در حال بررسی...', 'Verifying...') : t('تأیید و ورود', 'Verify & Login')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

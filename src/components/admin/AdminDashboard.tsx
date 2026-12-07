import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { DailyChallenge, PaymentReceipt, SupportTicket, SafetyReport, EducationalStage } from '../../types';
import { appStorage } from '../../utils/storage';
import { initialGeneralKnowledgeStages } from '../../data/generalKnowledgeData';
import { initialEntertainmentStages } from '../../data/entertainmentData';
import { soundFx } from '../../utils/audio';
import confetti from 'canvas-confetti';
import {
  ShieldCheck,
  CalendarCheck,
  BookOpen,
  CreditCard,
  Headphones,
  ShieldAlert,
  Sliders,
  Sparkles,
  Check,
  X,
  Edit2,
  Trash2,
  Plus,
  RefreshCw,
  Eye,
  Send,
  AlertTriangle,
  Coins,
  Heart,
  Save,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { user, config, updatePlatformConfig, t } = useApp();

  const [activeSection, setActiveSection] = useState<
    'planner' | 'stages' | 'payments' | 'support' | 'moderation' | 'economy' | 'branding'
  >('planner');

  // 1. Weekly Challenge Planner State
  const [weeklyChallenges, setWeeklyChallenges] = useState<DailyChallenge[]>(() => appStorage.getChallenges());
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [editingChallenge, setEditingChallenge] = useState<DailyChallenge | null>(null);

  // 2. Stages & Questions State
  const [gkStages, setGkStages] = useState<EducationalStage[]>(() => appStorage.getCustomStages().generalKnowledge);
  const [entStages, setEntStages] = useState<EducationalStage[]>(() => appStorage.getCustomStages().entertainment);
  const [selectedStageForView, setSelectedStageForView] = useState<EducationalStage | null>(null);

  // 3. Payments State
  const [receipts, setReceipts] = useState<PaymentReceipt[]>(() => appStorage.getReceipts());

  // 4. Support State
  const [tickets, setTickets] = useState<SupportTicket[]>(() => appStorage.getTickets());
  const [selectedTicketId, setSelectedTicketId] = useState<string>(tickets[0]?.id || '');
  const [adminReplyText, setAdminReplyText] = useState('');

  // 5. Moderation Reports
  const [reports, setReports] = useState<SafetyReport[]>(() => appStorage.getReports());

  // 6. Platform Config Form
  const [configForm, setConfigForm] = useState(config);

  // Planner actions
  const handleApproveChallenge = (id: string) => {
    const updated = weeklyChallenges.map((c) => (c.id === id ? { ...c, status: 'approved' as const } : c));
    setWeeklyChallenges(updated);
    appStorage.saveChallenges(updated);
    soundFx.correct();
  };

  const handleRejectChallenge = (id: string) => {
    const updated = weeklyChallenges.map((c) => (c.id === id ? { ...c, status: 'rejected' as const } : c));
    setWeeklyChallenges(updated);
    appStorage.saveChallenges(updated);
    soundFx.wrong();
  };

  const handleApproveAllWeek = () => {
    const updated = weeklyChallenges.map((c) => ({ ...c, status: 'approved' as const }));
    setWeeklyChallenges(updated);
    appStorage.saveChallenges(updated);
    soundFx.win();
    confetti({ particleCount: 70, spread: 60 });
  };

  const handleGenerateWeeklyAi = async () => {
    setIsGeneratingAi(true);
    soundFx.tap();
    try {
      const res = await fetch('/api/admin/generate-weekly-challenges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (data.challenges && Array.isArray(data.challenges)) {
        const newChallenges: DailyChallenge[] = data.challenges.map((c: any, index: number) => ({
          ...c,
          id: `ai_${Date.now()}_${index}`,
          date: new Date(Date.now() + 86400000 * (index + 1)).toISOString().split('T')[0],
          status: 'pending_review',
          source: 'ai_generated',
        }));
        const updated = [...newChallenges, ...weeklyChallenges];
        setWeeklyChallenges(updated);
        appStorage.saveChallenges(updated);
        soundFx.win();
        confetti({ particleCount: 80, spread: 60 });
      } else {
        alert(data.error || 'خطا در تولید چالش‌ها');
      }
    } catch {
      alert('ارتباط با سرور برقرار نشد');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  // Payments verification
  const handleApproveReceipt = (rcptId: string) => {
    const updated = receipts.map((r) => {
      if (r.id === rcptId) {
        return {
          ...r,
          status: 'approved' as const,
          reviewedAt: new Date().toISOString(),
          reviewedBy: user.displayName,
        };
      }
      return r;
    });
    setReceipts(updated);
    appStorage.saveReceipts(updated);
    soundFx.win();
    confetti({ particleCount: 60, spread: 60 });
  };

  const handleRejectReceipt = (rcptId: string) => {
    const reason = prompt('لطفاً دلیل رد فیش را وارد کنید (جهت نمایش به کاربر):', 'اطلاعات واریزی با صورت‌حساب بانکی همخوانی ندارد');
    if (!reason) return;

    const updated = receipts.map((r) => {
      if (r.id === rcptId) {
        return {
          ...r,
          status: 'rejected' as const,
          rejectionReason: reason,
          reviewedAt: new Date().toISOString(),
          reviewedBy: user.displayName,
        };
      }
      return r;
    });
    setReceipts(updated);
    appStorage.saveReceipts(updated);
    soundFx.wrong();
  };

  // Support Reply
  const handleSendAdminReply = () => {
    if (!adminReplyText.trim() || !selectedTicketId) return;

    const replyMsg = {
      id: `msg_${Date.now()}`,
      senderId: user.id,
      senderName: 'مدیریت ارشد فرز دئو',
      isAdmin: true,
      text: adminReplyText.trim(),
      timestamp: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
    };

    const updated = tickets.map((tk) => {
      if (tk.id === selectedTicketId) {
        return {
          ...tk,
          status: 'answered' as const,
          messages: [...tk.messages, replyMsg],
          updatedAt: new Date().toISOString(),
        };
      }
      return tk;
    });

    setTickets(updated);
    appStorage.saveTickets(updated);
    setAdminReplyText('');
    soundFx.correct();
  };

  // Add 8th Entertainment stage
  const handleAddEntertainmentStage8 = () => {
    if (entStages.some((s) => s.id === 8)) {
      alert('مرحله ۸ سرگرمی قبلاً ایجاد شده است!');
      return;
    }

    const newStage8: EducationalStage = {
      id: 8,
      seasonId: 1,
      category: 'entertainment',
      titleFa: 'مرحله ۸: فینال معمایی سرگرمی نهایی',
      titleEn: 'Stage 8: Supreme Entertainment Finale',
      descriptionFa: 'مرحله فوق سخت افزوده شده توسط مدیر شامل چالش‌های ویژه هوش و هنر',
      descriptionEn: 'Hardest final entertainment stage added by administrator',
      questionsCount: 15,
      isHard: true,
      xpReward: 60,
      bonusHardXp: 10,
      isSubscribersOnly: true,
      questions: [
        {
          id: 'ent_8_1',
          question: 'کدام کارگردان ایرانی موفق به دریافت ۲ جایزه اسکار بهترین فیلم خارجی‌زبان شد؟',
          correctAnswer: 'اصغر فرهادی',
          options: ['عباس کیارستمی', 'اصغر فرهادی', 'داریوش مهرجویی', 'مجید مجیدی'],
        },
        {
          id: 'ent_8_2',
          question: 'طولانی‌ترین انیمیشن سریالی تاریخ تلویزیون جهان چیست؟',
          correctAnswer: 'سیمپسون‌ها (The Simpsons)',
          options: ['سیمپسون‌ها (The Simpsons)', 'فمیلی گای', 'ساوت پارک', 'اسپونج باب'],
        },
      ],
    };

    const updated = [...entStages, newStage8];
    setEntStages(updated);
    appStorage.saveCustomStages(gkStages, updated);
    soundFx.win();
    confetti({ particleCount: 70, spread: 60 });
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    updatePlatformConfig(configForm);
    soundFx.win();
    alert('تنظیمات پلتفرم با موفقیت ذخیره شد!');
  };

  const selectedTicket = tickets.find((t) => t.id === selectedTicketId);

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-8">
      {/* Admin Header */}
      <div className="p-6 sm:p-8 bg-gradient-to-r from-amber-950 via-slate-900 to-slate-950 border border-amber-500/30 rounded-3xl text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400">
            <ShieldCheck className="w-4 h-4" />
            <span>{t('مرکز فرماندهی و مدیریت ارشد فرز دئو', 'Master Administration Console')}</span>
          </div>
          <h1 className="text-2xl font-black">{t('پنل مدیریت و پایش محتوا', 'Platform Administration')}</h1>
          <p className="text-xs text-slate-300">
            {t('اختیار کامل بر تایید چالش‌های هفتگی، سوالات فصول، بررسی فیش‌های بانکی و نظارت امنیتی', 'Weekly planner approvals, payment receipts, AI generation and safety moderation')}
          </p>
        </div>

        {/* Quick Stats Strip */}
        <div className="flex gap-4 text-xs font-bold text-center">
          <div className="p-3 bg-slate-900/90 border border-slate-700 rounded-2xl">
            <span className="text-slate-400 block text-[10px]">{t('فیش‌های در انتظار', 'Pending Receipts')}</span>
            <span className="text-base text-amber-400 tabular-nums font-mono">
              {receipts.filter((r) => r.status === 'pending').length}
            </span>
          </div>
          <div className="p-3 bg-slate-900/90 border border-slate-700 rounded-2xl">
            <span className="text-slate-400 block text-[10px]">{t('چالش‌های در انتظار', 'Pending Quests')}</span>
            <span className="text-base text-cyan-400 tabular-nums font-mono">
              {weeklyChallenges.filter((c) => c.status === 'pending_review').length}
            </span>
          </div>
        </div>
      </div>

      {/* Admin Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: 'planner', labelFa: 'برنامه‌ریز چالش هفتگی (Planner)', labelEn: 'Weekly Planner', icon: CalendarCheck },
          { id: 'stages', labelFa: 'مراحل و سوالات فصول', labelEn: 'Stages & Questions', icon: BookOpen },
          { id: 'payments', labelFa: 'فیش‌های واریزی اشتراک', labelEn: 'Payment Receipts', icon: CreditCard },
          { id: 'support', labelFa: 'پاسخ به تیکت‌ها', labelEn: 'Support Tickets', icon: Headphones },
          { id: 'moderation', labelFa: 'گزارش‌های تخلف و امنیت', labelEn: 'Safety Moderation', icon: ShieldAlert },
          { id: 'economy', labelFa: 'تنظیمات اقتصاد و پاداش', labelEn: 'Economy Config', icon: Coins },
          { id: 'branding', labelFa: 'تنظیمات برند و شماره کارت', labelEn: 'Branding & Bank', icon: Sliders },
        ].map((sec) => {
          const Icon = sec.icon;
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              onClick={() => setActiveSection(sec.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                isActive
                  ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t(sec.labelFa, sec.labelEn)}</span>
            </button>
          );
        })}
      </div>

      {/* SECTION 1: WEEKLY CHALLENGE PLANNER (Strictly required by Section 13) */}
      {activeSection === 'planner' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CalendarCheck className="w-5 h-5 text-indigo-500" />
                <span>{t('برنامه‌ریز چالش هفتگی (Weekly Challenge Planner)', 'Weekly Challenge Planner')}</span>
              </h2>
              <p className="text-xs text-slate-500">
                {t(
                  'نمایش برنامه ۷ روز آینده؛ چالش‌های هوش مصنوعی تا زمان تأیید مدیر منتشر نخواهند شد.',
                  '7-Day upcoming schedule. AI challenges remain unpublished until approved by admin.'
                )}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleGenerateWeeklyAi}
                disabled={isGeneratingAi}
                className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md transition-all"
              >
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>{isGeneratingAi ? t('در حال تولید با Gemini...', 'Generating...') : t('تولید ۷ چالش با هوش مصنوعی', 'Generate 7 with Gemini')}</span>
              </button>

              <button
                onClick={handleApproveAllWeek}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
              >
                {t('تأیید کل برنامه هفته ✓', 'Approve Full Week ✓')}
              </button>
            </div>
          </div>

          {/* 7 Challenges Cards List */}
          <div className="grid grid-cols-1 gap-4">
            {weeklyChallenges.slice(0, 7).map((c, idx) => (
              <div
                key={c.id}
                className={`p-5 bg-white dark:bg-slate-900 border rounded-3xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all ${
                  c.status === 'approved'
                    ? 'border-emerald-500/40 bg-emerald-500/5'
                    : c.status === 'rejected'
                    ? 'border-rose-500/40 bg-rose-500/5 opacity-60'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-500 font-mono">
                      {t(`روز ${idx + 1}`, `Day ${idx + 1}`)} · {c.date}
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {c.format}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        c.status === 'approved'
                          ? 'bg-emerald-500/10 text-emerald-500'
                          : c.status === 'rejected'
                          ? 'bg-rose-500/10 text-rose-500'
                          : 'bg-amber-500/10 text-amber-500'
                      }`}
                    >
                      {c.status === 'approved' ? t('تأییدشده و آماده انتشار', 'Approved') : c.status === 'rejected' ? t('رد شده', 'Rejected') : t('در انتظار بررسی مدیر', 'Pending Review')}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t(c.titleFa, c.titleEn)}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    <strong className="text-slate-900 dark:text-slate-200">{t('سوال:', 'Question:')}</strong> {c.task.question}
                  </p>
                  <div className="text-xs text-slate-500 flex items-center gap-3">
                    <span>
                      {t('پاسخ صحیح:', 'Correct:')} <strong className="text-emerald-500 font-bold">{c.task.correctAnswer}</strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {t('پاداش پایه:', 'Reward:')} <strong className="text-indigo-500">{c.baseXp} XP</strong>
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleApproveChallenge(c.id)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{t('تأیید', 'Approve')}</span>
                  </button>
                  <button
                    onClick={() => handleRejectChallenge(c.id)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>{t('رد چالش', 'Reject')}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 2: STAGES & QUESTIONS */}
      {activeSection === 'stages' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {t('مدیریت محتوای آموزشی و آزمون‌های فصلی', 'Educational Content & Trivia')}
              </h3>
              <p className="text-xs text-slate-500">
                {t('اطلاعات عمومی (۸ مرحله کامل) و سرگرمی (۷ مرحله موجود + امکان فعال‌سازی مرحله ۸)', 'General Knowledge & Entertainment stages')}
              </p>
            </div>

            <button
              onClick={handleAddEntertainmentStage8}
              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{t('افزودن مرحله ۸ سرگرمی (اختیار طراح)', 'Add Stage 8 to Entertainment')}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-3">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">{t('مراحل اطلاعات عمومی (۸ مرحله)', 'General Knowledge Stages')}</h4>
              <div className="space-y-2">
                {gkStages.map((s) => (
                  <div key={s.id} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/60 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-200 block">{s.titleFa}</span>
                      <span className="text-[11px] text-slate-400">{s.questionsCount} سوال · {s.isHard ? 'سخت (+۱۰ XP)' : 'عادی'}</span>
                    </div>
                    <span className="text-emerald-500 font-bold">تأییدشده منبع ✓</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-3">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">{t('مراحل سرگرمی (۷ مرحله)', 'Entertainment Stages')}</h4>
              <div className="space-y-2">
                {entStages.map((s) => (
                  <div key={s.id} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/60 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-200 block">{s.titleFa}</span>
                      <span className="text-[11px] text-slate-400">{s.questionsCount} سوال</span>
                    </div>
                    <span className="text-indigo-500 font-bold">فعال ✓</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: SUBSCRIPTION PAYMENT RECEIPTS */}
      {activeSection === 'payments' && (
        <div className="space-y-6">
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t('بررسی و تایید فیش‌های واریزی اشتراک VIP', 'Subscription Payment Receipts')}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {t('مشاهده تصویر فیش و بررسی درخواست اشتراک', 'Review uploaded receipt images and subscription requests')}
            </p>
          </div>

          <div className="space-y-3">
            {receipts.map((rcpt) => (
              <div
                key={rcpt.id}
                className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white font-mono">
                      #{rcpt.trackingCode}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-500 font-bold">
                      {rcpt.planName}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        rcpt.status === 'approved'
                          ? 'bg-emerald-500/10 text-emerald-500'
                          : rcpt.status === 'rejected'
                          ? 'bg-rose-500/10 text-rose-500'
                          : 'bg-amber-500/10 text-amber-500'
                      }`}
                    >
                      {rcpt.status === 'approved' ? 'تأییدشده ✓' : rcpt.status === 'rejected' ? 'رد شده ✕' : 'در انتظار بررسی'}
                    </span>
                  </div>

                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-3">
                    <span>کاربر: <strong>@{rcpt.username}</strong></span>
                    <span aria-hidden="true">·</span>
                    <span>مبلغ: <strong className="text-amber-500 font-mono">{rcpt.amountToman.toLocaleString()} تومان</strong></span>
                    <span aria-hidden="true">·</span>
                    <span>{new Date(rcpt.createdAt).toLocaleString('fa-IR')}</span>
                  </div>
                  {rcpt.receiptImage && (
                    <a href={rcpt.receiptImage} target="_blank" rel="noreferrer" className="inline-flex mt-2 text-xs text-indigo-500 font-bold underline">
                      مشاهده تصویر فیش پرداختی
                    </a>
                  )}
                </div>

                {rcpt.status === 'pending' && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleApproveReceipt(rcpt.id)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
                    >
                      {t('تأیید و فعال‌سازی VIP', 'Approve & Activate VIP')}
                    </button>
                    <button
                      onClick={() => handleRejectReceipt(rcpt.id)}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
                    >
                      {t('رد فیش', 'Reject')}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 4: SUPPORT DESK */}
      {activeSection === 'support' && (
        <div className="space-y-4">
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t('میز پاسخگویی پشتیبانی مدیریت', 'Admin Support Desk')}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {t('پاسخ‌های شما بلافاصله در صفحه پشتیبانی دانش‌آموز منعکس خواهد شد.', 'Your replies are synchronized in-app to student tickets.')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              {tickets.map((tkt) => (
                <button
                  key={tkt.id}
                  onClick={() => setSelectedTicketId(tkt.id)}
                  className={`w-full p-3.5 rounded-2xl border text-right transition-all ${
                    selectedTicketId === tkt.id
                      ? 'border-amber-500 bg-amber-500/10'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                  }`}
                >
                  <span className="text-xs font-bold text-slate-900 dark:text-white block truncate">{tkt.subject}</span>
                  <span className="text-[11px] text-slate-400">@{tkt.username} · {tkt.status}</span>
                </button>
              ))}
            </div>

            {selectedTicket && (
              <div className="md:col-span-2 p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-4">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">{selectedTicket.subject}</h4>
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {selectedTicket.messages.map((m) => (
                    <div key={m.id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs space-y-1">
                      <span className="font-bold text-indigo-500 block">{m.senderName}:</span>
                      <p className="text-slate-700 dark:text-slate-300">{m.text}</p>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 pt-2">
                  <input
                    type="text"
                    placeholder={t('پاسخ مدیریت را بنویسید...', 'Type admin response...')}
                    value={adminReplyText}
                    onChange={(e) => setAdminReplyText(e.target.value)}
                    className="flex-1 px-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                  <button
                    onClick={handleSendAdminReply}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-bold transition-colors"
                  >
                    {t('ارسال پاسخ', 'Send Reply')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION 5: MODERATION REPORTS */}
      {activeSection === 'moderation' && (
        <div className="space-y-4">
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t('گزارش‌های تخلف و امنیت نوجوانان', 'Student Safety & Moderation Reports')}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {t('بررسی گزارش‌های رفتار نامناسب، مسدودسازی حساب یا ارسال اخطار', 'Review flagged behaviors and apply moderation actions')}
            </p>
          </div>

          <div className="space-y-3">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-rose-500">
                      {rep.reason === 'inappropriate_language' ? 'ادبیات نامناسب' : 'ایجاد مزاحمت'}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      گزارش‌دهنده: @{rep.reporterUsername} → کاربر متخلف: @{rep.reportedUsername}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{rep.details}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => alert(`اخطار انضباطی برای کاربر @${rep.reportedUsername} ارسال گردید.`)}
                    className="px-3.5 py-1.5 bg-amber-500/10 text-amber-500 border border-amber-500/30 rounded-xl text-xs font-bold"
                  >
                    {t('ارسال اخطار', 'Warn')}
                  </button>
                  <button
                    onClick={() => alert(`کاربر @${rep.reportedUsername} به مدت ۴۸ ساعت تعلیق گردید.`)}
                    className="px-3.5 py-1.5 bg-rose-600 text-white rounded-xl text-xs font-bold"
                  >
                    {t('تعلیق حساب ۴۸ ساعته', 'Suspend 48h')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 6 & 7: BRANDING & ECONOMY SETTINGS */}
      {(activeSection === 'branding' || activeSection === 'economy') && (
        <form onSubmit={handleSaveConfig} className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm space-y-5 text-xs max-w-xl">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sliders className="w-5 h-5 text-indigo-500" />
            <span>{t('تنظیمات سراسری و برندینگ پلتفرم', 'Global Platform Configuration')}</span>
          </h3>

          <div>
            <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
              {t('نام رسمی پلتفرم (فارسی):', 'Platform Name (FA):')}
            </label>
            <input
              type="text"
              value={configForm.platformNameFa}
              onChange={(e) => setConfigForm({ ...configForm, platformNameFa: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
            />
          </div>

          <div>
            <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
              {t('شماره کارت واریزی اشتراک:', 'Subscription Card Number:')}
            </label>
            <input
              type="text"
              value={configForm.cardPaymentNumber}
              onChange={(e) => setConfigForm({ ...configForm, cardPaymentNumber: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
            />
          </div>



          <div>
            <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
              {t('نام صاحب حساب و کارت:', 'Account Holder Name:')}
            </label>
            <input
              type="text"
              value={configForm.cardOwnerName}
              onChange={(e) => setConfigForm({ ...configForm, cardOwnerName: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
              {t('ایمیل رسمی مرکز مدیریت:', 'Admin Support Email:')}
            </label>
            <input
              type="email"
              value={configForm.adminEmail}
              onChange={(e) => setConfigForm({ ...configForm, adminEmail: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
            />
          </div>

          <button
            type="submit"
            className="flex items-center gap-1.5 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-md transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{t('ذخیره تغییرات پیکربندی', 'Save Configuration')}</span>
          </button>
        </form>
      )}
    </div>
  );
};

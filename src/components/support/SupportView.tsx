import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SupportTicket } from '../../types';
import { appStorage } from '../../utils/storage';
import { soundFx } from '../../utils/audio';
import {
  Headphones,
  Mail,
  Send,
  MessageSquare,
  CheckCircle2,
  Clock,
  HelpCircle,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';

export const SupportView: React.FC = () => {
  const { user, config, t } = useApp();

  const [tickets, setTickets] = useState<SupportTicket[]>(() => appStorage.getTickets());
  const [selectedTicketId, setSelectedTicketId] = useState<string>(tickets[0]?.id || '');
  const [newSubject, setNewSubject] = useState('');
  const [newCategory, setNewCategory] = useState<'payment' | 'bug' | 'game' | 'account' | 'suggestion'>('payment');
  const [newMessage, setNewMessage] = useState('');
  const [replyInput, setReplyInput] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);

  const selectedTicket = tickets.find((t) => t.id === selectedTicketId) || tickets[0];

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim() || !newMessage.trim()) return;

    const newTicket: SupportTicket = {
      id: `tkt_${Date.now()}`,
      userId: user.id,
      username: user.username,
      subject: newSubject.trim(),
      category: newCategory,
      status: 'open',
      messages: [
        {
          id: `msg_${Date.now()}`,
          senderId: user.id,
          senderName: user.displayName,
          isAdmin: false,
          text: newMessage.trim(),
          timestamp: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updated = [newTicket, ...tickets];
    setTickets(updated);
    appStorage.saveTickets(updated);
    setSelectedTicketId(newTicket.id);

    setNewSubject('');
    setNewMessage('');
    setShowNewModal(false);
    soundFx.win();
  };

  const handleSendReply = () => {
    if (!replyInput.trim() || !selectedTicket) return;

    const replyMsg = {
      id: `msg_${Date.now()}`,
      senderId: user.id,
      senderName: user.displayName,
      isAdmin: user.role === 'owner',
      text: replyInput.trim(),
      timestamp: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
    };

    const updated = tickets.map((tk) => {
      if (tk.id === selectedTicket.id) {
        return {
          ...tk,
          status: user.role === 'owner' ? ('answered' as const) : ('open' as const),
          messages: [...tk.messages, replyMsg],
          updatedAt: new Date().toISOString(),
        };
      }
      return tk;
    });

    setTickets(updated);
    appStorage.saveTickets(updated);
    setReplyInput('');
    soundFx.tap();
  };

  return (
    <div className="max-w-5xl mx-auto py-6 px-4 space-y-8">
      {/* Top Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 border border-slate-800 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-400">
            <Headphones className="w-4 h-4" />
            <span>{t('واحد ارتباط با دانش‌آموزان و پشتیبانی', 'Student Support Desk')}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">
            {t('پیام به پشتیبانی و پیگیری تیکت‌ها', 'Support & In-App Help')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
            {t(
              'هرگونه سوال پیرامون تایید فیش، خطاهای بازی یا پیشنهادات خود را مطرح کنید. پاسخ‌ها مستقیماً در همین صفحه برای شما نمایش داده خواهد شد.',
              'Submit tickets regarding subscriptions, bugs, or suggestions. Real-time in-app conversation tracking.'
            )}
          </p>
        </div>

        {/* Central Admin Email Box */}
        <div className="p-4 bg-slate-900/90 border border-slate-700 rounded-2xl shrink-0 space-y-1.5 w-full sm:w-auto">
          <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-indigo-400" />
            <span>{t('ایمیل رسمی مرکز پشتیبانی:', 'Official Admin Email:')}</span>
          </span>
          <span className="text-xs font-mono font-bold text-amber-400 block tracking-wide select-all">
            {config.adminEmail}
          </span>
        </div>
      </div>

      {/* Tickets Interface Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Col: Tickets List */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 space-y-4 shadow-sm flex flex-col justify-between h-[500px]">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {t('تیکت‌های شما', 'Your Tickets')}
              </h3>
              <button
                onClick={() => setShowNewModal(true)}
                className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-colors"
              >
                + {t('تیکت جدید', 'New Ticket')}
              </button>
            </div>

            <div className="overflow-y-auto max-h-[400px] space-y-2">
              {tickets.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  {t('هنوز تیکتی ثبت نکرده‌اید.', 'No tickets submitted yet.')}
                </div>
              ) : (
                tickets.map((tkt) => {
                  const isSelected = selectedTicketId === tkt.id;
                  return (
                    <button
                      key={tkt.id}
                      onClick={() => setSelectedTicketId(tkt.id)}
                      className={`w-full p-3 rounded-2xl border text-right transition-all ${
                        isSelected
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold truncate max-w-[150px]">{tkt.subject}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                            tkt.status === 'answered'
                              ? 'bg-emerald-500/10 text-emerald-500'
                              : 'bg-amber-500/10 text-amber-500'
                          }`}
                        >
                          {tkt.status === 'answered' ? t('پاسخ داده شد', 'Answered') : t('در انتظار', 'Pending')}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 block truncate">
                        {tkt.messages[tkt.messages.length - 1]?.text}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right 2 Cols: Active Ticket Conversation */}
        <div className="md:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between h-[500px]">
          {selectedTicket ? (
            <>
              {/* Header */}
              <div className="pb-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{selectedTicket.subject}</h3>
                  <span className="text-[11px] text-slate-400 font-mono">
                    #{selectedTicket.id} · {selectedTicket.category}
                  </span>
                </div>
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-xl ${
                    selectedTicket.status === 'answered'
                      ? 'bg-emerald-500/10 text-emerald-500'
                      : 'bg-amber-500/10 text-amber-500'
                  }`}
                >
                  {selectedTicket.status === 'answered' ? t('پاسخ داده شد ✓', 'Answered ✓') : t('در دست بررسی', 'Under Review')}
                </span>
              </div>

              {/* Messages Flow */}
              <div className="flex-1 overflow-y-auto py-4 space-y-3">
                {selectedTicket.messages.map((m) => (
                  <div key={m.id} className={`flex flex-col ${m.isAdmin ? 'items-start' : 'items-end'}`}>
                    <span className="text-[10px] text-slate-400 mb-0.5 px-1 font-semibold">
                      {m.isAdmin ? t('👨‍💼 پشتیبانی رسمی فرز دئو', 'Frz Deo Support') : m.senderName}
                    </span>
                    <div
                      className={`max-w-md p-3 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                        m.isAdmin
                          ? 'bg-amber-500/10 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 border border-amber-500/30'
                          : 'bg-indigo-600 text-white rounded-ee-xs'
                      }`}
                    >
                      {m.text}
                    </div>
                    <span className="text-[9px] text-slate-400 mt-0.5 px-1 font-mono">{m.timestamp}</span>
                  </div>
                ))}
              </div>

              {/* Reply Box */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex gap-2">
                <input
                  type="text"
                  placeholder={t('پاسخ خود را بنویسید...', 'Type your reply...')}
                  value={replyInput}
                  onChange={(e) => setReplyInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendReply()}
                  className="flex-1 px-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                />
                <button
                  onClick={handleSendReply}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <span>{t('ارسال', 'Send')}</span>
                  <Send className="w-3.5 h-3.5 rtl:rotate-180" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-xs text-slate-400">
              <MessageSquare className="w-8 h-8 mb-2 opacity-50" />
              <span>{t('یک تیکت را برای مشاهده مکالمه انتخاب کنید', 'Select a ticket to view thread')}</span>
            </div>
          )}
        </div>
      </div>

      {/* New Ticket Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {t('ثبت تیکت پشتیبانی جدید', 'Open New Support Ticket')}
              </h3>
              <button
                onClick={() => setShowNewModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                  {t('موضوع تیکت:', 'Subject:')}
                </label>
                <input
                  type="text"
                  required
                  placeholder="مثال: سوال درباره فعال‌سازی فیش واریزی"
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                  {t('دسته‌بندی:', 'Category:')}
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="payment">{t('اشتراک و پرداخت بانکی', 'Subscription & Payment')}</option>
                  <option value="game">{t('مسابقات و قوانین بازی', 'Games & Rules')}</option>
                  <option value="bug">{t('گزارش اشکال فنی', 'Bug Report')}</option>
                  <option value="account">{t('پروفایل و حساب کاربری', 'Account')}</option>
                  <option value="suggestion">{t('پیشنهاد و انتقاد', 'Feedback')}</option>
                </select>
              </div>

              <div>
                <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                  {t('متن پیام:', 'Message:')}
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder={t('پیام خود را به طور کامل شرح دهید...', 'Describe your question or issue in detail...')}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl font-bold"
                >
                  {t('انصراف', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-sm"
                >
                  {t('ارسال تیکت', 'Submit Ticket')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

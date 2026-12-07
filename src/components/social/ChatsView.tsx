import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { appStorage } from '../../utils/storage';
import { soundFx } from '../../utils/audio';
import {
  MessageSquare,
  Users,
  Search,
  UserPlus,
  ShieldAlert,
  Send,
  Lock,
  Flag,
  UserX,
  Check,
  MoreVertical,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
}

interface ChatThread {
  id: string;
  name: string;
  type: 'private' | 'group';
  isPrivateGroup?: boolean;
  avatar: string;
  lastMessage: string;
  unreadCount: number;
  messages: ChatMessage[];
}

export const ChatsView: React.FC = () => {
  const { user, t } = useApp();

  const [activeTab, setActiveTab] = useState<'chats' | 'friends' | 'groups'>('chats');
  const [threads, setThreads] = useState<ChatThread[]>([
    {
      id: 'th_1',
      name: 'سهراب (کلاس نهم الف)',
      type: 'private',
      avatar: '🧑‍💻',
      lastMessage: 'سلام! بعدازظهر میای شطرنج بازی کنیم؟',
      unreadCount: 1,
      messages: [
        {
          id: 'm1',
          senderId: 'usr_sohrab',
          senderName: 'سهراب',
          text: 'سلام علیرضا، آزمون اطلاعات عمومی مرحله ۴ واقعاً سخت بود!',
          timestamp: '۱۰:۳۰',
        },
        {
          id: 'm2',
          senderId: user.id,
          senderName: user.displayName,
          text: 'آره، سوالات مربوط به نسبیت و نیوتن بود ولی ۷۵٪ رو گرفتم.',
          timestamp: '۱۰:۳۲',
        },
        {
          id: 'm3',
          senderId: 'usr_sohrab',
          senderName: 'سهراب',
          text: 'سلام! بعدازظهر میای شطرنج بازی کنیم؟',
          timestamp: '۱۰:۳۵',
        },
      ],
    },
    {
      id: 'th_group_school',
      name: 'باشگاه المپیاد مدرسه شهید بهشتی',
      type: 'group',
      isPrivateGroup: true,
      avatar: '🏛️',
      lastMessage: 'مسابقات هفتگی چهار در یک خط جمعه ساعت ۱۸ برگزار میشه',
      unreadCount: 0,
      messages: [
        {
          id: 'gm1',
          senderId: 'usr_leader',
          senderName: 'پارسا (سرپرست)',
          text: 'مسابقات هفتگی چهار در یک خط جمعه ساعت ۱۸ برگزار میشه',
          timestamp: 'دیروز',
        },
      ],
    },
  ]);

  const [selectedThreadId, setSelectedThreadId] = useState<string>('th_1');
  const [messageInput, setMessageInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('inappropriate_language');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSuccess, setReportSuccess] = useState(false);

  const selectedThread = threads.find((t) => t.id === selectedThreadId) || threads[0];

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedThread) return;

    // Safety filter for teen platform
    const forbiddenWords = ['فحش', 'احمق', 'بیشعور', 'کسل'];
    const hasProfanity = forbiddenWords.some((w) => messageInput.includes(w));
    if (hasProfanity) {
      alert(t('پیام شما حاوی واژگان نامناسب است. لطفاً محیط دوستانه فرز دئو را حفظ فرمایید.', 'Message contains inappropriate language. Please maintain a respectful environment.'));
      return;
    }

    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      senderId: user.id,
      senderName: user.displayName,
      text: messageInput.trim(),
      timestamp: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
    };

    setThreads((prev) =>
      prev.map((th) => {
        if (th.id === selectedThread.id) {
          return {
            ...th,
            lastMessage: newMsg.text,
            messages: [...th.messages, newMsg],
          };
        }
        return th;
      })
    );

    setMessageInput('');
    soundFx.tap();
  };

  const handleReportUser = () => {
    if (!reportDetails.trim()) return;

    const reports = appStorage.getReports();
    reports.push({
      id: `rep_${Date.now()}`,
      reporterId: user.id,
      reporterUsername: user.username,
      reportedUserId: 'usr_sohrab',
      reportedUsername: 'sohrab_9th',
      reason: reportReason as any,
      details: reportDetails,
      status: 'pending',
      createdAt: new Date().toISOString(),
    });
    appStorage.saveReports(reports);

    setReportSuccess(true);
    setTimeout(() => {
      setReportSuccess(false);
      setShowReportModal(false);
      setReportDetails('');
    }, 2000);
  };

  return (
    <div className="max-w-5xl mx-auto py-6 px-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-indigo-500" />
          <h1 className="text-base font-bold text-slate-900 dark:text-white">
            {t('پیام‌رسان امن و گروه‌های دانش‌آموزی', 'Safe Student Chats & Groups')}
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Lock className="w-3.5 h-3.5 text-emerald-500" />
          <span>{t('شماره تلفن محفوظ و مخفی است', 'Phone numbers strictly private')}</span>
        </div>
      </div>

      {/* Chat Window Container */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[600px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
        {/* Left Col: Threads List */}
        <div className="border-inline-end border-slate-200 dark:border-slate-800 flex flex-col h-full bg-slate-50/50 dark:bg-slate-950/40">
          {/* Search Bar */}
          <div className="p-3 border-b border-slate-200 dark:border-slate-800">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute start-3 top-2.5" />
              <input
                type="text"
                placeholder={t('جستجوی دوستان یا نام کاربری...', 'Search peers...')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full ps-9 pe-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Threads Scroll List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
            {threads.map((thread) => {
              const isSelected = selectedThreadId === thread.id;
              return (
                <button
                  key={thread.id}
                  onClick={() => setSelectedThreadId(thread.id)}
                  className={`w-full p-3.5 text-right flex items-center gap-3 transition-colors ${
                    isSelected
                      ? 'bg-indigo-50 dark:bg-indigo-950/40'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="text-2xl w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    {thread.avatar}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {thread.name}
                      </span>
                      {thread.type === 'group' && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-200 dark:bg-slate-800 text-slate-500">
                          {t('گروه', 'Group')}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 truncate">{thread.lastMessage}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right 2 Cols: Active Conversation Messages */}
        <div className="md:col-span-2 flex flex-col h-full bg-white dark:bg-slate-900">
          {/* Active Thread Header */}
          <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-xl w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                {selectedThread.avatar}
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">{selectedThread.name}</h3>
                <span className="text-[10px] text-slate-400">
                  {selectedThread.type === 'group' ? t('گروه دانش‌آموزی مجاز', 'Verified school group') : t('آنلاین در فرز دئو', 'Online')}
                </span>
              </div>
            </div>

            {/* Safety Options button */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowReportModal(true)}
                className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors"
                title={t('گزارش تخلف یا پیام نامناسب', 'Report user')}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{t('گزارش', 'Report')}</span>
              </button>
            </div>
          </div>

          {/* Messages Flow */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3">
            {selectedThread.messages.map((msg) => {
              const isMine = msg.senderId === user.id;
              return (
                <div key={msg.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                  <span className="text-[10px] text-slate-400 mb-0.5 px-1">{msg.senderName}</span>
                  <div
                    className={`max-w-xs sm:max-w-md p-3 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                      isMine
                        ? 'bg-indigo-600 text-white rounded-ee-xs shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-es-xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[9px] text-slate-400 mt-0.5 px-1 font-mono">{msg.timestamp}</span>
                </div>
              );
            })}
          </div>

          {/* Message Input Box */}
          <div className="p-3 border-t border-slate-200 dark:border-slate-800 flex gap-2">
            <input
              type="text"
              placeholder={t('پیام محترمانه خود را بنویسید...', 'Type a message...')}
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              className="flex-1 px-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <button
              onClick={handleSendMessage}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <span>{t('ارسال', 'Send')}</span>
              <Send className="w-3.5 h-3.5 rtl:rotate-180" />
            </button>
          </div>
        </div>
      </div>

      {/* Safety Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-500" />
                <span>{t('گزارش تخلف به مدیریت فرز دئو', 'Safety & Moderation Report')}</span>
              </h3>
              <button
                onClick={() => setShowReportModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            {reportSuccess ? (
              <div className="p-4 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl text-center text-xs font-bold space-y-1">
                <Check className="w-6 h-6 mx-auto" />
                <span>{t('گزارش شما با موفقیت ثبت شد و توسط مدیر بررسی خواهد شد.', 'Report submitted for admin review.')}</span>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                    {t('دلیل گزارش:', 'Reason:')}
                  </label>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="w-full p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="inappropriate_language">{t('ادبیات نامناسب یا توهین‌آمیز', 'Inappropriate language')}</option>
                    <option value="harassment">{t('ایجاد مزاحمت', 'Harassment')}</option>
                    <option value="cheating">{t('تقلب در بازی', 'Cheating')}</option>
                    <option value="spam">{t('ارسال مکرر پیام (اسپم)', 'Spam')}</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                    {t('توضیحات تکمیلی:', 'Details:')}
                  </label>
                  <textarea
                    rows={3}
                    placeholder={t('توضیح دهید چه اتفاقی افتاده است...', 'Describe the issue...')}
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <button
                    onClick={() => setShowReportModal(false)}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold"
                  >
                    {t('انصراف', 'Cancel')}
                  </button>
                  <button
                    onClick={handleReportUser}
                    className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold"
                  >
                    {t('ارسال گزارش به مدیر', 'Submit Report')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

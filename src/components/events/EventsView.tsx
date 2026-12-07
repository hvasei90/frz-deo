import React from 'react';
import { useApp } from '../../context/AppContext';
import { CalendarDays, Trophy, Sparkles, Clock, Check, Users } from 'lucide-react';

export const EventsView: React.FC = () => {
  const { t } = useApp();

  const events = [
    {
      id: 'ev_nowruz',
      titleFa: 'جشنواره بزرگ بهاره و جام نوروز باستانی',
      titleEn: 'Nowruz Spring Festival & Cup',
      dateFa: '۲۵ اسفند ۱۴۰۵ تا ۱۵ فروردین ۱۴۰۶',
      descFa: 'مسابقات فشرده شطرنج و کوییز اطلاعات عمومی با دو برابر شدن سکه‌ها و پاداش‌های فصلی',
      badge: 'ویژه ملی',
      status: 'upcoming',
      prize: '۲۰۰۰ سکه + فریم بهاره',
    },
    {
      id: 'ev_yalda',
      titleFa: 'شب یلدا — ماراتن معما و چیستان ادبیات',
      titleEn: 'Yalda Night — Riddle Marathon',
      dateFa: '۳۰ آذر ۱۴۰۶',
      descFa: 'بزرگداشت شب چله با معماهای شاهنامه، حافظ و ادبیات کهن فارسی',
      badge: 'فرهنگی',
      status: 'scheduled',
      prize: '۵۰۰ سکه + نشان انار سرخ',
    },
    {
      id: 'ev_teachers_day',
      titleFa: 'بزرگداشت روز معلم و رقابت علمی مدارس',
      titleEn: 'Teacher\'s Day Academic Quest',
      dateFa: '۱۲ اردیبهشت ۱۴۰۶',
      descFa: 'آزمون بین مدارس متوسطه اول در علوم، ریاضیات و تاریخ',
      badge: 'مدرسه‌ای',
      status: 'scheduled',
      prize: '۱۰۰۰ سکه + مدال افتخار',
    },
    {
      id: 'ev_summer_league',
      titleFa: 'لیگ بزرگ تابستانه فرز دئو',
      titleEn: 'Summer Grand Student League',
      dateFa: 'تیر و مرداد ۱۴۰۶',
      descFa: 'ماراتن تابستانی بازی‌های تخته‌ای، اونو و رده‌بندی کشوری لیگ الماس',
      badge: 'فصلی',
      status: 'scheduled',
      prize: '۳۰۰۰ سکه + لقب قهرمان تابستان',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto py-6 px-4 space-y-6">
      {/* Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 border border-slate-800 text-white shadow-xl space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-400">
          <CalendarDays className="w-4 h-4" />
          <span>{t('تقویم رویدادها، مناسبت‌ها و مسابقات', 'Events & Cultural Calendar')}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black">{t('رویدادهای ملی، فصلی و مدرسه‌ای', 'Student Events Calendar')}</h1>
        <p className="text-xs sm:text-sm text-slate-300">
          {t('برنامه مسابقات مناسبتی، اعیاد ملی و چالش‌های ویژه دانش‌آموزی', 'Upcoming seasonal tournaments, holiday festivals, and academic cups')}
        </p>
      </div>

      {/* Events List */}
      <div className="space-y-4">
        {events.map((ev) => (
          <div
            key={ev.id}
            className="p-5 sm:p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-500">
                  {ev.badge}
                </span>
                <span className="text-xs text-slate-400 flex items-center gap-1 font-mono">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{ev.dateFa}</span>
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-white">{t(ev.titleFa, ev.titleEn)}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed">{ev.descFa}</p>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 shrink-0 text-center space-y-1">
              <span className="text-[10px] text-slate-400 block">{t('جایزه ویژه', 'Event Prize')}</span>
              <span className="text-xs font-bold text-amber-500 block">{ev.prize}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

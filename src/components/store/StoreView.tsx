import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { StoreItem } from '../../types';
import { initialStoreItems } from '../../data/economyData';
import { soundFx } from '../../utils/audio';
import confetti from 'canvas-confetti';
import {
  ShoppingBag,
  Coins,
  Check,
  Sparkles,
  Heart,
  Crown,
  Zap,
  Flame,
  Award,
  BookOpen,
} from 'lucide-react';

export const StoreView: React.FC = () => {
  const { user, spendCoins, refillHearts, updateUserProfile, t } = useApp();

  const [activeFilter, setActiveFilter] = useState<'all' | 'frame' | 'badge' | 'title' | 'theme' | 'hearts'>('all');
  const [purchaseSuccessMessage, setPurchaseSuccessMessage] = useState<string | null>(null);

  const filteredItems =
    activeFilter === 'all' ? initialStoreItems : initialStoreItems.filter((i) => i.type === activeFilter);

  const handleBuyItem = (item: StoreItem) => {
    if (item.type === 'hearts') {
      if (user.hearts >= user.maxHearts) {
        alert(t('قلب‌های شما هم‌اکنون پر است!', 'Your hearts are already full!'));
        return;
      }
      if (spendCoins(item.priceCoins)) {
        refillHearts();
        soundFx.win();
        confetti({ particleCount: 50, spread: 50 });
        setPurchaseSuccessMessage(t('۵ قلب با موفقیت شارژ شد!', '5 Hearts successfully refilled!'));
        setTimeout(() => setPurchaseSuccessMessage(null), 3000);
      } else {
        soundFx.wrong();
        alert(t('سکه کافی برای خرید این آیتم ندارید!', 'Not enough coins!'));
      }
      return;
    }

    if (spendCoins(item.priceCoins)) {
      soundFx.win();
      confetti({ particleCount: 60, spread: 60 });

      // Automatically equip cosmetic item
      if (item.type === 'frame') updateUserProfile({ frameId: item.id });
      if (item.type === 'badge') updateUserProfile({ badgeId: item.id });
      if (item.type === 'title') updateUserProfile({ titleId: item.id });
      if (item.type === 'theme') updateUserProfile({ themeId: item.id });

      setPurchaseSuccessMessage(t(`آیتم «${item.nameFa}» خریداری و روی پروفایل فعال شد!`, `Equipped ${item.nameEn}!`));
      setTimeout(() => setPurchaseSuccessMessage(null), 3000);
    } else {
      soundFx.wrong();
      alert(t('سکه کافی ندارید! با انجام مأموریت‌ها و مسابقات سکه به دست آورید.', 'Not enough coins! Complete daily quests to earn coins.'));
    }
  };

  const getItemIcon = (iconName: string) => {
    switch (iconName) {
      case 'Heart':
        return <Heart className="w-6 h-6 text-rose-500 fill-current animate-pulse" />;
      case 'Crown':
        return <Crown className="w-6 h-6 text-amber-400" />;
      case 'Zap':
        return <Zap className="w-6 h-6 text-cyan-400" />;
      case 'Flame':
        return <Flame className="w-6 h-6 text-orange-500" />;
      case 'Award':
        return <Award className="w-6 h-6 text-indigo-400" />;
      case 'BookOpen':
        return <BookOpen className="w-6 h-6 text-emerald-400" />;
      default:
        return <Sparkles className="w-6 h-6 text-indigo-400" />;
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-8">
      {/* Top Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-amber-950 via-slate-900 to-indigo-950 border border-slate-800 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400">
            <ShoppingBag className="w-4 h-4" />
            <span>{t('فروشگاه آیتم‌های ظاهری و افتخاری', 'Cosmetics & Identity Store')}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">
            {t('سفارشی‌سازی کارت و نمایه کاربری', 'Customize Your Identity')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            {t(
              'سفارشی‌سازی ظاهر پروفایل بدون هیچ مزیت ناعادلانه در رقابت‌ها. خرید سکه‌ای برای فریم‌های متحرک، نشان‌ها، القاب و شارژ قلب.',
              'Purely cosmetic rewards. No pay-to-win, no purchasable XP. Enhance your profile with earned coins.'
            )}
          </p>
        </div>

        {/* Current Balance */}
        <div className="p-4 bg-slate-900/90 border border-amber-500/30 rounded-2xl shrink-0 text-center space-y-1">
          <span className="text-xs text-slate-400 block">{t('موجودی سکه‌های شما', 'Your Coin Balance')}</span>
          <div className="flex items-center justify-center gap-2 text-2xl font-black text-amber-400 tabular-nums">
            <Coins className="w-6 h-6" />
            <span>{user.coins.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {purchaseSuccessMessage && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 animate-fadeIn">
          <Check className="w-4 h-4 shrink-0" />
          <span>{purchaseSuccessMessage}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: 'all', labelFa: 'همه آیتم‌ها', labelEn: 'All' },
          { id: 'frame', labelFa: 'فریم‌های پروفایل', labelEn: 'Frames' },
          { id: 'badge', labelFa: 'نشان‌های افتخار', labelEn: 'Badges' },
          { id: 'title', labelFa: 'القاب کاربری', labelEn: 'Titles' },
          { id: 'theme', labelFa: 'پوسته‌های رنگی', labelEn: 'Themes' },
          { id: 'hearts', labelFa: 'قلب و انرژی', labelEn: 'Hearts' },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setActiveFilter(f.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
              activeFilter === f.id
                ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {t(f.labelFa, f.labelEn)}
          </button>
        ))}
      </div>

      {/* Items Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredItems.map((item) => {
          const isEquipped =
            (item.type === 'frame' && user.frameId === item.id) ||
            (item.type === 'badge' && user.badgeId === item.id) ||
            (item.type === 'title' && user.titleId === item.id) ||
            (item.type === 'theme' && user.themeId === item.id);

          return (
            <div
              key={item.id}
              className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm hover:border-amber-500/40 transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
                    {getItemIcon(item.iconOrUrl)}
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-lg uppercase ${
                      item.rarity === 'legendary'
                        ? 'bg-fuchsia-500/10 text-fuchsia-500 border border-fuchsia-500/20'
                        : item.rarity === 'epic'
                        ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                        : item.rarity === 'rare'
                        ? 'bg-cyan-500/10 text-cyan-500 border border-cyan-500/20'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {item.rarity}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t(item.nameFa, item.nameEn)}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {t(item.descriptionFa, item.descriptionEn)}
                  </p>
                </div>
              </div>

              {/* Bottom Strip */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-black text-amber-500 tabular-nums">
                  <Coins className="w-4 h-4" />
                  <span>{item.priceCoins.toLocaleString()}</span>
                </div>

                <button
                  onClick={() => handleBuyItem(item)}
                  disabled={isEquipped}
                  className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    isEquipped
                      ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 cursor-default'
                      : 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm'
                  }`}
                >
                  {isEquipped ? t('فعال روی پروفایل', 'Equipped') : t('خرید با سکه', 'Buy')}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

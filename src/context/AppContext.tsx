import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import { UserProfile, Language, ThemeMode, PlatformConfig } from '../types';
import { appStorage, defaultStudentUser, defaultConfig } from '../utils/storage';
import { soundFx } from '../utils/audio';

interface AppContextType {
  user: UserProfile;
  lang: Language;
  theme: ThemeMode;
  config: PlatformConfig;
  soundEnabled: boolean;
  lowBandwidth: boolean;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  setLang: (lang: Language) => void;
  setTheme: (theme: ThemeMode) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setLowBandwidth: (low: boolean) => void;
  spendCoins: (amount: number) => boolean;
  addCoins: (amount: number) => void;
  spendHeart: () => boolean;
  refillHearts: () => void;
  addXp: (amount: number) => void;
  addLeaguePoints: (amount: number) => void;
  completeStage: (category: 'generalKnowledge' | 'entertainment', stageId: number, scorePercent: number) => boolean;
  authenticateUser: (identity: Pick<UserProfile, 'id' | 'phone' | 'username' | 'displayName' | 'avatar' | 'role'>) => void;
  logout: () => void;
  updateUserProfile: (updates: Partial<UserProfile>) => void;
  updatePlatformConfig: (newConfig: PlatformConfig) => void;
  t: (keyFa: string, keyEn: string) => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>(() => appStorage.getUser());
  const userRef = useRef<UserProfile>(user);
  useEffect(() => { userRef.current = user; }, [user]);

  const updateUser = (updater: (current: UserProfile) => UserProfile) => {
    setUser((current) => {
      const next = updater(current);
      userRef.current = next;
      appStorage.saveUser(next);
      return next;
    });
  };
  const [config, setConfig] = useState<PlatformConfig>(defaultConfig);
  const [lang, setLangState] = useState<Language>('fa');
  const [theme, setThemeState] = useState<ThemeMode>('dark');
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(true);
  const [lowBandwidth, setLowBandwidthState] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('home');

  // Load persisted data on mount
  useEffect(() => {
    const savedUser = appStorage.getUser();
    const savedSettings = appStorage.getSettings();
    const savedConfig = appStorage.getConfig();

    userRef.current = savedUser;
    setUser(savedUser);
    setConfig(savedConfig);
    setLangState(savedSettings.lang);
    setThemeState(savedSettings.theme);
    setSoundEnabledState(savedSettings.soundEnabled);
    setLowBandwidthState(savedSettings.lowBandwidth);

    // Apply document attributes for RTL and dark theme
    document.documentElement.lang = savedSettings.lang;
    document.documentElement.dir = savedSettings.lang === 'fa' ? 'rtl' : 'ltr';
    if (savedSettings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  // Heart regeneration timer (one heart every configured interval).
  useEffect(() => {
    const intervalMs = Math.max(1, config.heartRegenMinutes || 30) * 60 * 1000;
    const timer = setInterval(() => {
      updateUser((current) => current.hearts < current.maxHearts
        ? { ...current, hearts: current.hearts + 1 }
        : current);
    }, intervalMs);

    return () => clearInterval(timer);
  }, []);

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    document.documentElement.lang = newLang;
    document.documentElement.dir = newLang === 'fa' ? 'rtl' : 'ltr';
    appStorage.saveSettings({ lang: newLang, theme, soundEnabled, lowBandwidth });
    if (soundEnabled) soundFx.tap();
  };

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    appStorage.saveSettings({ lang, theme: newTheme, soundEnabled, lowBandwidth });
    if (soundEnabled) soundFx.tap();
  };

  const setSoundEnabled = (enabled: boolean) => {
    setSoundEnabledState(enabled);
    appStorage.saveSettings({ lang, theme, soundEnabled: enabled, lowBandwidth });
    if (enabled) soundFx.tap();
  };

  const setLowBandwidth = (low: boolean) => {
    setLowBandwidthState(low);
    appStorage.saveSettings({ lang, theme, soundEnabled, lowBandwidth: low });
    if (soundEnabled) soundFx.tap();
  };

  const spendCoins = (amount: number): boolean => {
    if (!Number.isFinite(amount) || amount <= 0 || userRef.current.coins < amount) return false;
    updateUser((current) => ({ ...current, coins: current.coins - amount }));
    if (soundEnabled) soundFx.tap();
    return true;
  };

  const addCoins = (amount: number) => {
    if (!Number.isFinite(amount) || amount <= 0) return;
    updateUser((current) => ({ ...current, coins: current.coins + Math.floor(amount) }));
  };

  const spendHeart = (): boolean => {
    if (userRef.current.hearts <= 0) return false;
    updateUser((current) => ({ ...current, hearts: Math.max(0, current.hearts - 1) }));
    if (soundEnabled) soundFx.move();
    return true;
  };

  const refillHearts = () => {
    updateUser((current) => ({ ...current, hearts: current.maxHearts }));
    if (soundEnabled) soundFx.correct();
  };

  const addXp = (amount: number) => {
    if (!Number.isFinite(amount) || amount <= 0) return;
    updateUser((current) => {
      const xp = current.xp + Math.floor(amount);
      return { ...current, xp, level: Math.floor(xp / 100) + 1 };
    });
  };

  const addLeaguePoints = (amount: number) => {
    if (!Number.isFinite(amount) || amount <= 0) return;
    updateUser((current) => {
      const leaguePoints = current.leaguePoints + Math.floor(amount);
      const league = leaguePoints >= 1400 ? 'mythic' : leaguePoints >= 900 ? 'diamond' : leaguePoints >= 500 ? 'gold' : leaguePoints >= 200 ? 'silver' : 'bronze';
      return { ...current, leaguePoints, league };
    });
  };

  const completeStage = (
    category: 'generalKnowledge' | 'entertainment',
    stageId: number,
    scorePercent: number
  ): boolean => {
    if (scorePercent < 75 || !Number.isInteger(stageId)) return false;
    if ((userRef.current.completedStages[category] || []).includes(stageId)) return false;
    updateUser((current) => ({
      ...current,
      completedStages: {
        ...current.completedStages,
        [category]: [...(current.completedStages[category] || []), stageId],
      },
    }));
    return true;
  };

  const authenticateUser = (identity: Pick<UserProfile, 'id' | 'phone' | 'username' | 'displayName' | 'avatar' | 'role'>) => {
    updateUser((current) => ({ ...current, ...identity }));
  };

  const logout = () => {
    userRef.current = defaultStudentUser;
    setUser(defaultStudentUser);
    appStorage.saveUser(defaultStudentUser);
  };

  const updateUserProfile = (updates: Partial<UserProfile>) => {
    const allowed: Partial<UserProfile> = {};
    if (typeof updates.displayName === 'string') allowed.displayName = updates.displayName.trim().slice(0, 32);
    if (typeof updates.avatar === 'string') allowed.avatar = updates.avatar;
    if (typeof updates.frameId === 'string' || updates.frameId === undefined) allowed.frameId = updates.frameId;
    if (typeof updates.themeId === 'string' || updates.themeId === undefined) allowed.themeId = updates.themeId;
    if (typeof updates.titleId === 'string' || updates.titleId === undefined) allowed.titleId = updates.titleId;
    updateUser((current) => ({ ...current, ...allowed }));
  };

  const updatePlatformConfig = (newConfig: PlatformConfig) => {
    setConfig(newConfig);
    appStorage.saveConfig(newConfig);
  };

  const t = (keyFa: string, keyEn: string) => {
    return lang === 'fa' ? keyFa : keyEn;
  };

  return (
    <AppContext.Provider
      value={{
        user,
        lang,
        theme,
        config,
        soundEnabled,
        lowBandwidth,
        activeTab,
        setActiveTab,
        setLang,
        setTheme,
        setSoundEnabled,
        setLowBandwidth,
        spendCoins,
        addCoins,
        spendHeart,
        refillHearts,
        addXp,
        addLeaguePoints,
        completeStage,
        authenticateUser,
        logout,
        updateUserProfile,
        updatePlatformConfig,
        t,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

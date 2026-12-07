import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';
import { HomeView } from './components/home/HomeView';
import { GamesHub } from './components/games/GamesHub';
import { EducationalHub } from './components/educational/EducationalHub';
import { DailyChallengesHub } from './components/challenges/DailyChallengesHub';
import { CompetitionsView } from './components/competitions/CompetitionsView';
import { LeaderboardsView } from './components/leaderboards/LeaderboardsView';
import { ChatsView } from './components/social/ChatsView';
import { EventsView } from './components/events/EventsView';
import { StoreView } from './components/store/StoreView';
import { SubscriptionView } from './components/subscription/SubscriptionView';
import { ProfileView } from './components/profile/ProfileView';
import { SupportView } from './components/support/SupportView';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AuthModal } from './components/auth/AuthModal';

const AppContent: React.FC = () => {
  const { activeTab, user } = useApp();
  const [showAuthModal, setShowAuthModal] = useState(false);
  useEffect(() => {
    const open = () => setShowAuthModal(true);
    window.addEventListener('frz-open-auth', open);
    return () => window.removeEventListener('frz-open-auth', open);
  }, []);

  const renderActiveSection = () => {
    switch (activeTab) {
      case 'home':
        return <HomeView />;
      case 'games':
        return <GamesHub />;
      case 'educational':
        return <EducationalHub />;
      case 'challenges':
        return <DailyChallengesHub />;
      case 'competitions':
        return <CompetitionsView />;
      case 'leaderboards':
        return <LeaderboardsView />;
      case 'chats':
        return <ChatsView />;
      case 'events':
        return <EventsView />;
      case 'store':
        return <StoreView />;
      case 'subscription':
        return <SubscriptionView />;
      case 'profile':
        return <ProfileView />;
      case 'support':
        return <SupportView />;
      case 'admin':
        return user.role === 'owner' ? <AdminDashboard /> : <HomeView />;
      default:
        return <HomeView />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar />
        <main className="flex-1 min-w-0 pb-20 md:pb-8 transition-all">
          {renderActiveSection()}
        </main>
      </div>

      <MobileNav />
      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { NavigationTabs } from './components/NavigationTabs';
import { FeedTab } from './components/FeedTab';
import { FriendsTab } from './components/FriendsTab';
import { MessengerLite } from './components/MessengerLite';
import { WatchTab } from './components/WatchTab';
import { MarketplaceTab } from './components/MarketplaceTab';
import { GroupsTab } from './components/GroupsTab';
import { NotificationsTab } from './components/NotificationsTab';
import { ProfileView } from './components/ProfileView';
import { MenuTab } from './components/MenuTab';
import { AdminPanel } from './components/AdminPanel';
import { AdminLogin } from './components/AdminLogin';
import { AuthScreen } from './components/AuthScreen';
import { CreatePostModal } from './components/CreatePostModal';
import { CreateStoryModal } from './components/CreateStoryModal';
import { StoryViewerModal } from './components/StoryViewerModal';
import { SearchModal } from './components/SearchModal';
import { AuthModal } from './components/AuthModal';
import { Megaphone, AlertTriangle } from 'lucide-react';

const MainLayout: React.FC = () => {
  const { 
    activeTab, 
    siteSettings, 
    isAuthenticated,
    isAdminAuthenticated,
    isLoading,
    dataSaver 
  } = useApp();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F0F2F5] dark:bg-[#18191A] flex flex-col items-center justify-center p-4 select-none">
        <div className="flex flex-col items-center justify-center space-y-4 animate-in fade-in zoom-in-95 duration-300">
          {/* Animated Logo with Pulsing Halo */}
          <div className="relative flex items-center justify-center">
            <div className="absolute w-20 h-20 bg-blue-500/20 dark:bg-blue-500/30 rounded-3xl animate-ping" />
            <div className="w-16 h-16 bg-[#1877F2] text-white rounded-2xl flex items-center justify-center font-black text-3xl shadow-xl shadow-blue-500/30 relative z-10">
              G
            </div>
          </div>

          {/* App Brand Name */}
          <div className="text-center space-y-1">
            <h1 className="font-black text-2xl tracking-tight text-[#1877F2] dark:text-blue-400">
              GenZbook
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              আল্ট্রা-লাইট সোশ্যাল নেটওয়ার্ক
            </p>
          </div>

          {/* Smooth modern pulsing loading bar */}
          <div className="w-36 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mt-3 relative">
            <div className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-[#1877F2] w-1/2 rounded-full animate-indeterminate" />
          </div>
        </div>

        {/* Footer Meta */}
        <div className="absolute bottom-8 text-center">
          <p className="text-[11px] text-gray-400 dark:text-gray-500 font-semibold tracking-wider uppercase">
            Fast • Secure • Lite
          </p>
        </div>
      </div>
    );
  }

  // 1. If visiting admin tab/route
  if (activeTab === 'admin') {
    return (
      <div className="min-h-screen bg-[#F0F2F5] dark:bg-[#18191A] text-[#050505] dark:text-[#E4E6EB] transition-colors flex flex-col antialiased">
        <div className="sticky top-0 z-40 bg-white dark:bg-[#242526] shadow-xs">
          <Header />
        </div>
        <main className="flex-1 w-full max-w-4xl mx-auto p-3 sm:p-4">
          {isAdminAuthenticated ? <AdminPanel /> : <AdminLogin />}
        </main>
      </div>
    );
  }

  // 2. If not logged in on standard user routes, show AuthScreen (Login / Register)
  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  // 3. Logged in full application
  const isMessagesTab = activeTab === 'messages';

  return (
    <div className={`${isMessagesTab ? 'h-screen max-h-screen overflow-hidden' : 'min-h-screen'} bg-[#F0F2F5] dark:bg-[#18191A] text-[#050505] dark:text-[#E4E6EB] transition-colors flex flex-col antialiased selection:bg-blue-200`}>
      {/* Fixed Top Header & Navigation */}
      <div className="shrink-0 sticky top-0 z-40 bg-white dark:bg-[#242526] shadow-xs">
        <Header />
        <NavigationTabs />
      </div>

      {/* Global Broadcast Announcement Banner (if activated by Admin) */}
      {siteSettings.announcementActive && siteSettings.globalAnnouncement && (
        <div className="shrink-0 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-3 py-1.5 text-xs font-semibold text-center flex items-center justify-center gap-2 shadow-inner">
          <Megaphone size={14} className="shrink-0 animate-bounce" />
          <span>{siteSettings.globalAnnouncement}</span>
        </div>
      )}

      {/* Maintenance Mode Notice */}
      {siteSettings.maintenanceMode && (
        <div className="shrink-0 bg-amber-500 text-gray-900 px-3 py-1 text-xs font-bold text-center flex items-center justify-center gap-1.5">
          <AlertTriangle size={14} className="shrink-0" />
          <span>System Maintenance Mode is currently active (Admin testing).</span>
        </div>
      )}

      {/* Data Saver Active Banner */}
      {dataSaver && (
        <div className="shrink-0 bg-emerald-600 text-white px-3 py-0.5 text-[11px] font-medium text-center">
          Data Saver is ON • Optimized image compression & reduced animation
        </div>
      )}

      {/* Main Content Area */}
      <main className={`flex-1 w-full max-w-2xl mx-auto bg-white dark:bg-[#242526] min-h-[calc(100vh-90px)] sm:border-x border-gray-200 dark:border-gray-700/80 pb-0 ${isMessagesTab ? 'p-0 pb-0 h-full flex flex-col min-h-0 overflow-hidden' : ''}`}>
        {activeTab === 'feed' && <FeedTab />}
        {activeTab === 'friends' && <FriendsTab />}
        {activeTab === 'messages' && <MessengerLite />}
        {activeTab === 'watch' && <WatchTab />}
        {activeTab === 'marketplace' && <MarketplaceTab />}
        {activeTab === 'groups' && <GroupsTab />}
        {activeTab === 'notifications' && <NotificationsTab />}
        {activeTab === 'profile' && <ProfileView />}
        {activeTab === 'menu' && <MenuTab />}
      </main>

      {/* Global App Modals */}
      <CreatePostModal />
      <CreateStoryModal />
      <StoryViewerModal />
      <SearchModal />
      <AuthModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}

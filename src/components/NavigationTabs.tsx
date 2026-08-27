import React from 'react';
import { useApp } from '../context/AppContext';
import { Home, Users, MessageCircle, Bell, Menu } from 'lucide-react';
import { TabType } from '../types';

export const NavigationTabs: React.FC = () => {
  const { 
    activeTab, 
    setActiveTab, 
    currentUser, 
    notifications, 
    conversations,
    setSelectedUserId,
    setActiveGroupId
  } = useApp();

  const unreadNotifs = notifications.filter(n => !n.isRead).length;
  const pendingFriendRequests = currentUser?.friendRequestsReceived?.length || 0;
  const unreadMessages = conversations.reduce((acc, c) => acc + (c.unreadCount || 0), 0);

  const handleTabClick = (tab: TabType) => {
    setSelectedUserId(null);
    setActiveGroupId(null);
    setActiveTab(tab);
  };

  // Exact order requested: Home -> Friend Requests -> Messages -> Notifications -> 3 Lines Menu
  const tabs: { id: TabType; icon: React.FC<{ size: number; className?: string }>; label: string; badge?: number }[] = [
    { id: 'feed', icon: Home, label: 'হোম' },
    { id: 'friends', icon: Users, label: 'ফ্রেন্ড রিকোয়েস্ট', badge: pendingFriendRequests },
    { id: 'messages', icon: MessageCircle, label: 'মেসেজ', badge: unreadMessages },
    { id: 'notifications', icon: Bell, label: 'নোটিফিকেশন', badge: unreadNotifs },
    { id: 'menu', icon: Menu, label: 'মেনু' },
  ];

  return (
    <nav className="sticky top-12 z-30 w-full bg-white dark:bg-[#242526] border-b border-gray-200 dark:border-gray-800 shadow-xs">
      <div className="max-w-4xl mx-auto flex items-center justify-around">
        {tabs.map(tab => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`relative flex-1 py-2.5 flex flex-col items-center justify-center transition-all ${
                isActive 
                  ? 'text-[#1877F2] dark:text-blue-400 border-b-3 border-[#1877F2] dark:border-blue-400 font-semibold' 
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 border-b-3 border-transparent'
              }`}
              title={tab.label}
              aria-label={tab.label}
            >
              <div className="relative">
                <Icon size={22} className={isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'} />
                {Boolean(tab.badge && tab.badge > 0) && (
                  <span className="absolute -top-1.5 -right-2 bg-red-600 text-white text-[10px] font-bold h-4 min-w-[16px] px-1 rounded-full flex items-center justify-center border-2 border-white dark:border-[#242526]">
                    {tab.badge}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

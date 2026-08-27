import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Bell, CheckCheck, Heart, MessageSquare, UserPlus, ShieldAlert } from 'lucide-react';
import { getUserAvatar } from '../utils/avatars';

export const NotificationsTab: React.FC = () => {
  const { 
    notifications, 
    users, 
    markNotificationRead, 
    markAllNotificationsRead, 
    setActiveTab, 
    t 
  } = useApp();

  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const filteredNotifs = notifications.filter(n => filter === 'all' || !n.isRead);

  const getIcon = (type: string) => {
    switch (type) {
      case 'like':
        return <div className="w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center"><Heart size={11} /></div>;
      case 'comment':
        return <div className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center"><MessageSquare size={11} /></div>;
      case 'friend_request':
      case 'friend_accept':
        return <div className="w-5 h-5 rounded-full bg-[#1877F2] text-white flex items-center justify-center"><UserPlus size={11} /></div>;
      case 'admin_announcement':
        return <div className="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center"><ShieldAlert size={11} /></div>;
      default:
        return <div className="w-5 h-5 rounded-full bg-purple-500 text-white flex items-center justify-center"><Bell size={11} /></div>;
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto py-2 px-0 sm:px-2 space-y-2">
      <div className="bg-white dark:bg-[#242526] p-3 border-y sm:border sm:rounded-xl border-gray-200 dark:border-gray-700 shadow-xs">
        {/* Header & Mark All as read */}
        <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
          <h2 className="font-bold text-base text-gray-900 dark:text-white flex items-center gap-2">
            <Bell size={18} className="text-[#1877F2]" />
            {t('notifications')}
          </h2>
          <button
            onClick={markAllNotificationsRead}
            className="text-xs text-[#1877F2] dark:text-blue-400 font-semibold hover:underline flex items-center gap-1"
          >
            <CheckCheck size={14} />
            <span>{t('markAllRead')}</span>
          </button>
        </div>

        {/* Filter buttons */}
        <div className="flex gap-2 pt-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
              filter === 'all'
                ? 'bg-[#1877F2] text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
            }`}
          >
            {t('all')}
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
              filter === 'unread'
                ? 'bg-[#1877F2] text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
            }`}
          >
            {t('unread')} ({notifications.filter(n => !n.isRead).length})
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="bg-white dark:bg-[#242526] border-y sm:border sm:rounded-xl border-gray-200 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-800 shadow-xs">
        {filteredNotifs.length > 0 ? (
          filteredNotifs.map((n) => {
            const actor = users.find(u => u.id === n.actorId);

            return (
              <div
                key={n.id}
                onClick={() => {
                  markNotificationRead(n.id);
                  if (n.type === 'friend_request' || n.type === 'friend_accept') {
                    setActiveTab('friends');
                  } else if (n.type === 'like' || n.type === 'comment') {
                    setActiveTab('feed');
                  }
                }}
                className={`p-3 flex items-start gap-3 hover:bg-gray-50 dark:hover:bg-gray-800/60 cursor-pointer transition-colors ${
                  !n.isRead ? 'bg-blue-50/50 dark:bg-blue-950/20' : ''
                }`}
              >
                <div className="relative shrink-0">
                  <img
                    src={getUserAvatar(actor?.avatar, actor?.gender)}
                    alt="User"
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-full object-cover border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800"
                  />
                  <div className="absolute -bottom-1 -right-1 shadow-xs">
                    {getIcon(n.type)}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm text-gray-900 dark:text-white leading-snug">
                    {n.message}
                  </p>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
                    {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>

                {!n.isRead && (
                  <span className="w-2.5 h-2.5 rounded-full bg-[#1877F2] shrink-0 mt-2" />
                )}
              </div>
            );
          })
        ) : (
          <div className="p-8 text-center text-xs text-gray-400">
            কোনো নোটিফিকেশন নেই।
          </div>
        )}
      </div>
    </div>
  );
};

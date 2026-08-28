import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserCheck, UserPlus, Users, Search, UserMinus } from 'lucide-react';
import { getUserAvatar } from '../utils/avatars';

export const FriendsTab: React.FC = () => {
  const { 
    users, 
    currentUser, 
    acceptFriendRequest, 
    rejectFriendRequest, 
    sendFriendRequest, 
    unfriend, 
    setSelectedUserId, 
    setActiveTab,
    startChatWithUser, 
    t 
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'requests' | 'suggestions' | 'all'>('requests');
  const [searchQuery, setSearchQuery] = useState('');

  // Requests received
  const requestUsers = users.filter(u => currentUser?.friendRequestsReceived?.includes(u.id));

  // Current friends
  const friendUsers = users.filter(u => currentUser?.friends?.includes(u.id));

  // Suggestions
  const suggestionUsers = users.filter(u => 
    currentUser &&
    u.id !== currentUser.id && 
    !currentUser.friends?.includes(u.id) &&
    !currentUser.friendRequestsReceived?.includes(u.id) &&
    !currentUser.friendRequestsSent?.includes(u.id) &&
    !u.isBanned
  );

  const filteredFriends = friendUsers.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (u.livesIn && u.livesIn.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="w-full bg-white dark:bg-[#242526] divide-y divide-gray-200 dark:divide-gray-700/80">
      {/* Sub Tabs Pill Bar */}
      <div className="p-2.5 flex items-center gap-2 bg-white dark:bg-[#242526]">
        <button
          onClick={() => setActiveSubTab('requests')}
          className={`flex-1 py-1.5 px-2 rounded-full text-xs font-bold transition-all text-center ${
            activeSubTab === 'requests'
              ? 'bg-[#1877F2] text-white'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          {t('friendRequests')} ({requestUsers.length})
        </button>
        <button
          onClick={() => setActiveSubTab('suggestions')}
          className={`flex-1 py-1.5 px-2 rounded-full text-xs font-bold transition-all text-center ${
            activeSubTab === 'suggestions'
              ? 'bg-[#1877F2] text-white'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          পরামর্শসমূহ ({suggestionUsers.length})
        </button>
        <button
          onClick={() => setActiveSubTab('all')}
          className={`flex-1 py-1.5 px-2 rounded-full text-xs font-bold transition-all text-center ${
            activeSubTab === 'all'
              ? 'bg-[#1877F2] text-white'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          সকল ফ্রেন্ড ({friendUsers.length})
        </button>
      </div>

      {/* Requests Section */}
      {activeSubTab === 'requests' && (
        <div>
          <div className="px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800/40 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
            <span className="font-bold text-xs sm:text-sm text-gray-900 dark:text-white">
              {t('friendRequests')}
            </span>
            <span className="text-xs text-[#1877F2] dark:text-blue-400 font-bold">
              {requestUsers.length} টি অনুরোধ
            </span>
          </div>

          {requestUsers.length > 0 ? (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {requestUsers.map(user => (
                <div key={user.id} className="p-3 sm:px-4 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <img
                    src={getUserAvatar(user.avatar, user.gender)}
                    alt={user.name}
                    referrerPolicy="no-referrer"
                    onClick={() => {
                      setSelectedUserId(user.id);
                      setActiveTab('profile');
                    }}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover cursor-pointer shrink-0 border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800"
                  />
                  <div className="flex-1 min-w-0">
                    <div 
                      onClick={() => {
                        setSelectedUserId(user.id);
                        setActiveTab('profile');
                      }}
                      className="cursor-pointer"
                    >
                      <p className="font-bold text-sm text-gray-900 dark:text-white truncate hover:underline">
                        {user.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        @{user.username} {user.livesIn ? `• ${user.livesIn}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => acceptFriendRequest(user.id)}
                        className="flex-1 py-1.5 bg-[#1877F2] hover:bg-blue-600 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1 shadow-2xs"
                      >
                        <UserCheck size={14} /> {t('confirm')}
                      </button>
                      <button
                        onClick={() => rejectFriendRequest(user.id)}
                        className="flex-1 py-1.5 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 text-gray-800 dark:text-gray-200 rounded-lg font-bold text-xs"
                      >
                        {t('delete')}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-gray-400">
              কোনো মুলতুবি ফ্রেন্ড রিকোয়েস্ট নেই।
            </div>
          )}
        </div>
      )}

      {/* Suggestions Section */}
      {activeSubTab === 'suggestions' && (
        <div>
          <div className="px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800/40 border-b border-gray-100 dark:border-gray-800">
            <span className="font-bold text-xs sm:text-sm text-gray-900 dark:text-white">
              আপনি যাদের চিনতে পারেন (Suggestions)
            </span>
          </div>

          {suggestionUsers.length > 0 ? (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {suggestionUsers.map(user => (
                <div
                  key={user.id}
                  className="p-3 sm:px-4 flex items-center justify-between gap-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <div
                    onClick={() => {
                      setSelectedUserId(user.id);
                      setActiveTab('profile');
                    }}
                    className="flex items-center gap-3 cursor-pointer min-w-0 flex-1"
                  >
                    <img
                      src={getUserAvatar(user.avatar, user.gender)}
                      alt={user.name}
                      referrerPolicy="no-referrer"
                      className="w-13 h-13 sm:w-14 sm:h-14 rounded-full object-cover border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-sm text-gray-900 dark:text-white truncate hover:underline">
                        {user.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        @{user.username} {user.livesIn ? `• ${user.livesIn}` : ''}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => sendFriendRequest(user.id)}
                    className="px-3.5 py-1.5 bg-[#1877F2] hover:bg-blue-600 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-2xs shrink-0"
                  >
                    <UserPlus size={13} /> {t('addFriend')}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-gray-400">
              কোনো নতুন সাজেশন পাওয়া যায়নি।
            </div>
          )}
        </div>
      )}

      {/* All Friends Section */}
      {activeSubTab === 'all' && (
        <div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/40 border-b border-gray-100 dark:border-gray-800 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-xs sm:text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
                <Users size={16} className="text-[#1877F2]" />
                <span>সকল ফ্রেন্ড ({friendUsers.length})</span>
              </h3>
            </div>

            {/* Search friends input */}
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ফ্রেন্ড তালিকায় অনুসন্ধান করুন..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-hidden"
              />
            </div>
          </div>

          {filteredFriends.length > 0 ? (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {filteredFriends.map(friend => (
                <div key={friend.id} className="p-3 sm:px-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <div 
                    onClick={() => {
                      setSelectedUserId(friend.id);
                      setActiveTab('profile');
                    }}
                    className="flex items-center gap-3 cursor-pointer min-w-0 flex-1"
                  >
                    <img
                      src={getUserAvatar(friend.avatar, friend.gender)}
                      alt={friend.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full object-cover border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-xs sm:text-sm text-gray-900 dark:text-white flex items-center gap-1 truncate hover:underline">
                        {friend.name}
                        {friend.isVerified && <span className="text-blue-500 text-xs">✓</span>}
                      </p>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                        @{friend.username} {friend.livesIn ? `• ${friend.livesIn}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => startChatWithUser(friend.id)}
                      className="px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 text-[#1877F2] dark:text-blue-400 rounded-lg text-xs font-semibold hover:bg-blue-100"
                    >
                      মেসেজ
                    </button>
                    <button
                      onClick={() => unfriend(friend.id)}
                      className="p-1.5 text-gray-400 hover:text-red-500"
                      title="Unfriend"
                    >
                      <UserMinus size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-gray-400">
              কোনো ফ্রেন্ড পাওয়া যায়নি।
            </div>
          )}
        </div>
      )}
    </div>
  );
};

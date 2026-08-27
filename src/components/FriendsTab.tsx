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
    <div className="w-full max-w-2xl mx-auto py-2 px-0 sm:px-2 space-y-2">
      {/* Sub Tabs */}
      <div className="bg-white dark:bg-[#242526] p-2 border-y sm:border sm:rounded-xl border-gray-200 dark:border-gray-700 flex gap-2 shadow-xs">
        <button
          onClick={() => setActiveSubTab('requests')}
          className={`flex-1 py-1.5 px-2 rounded-full text-xs font-bold transition-all ${
            activeSubTab === 'requests'
              ? 'bg-[#1877F2] text-white'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
          }`}
        >
          {t('friendRequests')} ({requestUsers.length})
        </button>
        <button
          onClick={() => setActiveSubTab('suggestions')}
          className={`flex-1 py-1.5 px-2 rounded-full text-xs font-bold transition-all ${
            activeSubTab === 'suggestions'
              ? 'bg-[#1877F2] text-white'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
          }`}
        >
          পরামর্শসমূহ ({suggestionUsers.length})
        </button>
        <button
          onClick={() => setActiveSubTab('all')}
          className={`flex-1 py-1.5 px-2 rounded-full text-xs font-bold transition-all ${
            activeSubTab === 'all'
              ? 'bg-[#1877F2] text-white'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
          }`}
        >
          সকল ফ্রেন্ড ({friendUsers.length})
        </button>
      </div>

      {/* Requests Tab */}
      {activeSubTab === 'requests' && (
        <div className="bg-white dark:bg-[#242526] p-3 border-y sm:border sm:rounded-xl border-gray-200 dark:border-gray-700 shadow-xs">
          <h3 className="font-bold text-sm text-gray-900 dark:text-white mb-3 flex items-center justify-between">
            <span>{t('friendRequests')}</span>
            <span className="text-xs text-blue-600 dark:text-blue-400">{requestUsers.length} টি অনুরোধ</span>
          </h3>

          {requestUsers.length > 0 ? (
            <div className="space-y-3">
              {requestUsers.map(user => (
                <div key={user.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/60">
                  <img
                    src={getUserAvatar(user.avatar, user.gender)}
                    alt={user.name}
                    referrerPolicy="no-referrer"
                    onClick={() => {
                      setSelectedUserId(user.id);
                      setActiveTab('profile');
                    }}
                    className="w-16 h-16 rounded-full object-cover cursor-pointer shrink-0 border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800"
                  />
                  <div className="flex-1 min-w-0">
                    <div 
                      onClick={() => {
                        setSelectedUserId(user.id);
                        setActiveTab('profile');
                      }}
                      className="cursor-pointer"
                    >
                      <p className="font-bold text-sm text-gray-900 dark:text-white truncate">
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
            <div className="py-8 text-center text-xs text-gray-400">
              কোনো মুলতুবি ফ্রেন্ড রিকোয়েস্ট নেই।
            </div>
          )}
        </div>
      )}

      {/* Suggestions Tab */}
      {activeSubTab === 'suggestions' && (
        <div className="bg-white dark:bg-[#242526] p-3 border-y sm:border sm:rounded-xl border-gray-200 dark:border-gray-700 shadow-xs">
          <h3 className="font-bold text-sm text-gray-900 dark:text-white mb-3">
            আপনি যাদের চিনতে পারেন (Suggestions)
          </h3>

          {suggestionUsers.length > 0 ? (
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              {suggestionUsers.map(user => (
                <div
                  key={user.id}
                  className="bg-gray-50 dark:bg-gray-800/70 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 flex flex-col justify-between p-3 text-center"
                >
                  <div
                    onClick={() => {
                      setSelectedUserId(user.id);
                      setActiveTab('profile');
                    }}
                    className="cursor-pointer"
                  >
                    <img
                      src={getUserAvatar(user.avatar, user.gender)}
                      alt={user.name}
                      referrerPolicy="no-referrer"
                      className="w-20 h-20 rounded-full mx-auto object-cover border border-gray-300 dark:border-gray-600 mb-2 bg-gray-100 dark:bg-gray-800"
                    />
                    <p className="font-bold text-xs sm:text-sm text-gray-900 dark:text-white truncate">
                      {user.name}
                    </p>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                      @{user.username}
                    </p>
                  </div>
                  <button
                    onClick={() => sendFriendRequest(user.id)}
                    className="mt-3 w-full py-1.5 bg-[#1877F2] hover:bg-blue-600 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-2xs"
                  >
                    <UserPlus size={14} /> {t('addFriend')}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-gray-400">
              কোনো নতুন সাজেশন পাওয়া যায়নি।
            </div>
          )}
        </div>
      )}

      {/* All Friends Tab */}
      {activeSubTab === 'all' && (
        <div className="bg-white dark:bg-[#242526] p-3 border-y sm:border sm:rounded-xl border-gray-200 dark:border-gray-700 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
              <Users size={16} className="text-[#1877F2]" />
              <span>সকল ফ্রেন্ড ({friendUsers.length})</span>
            </h3>
          </div>

          {/* Search friends input */}
          <div className="relative mb-3">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ফ্রেন্ড তালিকায় অনুসন্ধান করুন..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-hidden"
            />
          </div>

          {filteredFriends.length > 0 ? (
            <div className="space-y-2">
              {filteredFriends.map(friend => (
                <div key={friend.id} className="flex items-center justify-between p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <div 
                    onClick={() => {
                      setSelectedUserId(friend.id);
                      setActiveTab('profile');
                    }}
                    className="flex items-center gap-2.5 cursor-pointer"
                  >
                    <img
                      src={getUserAvatar(friend.avatar, friend.gender)}
                      alt={friend.name}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800"
                    />
                    <div>
                      <p className="font-bold text-xs sm:text-sm text-gray-900 dark:text-white flex items-center gap-1">
                        {friend.name}
                        {friend.isVerified && <span className="text-blue-500 text-xs">✓</span>}
                      </p>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        @{friend.username} {friend.livesIn ? `• ${friend.livesIn}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => startChatWithUser(friend.id)}
                      className="px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 text-[#1877F2] dark:text-blue-400 rounded-lg text-xs font-semibold hover:bg-blue-100"
                    >
                      মেসেজ
                    </button>
                    <button
                      onClick={() => {
                        unfriend(friend.id);
                      }}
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
            <div className="py-6 text-center text-xs text-gray-400">
              কোনো ফ্রেন্ড পাওয়া যায়নি।
            </div>
          )}
        </div>
      )}
    </div>
  );
};

import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Search, X, UserPlus, UserCheck, MessageCircle, 
  ArrowRight, Sparkles, Clock, Check
} from 'lucide-react';
import { getUserAvatar } from '../utils/avatars';

export const SearchModal: React.FC = () => {
  const { 
    isSearchOpen, 
    setIsSearchOpen, 
    users, 
    posts, 
    currentUser, 
    sendFriendRequest, 
    acceptFriendRequest, 
    startChatWithUser, 
    setSelectedUserId, 
    setActiveTab, 
    t 
  } = useApp();

  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'people' | 'posts'>('all');

  if (!isSearchOpen) return null;

  const cleanQuery = query.trim().toLowerCase();

  // Filter users matching query (name, username, id, email, bio)
  const matchedUsers = users.filter(u => {
    if (!cleanQuery) return false;
    if (currentUser && u.id === currentUser.id) return false; // don't search self
    const matchName = u.name?.toLowerCase().includes(cleanQuery);
    const matchUsername = u.username?.toLowerCase().includes(cleanQuery.replace('@', ''));
    const matchId = u.id?.toLowerCase().includes(cleanQuery);
    const matchEmail = u.email?.toLowerCase().includes(cleanQuery);
    const matchBio = u.bio?.toLowerCase().includes(cleanQuery);
    const matchCity = u.livesIn?.toLowerCase().includes(cleanQuery) || u.from?.toLowerCase().includes(cleanQuery);
    return matchName || matchUsername || matchId || matchEmail || matchBio || matchCity;
  });

  // Filter posts matching query
  const matchedPosts = posts.filter(p => {
    if (!cleanQuery) return false;
    return p.content?.toLowerCase().includes(cleanQuery);
  });

  const handleSelectUser = (userId: string) => {
    setSelectedUserId(userId);
    setActiveTab('profile');
    setIsSearchOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-2 sm:p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-white dark:bg-[#242526] rounded-2xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700 flex flex-col max-h-[88vh] mt-2 sm:mt-8">
        {/* Search Header Bar */}
        <div className="p-3 sm:p-4 border-b border-gray-200 dark:border-gray-700 flex items-center gap-2 bg-gray-50 dark:bg-[#242526]">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
              placeholder="নাম, ইউজারনেম (@username) বা আইডি দিয়ে খুঁজুন..."
              className="w-full pl-10 pr-9 py-2.5 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl border border-gray-300 dark:border-gray-600 focus:border-[#1877F2] dark:focus:border-blue-400 text-sm outline-hidden shadow-inner"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <button
            onClick={() => setIsSearchOpen(false)}
            className="w-9 h-9 rounded-xl bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 flex items-center justify-center text-gray-700 dark:text-gray-300 transition-colors shrink-0"
            title="Close Search"
          >
            <X size={18} />
          </button>
        </div>

        {/* Filter Type Pills */}
        <div className="flex gap-1.5 px-3 py-2 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-[#1f2021]">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
              filterType === 'all'
                ? 'bg-[#1877F2] text-white shadow-xs'
                : 'bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-300'
            }`}
          >
            সব ({matchedUsers.length + matchedPosts.length})
          </button>
          <button
            onClick={() => setFilterType('people')}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
              filterType === 'people'
                ? 'bg-[#1877F2] text-white shadow-xs'
                : 'bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-300'
            }`}
          >
            আইডি ও মানুষ ({matchedUsers.length})
          </button>
          <button
            onClick={() => setFilterType('posts')}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
              filterType === 'posts'
                ? 'bg-[#1877F2] text-white shadow-xs'
                : 'bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-300'
            }`}
          >
            পোস্টসমূহ ({matchedPosts.length})
          </button>
        </div>

        {/* Search Results Area */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4 divide-y divide-gray-100 dark:divide-gray-800">
          {!query.trim() ? (
            <div className="py-10 text-center space-y-3 text-gray-500 dark:text-gray-400">
              <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/20 text-[#1877F2] flex items-center justify-center mx-auto">
                <Search size={22} />
              </div>
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                যেকোনো ইউজারের নাম, ইউজারনেম বা আইডি সার্চ করুন
              </p>
              <p className="text-xs max-w-sm mx-auto text-gray-500">
                সার্চের মাধ্যমে সরাসরি কাউকে ফ্রেন্ড রিকোয়েস্ট কিংবা মেসেজ পাঠাতে পারবেন।
              </p>
            </div>
          ) : matchedUsers.length === 0 && matchedPosts.length === 0 ? (
            <div className="py-12 text-center text-gray-500 dark:text-gray-400 space-y-2">
              <p className="text-sm font-bold">
                "{query}" দিয়ে কোনো ফলাফল পাওয়া যায়নি
              </p>
              <p className="text-xs">বানান সঠিক আছে কি না চেক করুন অথবা অন্য নাম দিয়ে ট্রাই করুন।</p>
            </div>
          ) : (
            <>
              {/* Users Results */}
              {(filterType === 'all' || filterType === 'people') && matchedUsers.length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    মানুষ ও আইডি ({matchedUsers.length})
                  </h4>

                  <div className="space-y-2">
                    {matchedUsers.map((user) => {
                      const isFriend = currentUser?.friends?.includes(user.id);
                      const isRequestSent = currentUser?.friendRequestsSent?.includes(user.id);
                      const isRequestReceived = currentUser?.friendRequestsReceived?.includes(user.id);
                      const avatar = getUserAvatar(user.avatar, user.gender);

                      return (
                        <div
                          key={user.id}
                          className="p-3 bg-gray-50 dark:bg-gray-800/60 hover:bg-blue-50/40 dark:hover:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700/80 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
                        >
                          {/* User Info */}
                          <div 
                            onClick={() => handleSelectUser(user.id)}
                            className="flex items-center gap-3 cursor-pointer group flex-1 min-w-0"
                          >
                            <img
                              src={avatar}
                              alt={user.name}
                              referrerPolicy="no-referrer"
                              className="w-12 h-12 rounded-full object-cover border border-gray-200 dark:border-gray-700 bg-gray-100 shrink-0 group-hover:scale-105 transition-transform"
                            />
                            <div className="min-w-0">
                              <h5 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-1.5 group-hover:text-[#1877F2] transition-colors truncate">
                                <span>{user.name}</span>
                                {user.isVerified && (
                                  <span className="text-[#1877F2] text-xs font-bold">✓</span>
                                )}
                              </h5>
                              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                @{user.username} {user.livesIn ? `• ${user.livesIn}` : ''}
                              </p>
                              {user.bio && (
                                <p className="text-[11px] text-gray-600 dark:text-gray-300 line-clamp-1 mt-0.5">
                                  {user.bio}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Quick Actions (Friend Request + Message) */}
                          <div className="flex items-center gap-1.5 shrink-0">
                            {isFriend ? (
                              <span className="px-2.5 py-1.5 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 rounded-lg text-xs font-bold flex items-center gap-1">
                                <UserCheck size={13} />
                                <span>Friends</span>
                              </span>
                            ) : isRequestReceived ? (
                              <button
                                onClick={() => acceptFriendRequest(user.id)}
                                className="px-3 py-1.5 bg-[#1877F2] hover:bg-blue-600 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-2xs active:scale-95 transition-all"
                              >
                                <Check size={13} />
                                <span>কনফার্ম</span>
                              </button>
                            ) : isRequestSent ? (
                              <span className="px-2.5 py-1.5 bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg text-xs font-medium">
                                রিকোয়েস্ট পাঠানো হয়েছে
                              </span>
                            ) : (
                              <button
                                onClick={() => sendFriendRequest(user.id)}
                                className="px-3 py-1.5 bg-[#1877F2] hover:bg-blue-600 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-2xs active:scale-95 transition-all"
                              >
                                <UserPlus size={13} />
                                <span>ফ্রেন্ড রিকোয়েস্ট</span>
                              </button>
                            )}

                            {/* Message / Message Request Button */}
                            <button
                              onClick={() => {
                                startChatWithUser(user.id);
                                setIsSearchOpen(false);
                              }}
                              className="px-3 py-1.5 bg-blue-50 text-[#1877F2] hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300 dark:hover:bg-blue-900/50 rounded-lg text-xs font-bold flex items-center gap-1 border border-blue-200 dark:border-blue-800/60 active:scale-95 transition-all"
                              title="Send Message Request"
                            >
                              <MessageCircle size={13} />
                              <span>মেসেজ</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Posts Results */}
              {(filterType === 'all' || filterType === 'posts') && matchedPosts.length > 0 && (
                <div className="pt-3 space-y-2.5">
                  <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    পোস্টসমূহ ({matchedPosts.length})
                  </h4>

                  <div className="space-y-2">
                    {matchedPosts.map((post) => {
                      const author = users.find(u => u.id === post.authorId);
                      const avatar = getUserAvatar(author?.avatar, author?.gender);

                      return (
                        <div
                          key={post.id}
                          onClick={() => {
                            setActiveTab('feed');
                            setIsSearchOpen(false);
                          }}
                          className="p-3 bg-gray-50 dark:bg-gray-800/60 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 cursor-pointer transition-colors"
                        >
                          <div className="flex items-center gap-2 mb-1.5">
                            <img
                              src={avatar}
                              alt="Author"
                              referrerPolicy="no-referrer"
                              className="w-6 h-6 rounded-full object-cover"
                            />
                            <span className="font-bold text-xs text-gray-900 dark:text-white">
                              {author?.name || 'User'}
                            </span>
                            <span className="text-[11px] text-gray-400">
                              • {new Date(post.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-xs text-gray-800 dark:text-gray-200 line-clamp-2 leading-relaxed">
                            {post.content}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

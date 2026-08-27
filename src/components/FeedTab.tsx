import React from 'react';
import { useApp } from '../context/AppContext';
import { StoriesBar } from './StoriesBar';
import { CreatePostBox } from './CreatePostBox';
import { PostCard } from './PostCard';
import { UserPlus, Sparkles, AlertCircle } from 'lucide-react';
import { getUserAvatar } from '../utils/avatars';

export const FeedTab: React.FC = () => {
  const { posts, users, currentUser, sendFriendRequest, setSelectedUserId, setActiveTab, t } = useApp();

  // Filter out any posts from banned users
  const activePosts = posts.filter(p => {
    const author = users.find(u => u.id === p.authorId);
    return !author?.isBanned;
  });

  // Sort: pinned first, then newest
  const sortedPosts = [...activePosts].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return b.createdAt - a.createdAt;
  });

  // Suggested people
  const suggestedPeople = users.filter(u => 
    currentUser &&
    u.id !== currentUser.id && 
    !currentUser.friends?.includes(u.id) &&
    !currentUser.friendRequestsSent?.includes(u.id) &&
    !u.isBanned
  );

  return (
    <div className="w-full max-w-2xl mx-auto py-2 px-0 sm:px-2 space-y-2">
      {/* Stories Bar */}
      <StoriesBar />

      {/* Create Post Input */}
      <CreatePostBox />

      {/* Suggested People Mini Carousel (if any) */}
      {suggestedPeople.length > 0 && (
        <div className="bg-white dark:bg-[#242526] p-3 border-y sm:border sm:rounded-xl border-gray-200 dark:border-gray-700/60 shadow-xs mb-2.5">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-xs text-gray-800 dark:text-gray-200 flex items-center gap-1.5">
              <Sparkles size={14} className="text-[#1877F2]" /> আপনার পরিচিত হতে পারেন
            </span>
            <button
              onClick={() => setActiveTab('friends')}
              className="text-xs text-[#1877F2] dark:text-blue-400 font-semibold hover:underline"
            >
              সবগুলো দেখুন
            </button>
          </div>
          <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
            {suggestedPeople.slice(0, 5).map((person) => (
              <div
                key={person.id}
                className="w-32 bg-gray-50 dark:bg-gray-800/80 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 shrink-0 flex flex-col justify-between p-2 text-center"
              >
                <div 
                  onClick={() => {
                    setSelectedUserId(person.id);
                    setActiveTab('profile');
                  }}
                  className="cursor-pointer"
                >
                  <img
                    src={getUserAvatar(person.avatar, person.gender)}
                    alt={person.name}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-full mx-auto object-cover border border-gray-300 dark:border-gray-600 mb-1.5 bg-gray-100 dark:bg-gray-700"
                  />
                  <p className="font-bold text-xs text-gray-900 dark:text-white truncate">
                    {person.name}
                  </p>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate">
                    {person.livesIn ? person.livesIn.split(',')[0] : 'Bangladesh'}
                  </p>
                </div>
                <button
                  onClick={() => sendFriendRequest(person.id)}
                  className="mt-2 w-full py-1 bg-[#1877F2] hover:bg-blue-600 text-white rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
                >
                  <UserPlus size={12} /> {t('addFriend')}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Posts Timeline */}
      <div className="space-y-2.5">
        {sortedPosts.length > 0 ? (
          sortedPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))
        ) : (
          <div className="bg-white dark:bg-[#242526] p-8 text-center sm:rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs">
            <AlertCircle size={32} className="mx-auto text-gray-400 mb-2" />
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">
              এখনও কোনো পোস্ট নেই।
            </p>
            <p className="text-xs text-gray-400 mt-1">
              GenZbook-এ আপনার প্রথম স্ট্যাটাস বা ছবি শেয়ার করুন!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

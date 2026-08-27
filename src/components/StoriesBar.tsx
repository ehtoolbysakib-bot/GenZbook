import React from 'react';
import { useApp } from '../context/AppContext';
import { Plus } from 'lucide-react';
import { getUserAvatar } from '../utils/avatars';

export const StoriesBar: React.FC = () => {
  const { 
    stories, 
    users, 
    currentUser, 
    setActiveStoryViewerIndex, 
    setIsCreateStoryOpen,
    t 
  } = useApp();

  const userAvatar = currentUser ? getUserAvatar(currentUser.avatar, currentUser.gender) : '';

  return (
    <div className="bg-white dark:bg-[#242526] p-2.5 sm:p-3 border-y sm:border sm:rounded-xl border-gray-200 dark:border-gray-700/60 shadow-xs mb-2.5">
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none items-stretch">
        {/* Add to Story Card */}
        <div 
          onClick={() => setIsCreateStoryOpen(true)}
          className="relative w-24 sm:w-28 h-36 sm:h-44 rounded-xl overflow-hidden shrink-0 cursor-pointer group bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex flex-col justify-between shadow-2xs hover:opacity-95 transition-all"
        >
          <div className="h-24 sm:h-30 w-full overflow-hidden bg-gray-200 dark:bg-gray-700">
            <img
              src={userAvatar}
              alt={currentUser?.name || 'User'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
          <div className="relative flex-1 bg-white dark:bg-[#242526] flex flex-col items-center justify-end pb-1.5 px-1">
            <div className="absolute -top-3.5 w-7 h-7 rounded-full bg-[#1877F2] text-white flex items-center justify-center border-2 border-white dark:border-[#242526] shadow-sm">
              <Plus size={16} strokeWidth={3} />
            </div>
            <span className="text-[11px] font-bold text-gray-800 dark:text-gray-200 text-center leading-tight">
              {t('addStory')}
            </span>
          </div>
        </div>

        {/* Stories List */}
        {stories.map((story, index) => {
          const author = users.find(u => u.id === story.authorId);
          if (!author) return null;
          const hasViewed = currentUser ? story.viewers.includes(currentUser.id) : false;
          const authorAvatar = getUserAvatar(author.avatar, author.gender);

          return (
            <div
              key={story.id}
              onClick={() => setActiveStoryViewerIndex(index)}
              className="relative w-24 sm:w-28 h-36 sm:h-44 rounded-xl overflow-hidden shrink-0 cursor-pointer group shadow-2xs hover:scale-[1.02] transition-all border border-gray-200 dark:border-gray-700/80"
            >
              {/* Background Media or Gradient */}
              {story.mediaType === 'image' && story.mediaUrl ? (
                <img
                  src={story.mediaUrl}
                  alt={author.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className={`w-full h-full bg-gradient-to-tr ${story.bgColor || 'from-blue-600 to-indigo-600'} p-2 flex items-center justify-center text-center`}>
                  <p className="text-white font-bold text-xs line-clamp-3">
                    {story.textContent}
                  </p>
                </div>
              )}

              {/* Overlay Gradient for readability */}
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/75 pointer-events-none" />

              {/* Author Avatar Badge */}
              <div className="absolute top-2 left-2 z-10">
                <img
                  src={authorAvatar}
                  alt={author.name}
                  referrerPolicy="no-referrer"
                  className={`w-8 h-8 rounded-full object-cover border-2 shadow-sm ${
                    hasViewed ? 'border-gray-400' : 'border-[#1877F2] ring-2 ring-blue-400/50'
                  }`}
                />
              </div>

              {/* Author Name */}
              <div className="absolute bottom-1.5 inset-x-1.5 z-10">
                <p className="text-white text-[11px] font-semibold leading-tight drop-shadow truncate">
                  {author.name}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

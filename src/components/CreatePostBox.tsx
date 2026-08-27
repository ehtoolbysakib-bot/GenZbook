import React, { useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Image as ImageIcon, Smile, Video } from 'lucide-react';
import { getUserAvatar } from '../utils/avatars';

export const CreatePostBox: React.FC = () => {
  const { currentUser, setIsCreatePostOpen, t } = useApp();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const userAvatar = currentUser ? getUserAvatar(currentUser.avatar, currentUser.gender) : '';

  const handlePhotoClick = () => {
    setIsCreatePostOpen(true);
  };

  return (
    <div className="bg-white dark:bg-[#242526] p-3 border-y sm:border sm:rounded-xl border-gray-200 dark:border-gray-700/60 shadow-xs mb-2.5">
      {/* Top row with avatar and input trigger */}
      <div className="flex items-center gap-2.5 pb-2.5 border-b border-gray-100 dark:border-gray-800">
        <img
          src={userAvatar}
          alt={currentUser?.name || 'User'}
          referrerPolicy="no-referrer"
          className="w-10 h-10 rounded-full object-cover border border-gray-200 dark:border-gray-700 shrink-0 bg-gray-100 dark:bg-gray-800"
        />
        <button
          onClick={() => setIsCreatePostOpen(true)}
          className="flex-1 text-left px-3.5 py-2.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-xs sm:text-sm hover:bg-gray-200 dark:hover:bg-gray-700/80 transition-colors truncate"
        >
          {t('whatsOnYourMind')}
        </button>
      </div>

      {/* Bottom row quick shortcuts */}
      <div className="flex items-center justify-around pt-2">
        <button
          onClick={handlePhotoClick}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-xs font-semibold text-gray-600 dark:text-gray-300 transition-colors"
        >
          <ImageIcon size={18} className="text-emerald-500" />
          <span>ছবি / ফটো (Gallery)</span>
        </button>
        <button
          onClick={() => setIsCreatePostOpen(true)}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-xs font-semibold text-gray-600 dark:text-gray-300 transition-colors"
        >
          <Smile size={18} className="text-amber-500" />
          <span>{t('feeling')}</span>
        </button>
      </div>
    </div>
  );
};

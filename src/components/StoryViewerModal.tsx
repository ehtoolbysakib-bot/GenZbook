import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { X, ChevronLeft, ChevronRight, Send, Heart, Trash2, Eye } from 'lucide-react';
import { getUserAvatar } from '../utils/avatars';

export const StoryViewerModal: React.FC = () => {
  const { 
    stories, 
    users, 
    currentUser, 
    activeStoryViewerIndex, 
    setActiveStoryViewerIndex,
    viewStory,
    deleteStory,
    sendMessage
  } = useApp();

  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [replyText, setReplyText] = useState('');

  const currentStory = activeStoryViewerIndex !== null ? stories[activeStoryViewerIndex] : null;
  const author = currentStory ? users.find(u => u.id === currentStory.authorId) : null;

  // Mark story as viewed
  useEffect(() => {
    if (currentStory) {
      viewStory(currentStory.id);
      setProgress(0);
    }
  }, [activeStoryViewerIndex, currentStory?.id]);

  // Story Timer
  useEffect(() => {
    if (!currentStory || isPaused) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          // Go to next story or close
          if (activeStoryViewerIndex !== null && activeStoryViewerIndex < stories.length - 1) {
            setActiveStoryViewerIndex(activeStoryViewerIndex + 1);
            return 0;
          } else {
            setActiveStoryViewerIndex(null);
            return 0;
          }
        }
        return prev + 2;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [activeStoryViewerIndex, stories.length, isPaused, currentStory]);

  if (activeStoryViewerIndex === null || !currentStory || !author) return null;

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeStoryViewerIndex > 0) {
      setActiveStoryViewerIndex(activeStoryViewerIndex - 1);
    }
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeStoryViewerIndex < stories.length - 1) {
      setActiveStoryViewerIndex(activeStoryViewerIndex + 1);
    } else {
      setActiveStoryViewerIndex(null);
    }
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !author) return;
    sendMessage(author.id, `Replied to your story: "${replyText.trim()}"`);
    setReplyText('');
  };

  const handleQuickReaction = (emoji: string) => {
    if (!author) return;
    sendMessage(author.id, `Reacted ${emoji} to your story`);
  };

  const isOwnerOrAdmin = currentUser.id === currentStory.authorId || currentUser.role === 'admin';

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-0 md:p-4 select-none"
      onMouseDown={() => setIsPaused(true)}
      onMouseUp={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      {/* Story container */}
      <div className="relative w-full h-full md:max-w-sm md:h-[90vh] md:rounded-2xl overflow-hidden bg-gray-900 flex flex-col justify-between shadow-2xl">
        {/* Top Header & Progress bars */}
        <div className="absolute top-0 inset-x-0 z-20 p-3 bg-gradient-to-b from-black/80 via-black/40 to-transparent">
          {/* Progress Indicators */}
          <div className="flex gap-1 mb-2">
            {stories.map((s, idx) => (
              <div key={s.id} className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white transition-all duration-100 ease-linear"
                  style={{
                    width: idx < activeStoryViewerIndex ? '100%' : idx === activeStoryViewerIndex ? `${progress}%` : '0%'
                  }}
                />
              </div>
            ))}
          </div>

          {/* Author info & controls */}
          <div className="flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <img
                src={getUserAvatar(author.avatar, author.gender)}
                alt={author.name}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full border border-white object-cover bg-gray-800"
              />
              <div>
                <p className="text-xs font-bold leading-tight flex items-center gap-1">
                  {author.name}
                  {author.isVerified && <span className="text-blue-400">✓</span>}
                </p>
                <p className="text-[10px] text-gray-300">Active Story</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isOwnerOrAdmin && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteStory(currentStory.id);
                    setActiveStoryViewerIndex(null);
                  }}
                  className="p-1.5 rounded-full bg-black/40 text-red-400 hover:text-red-300"
                  title="Delete Story"
                >
                  <Trash2 size={16} />
                </button>
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveStoryViewerIndex(null);
                }}
                className="p-1.5 rounded-full bg-black/40 text-white hover:bg-black/60"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Story Body */}
        <div className="w-full h-full flex items-center justify-center relative">
          {currentStory.mediaType === 'image' && currentStory.mediaUrl ? (
            <div className="w-full h-full relative">
              <img
                src={currentStory.mediaUrl}
                alt="Story"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              {currentStory.textContent && (
                <div className="absolute bottom-24 inset-x-4 bg-black/60 backdrop-blur-md p-3 rounded-lg text-white text-center font-medium text-sm">
                  {currentStory.textContent}
                </div>
              )}
            </div>
          ) : (
            <div className={`w-full h-full bg-gradient-to-tr ${currentStory.bgColor || 'from-blue-600 to-indigo-600'} flex items-center justify-center p-6 text-center`}>
              <p className="text-white font-bold text-xl md:text-2xl drop-shadow-md break-words">
                {currentStory.textContent}
              </p>
            </div>
          )}

          {/* Nav tap areas */}
          <button
            onClick={handlePrev}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center z-10"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center z-10"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Bottom Reaction & Reply bar */}
        <div className="absolute bottom-0 inset-x-0 z-20 p-3 bg-gradient-to-t from-black/90 via-black/50 to-transparent">
          {/* Quick Reaction Emojis */}
          <div className="flex items-center justify-around mb-2">
            {['❤️', '🔥', '😂', '😮', '😢', '👏'].map((emoji) => (
              <button
                key={emoji}
                onClick={(e) => {
                  e.stopPropagation();
                  handleQuickReaction(emoji);
                }}
                className="text-xl hover:scale-125 active:scale-95 transition-transform"
              >
                {emoji}
              </button>
            ))}
          </div>

          {/* Reply input */}
          <form onSubmit={handleSendReply} className="flex items-center gap-2">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={`Send message to ${author.name}...`}
              className="flex-1 px-3 py-1.5 rounded-full bg-white/20 text-white text-xs placeholder-gray-300 border border-white/30 focus:outline-hidden focus:bg-white/30"
              onClick={(e) => e.stopPropagation()}
            />
            <button
              type="submit"
              onClick={(e) => e.stopPropagation()}
              className="w-8 h-8 rounded-full bg-[#1877F2] text-white flex items-center justify-center hover:bg-blue-600 shrink-0"
            >
              <Send size={14} />
            </button>
          </form>

          {/* Viewers indicator for story owner */}
          {currentUser.id === currentStory.authorId && (
            <div className="mt-2 text-[10px] text-gray-300 flex items-center justify-center gap-1 font-semibold">
              <Eye size={12} /> {currentStory.viewers.length} views
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

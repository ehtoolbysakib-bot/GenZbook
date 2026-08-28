import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Play, Pause, Volume2, VolumeX, ThumbsUp, MessageSquare, Share2, Eye } from 'lucide-react';

const WATCH_VIDEOS = [
  {
    id: 'v1',
    channelName: 'Discovery Bangladesh',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    title: 'The mesmerizing sunsets and tea gardens of Sylhet, Bangladesh 🍃🌅',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-tree-branches-in-the-breeze-1188-large.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80',
    views: '124K',
    likes: 3420,
    comments: 412
  },
  {
    id: 'v2',
    channelName: 'Tech & Code BD',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    title: 'Web development setup and tips for fast loading applications in 2026 💻⚡',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-hands-typing-on-a-laptop-keyboard-4131-large.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80',
    views: '89K',
    likes: 2150,
    comments: 204
  }
];

export const WatchTab: React.FC = () => {
  const { t } = useApp();
  const [playingId, setPlayingId] = useState<string | null>(WATCH_VIDEOS[0].id);
  const [isMuted, setIsMuted] = useState(true);
  const [likedVideos, setLikedVideos] = useState<Record<string, boolean>>({});

  const togglePlay = (id: string) => {
    setPlayingId(playingId === id ? null : id);
  };

  const toggleLike = (id: string) => {
    setLikedVideos(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="w-full bg-white dark:bg-[#242526] divide-y divide-gray-200 dark:divide-gray-700/80">
      {/* Header */}
      <div className="p-3.5 bg-white dark:bg-[#242526] flex items-center justify-between">
        <h2 className="font-bold text-base text-gray-900 dark:text-white flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping inline-block" />
          ভিডিও ও ওয়াচ (Watch)
        </h2>
        <span className="text-xs text-gray-500">Auto-optimized for Lite</span>
      </div>

      {/* Video Feed */}
      <div className="divide-y divide-gray-200 dark:divide-gray-700/80">
        {WATCH_VIDEOS.map((video) => {
          const isPlaying = playingId === video.id;
          const isLiked = likedVideos[video.id];

          return (
            <div key={video.id} className="bg-white dark:bg-[#242526]">
              {/* Channel Info */}
              <div className="p-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <img
                    src={video.avatar}
                    alt={video.channelName}
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-full object-cover border border-gray-300"
                  />
                  <div>
                    <p className="font-bold text-xs sm:text-sm text-gray-900 dark:text-white flex items-center gap-1">
                      {video.channelName}
                      <span className="text-[#1877F2] text-xs">✓</span>
                    </p>
                    <p className="text-[11px] text-gray-500 flex items-center gap-1">
                      <Eye size={12} /> {video.views} views
                    </p>
                  </div>
                </div>
                <button className="text-xs font-semibold px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-[#1877F2] dark:text-blue-400 rounded-full hover:bg-blue-100">
                  Follow
                </button>
              </div>

              {/* Title */}
              <p className="px-3 pb-2 text-xs sm:text-sm text-gray-800 dark:text-gray-200">
                {video.title}
              </p>

              {/* Video Player Box */}
              <div className="relative bg-black aspect-video flex items-center justify-center group overflow-hidden">
                {isPlaying ? (
                  <video
                    src={video.videoUrl}
                    poster={video.thumbnail}
                    autoPlay
                    loop
                    muted={isMuted}
                    playsInline
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-90"
                  />
                )}

                {/* Play / Pause Center Overlay */}
                <button
                  onClick={() => togglePlay(video.id)}
                  className={`absolute w-12 h-12 rounded-full bg-black/60 text-white flex items-center justify-center transition-all ${
                    isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-90'
                  }`}
                >
                  {isPlaying ? <Pause size={22} /> : <Play size={22} className="ml-1" />}
                </button>

                {/* Mute toggle button */}
                {isPlaying && (
                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    className="absolute bottom-3 right-3 p-2 rounded-full bg-black/60 text-white hover:bg-black/80"
                  >
                    {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  </button>
                )}
              </div>

              {/* Actions Bottom Bar */}
              <div className="px-2 py-1.5 flex items-center justify-around border-t border-gray-100 dark:border-gray-800 text-xs font-semibold">
                <button
                  onClick={() => toggleLike(video.id)}
                  className={`flex-1 py-1.5 rounded flex items-center justify-center gap-1.5 ${
                    isLiked ? 'text-[#1877F2]' : 'text-gray-600 dark:text-gray-300'
                  }`}
                >
                  <ThumbsUp size={16} />
                  <span>{video.likes + (isLiked ? 1 : 0)}</span>
                </button>
                <button className="flex-1 py-1.5 rounded flex items-center justify-center gap-1.5 text-gray-600 dark:text-gray-300">
                  <MessageSquare size={16} />
                  <span>{video.comments}</span>
                </button>
                <button className="flex-1 py-1.5 rounded flex items-center justify-center gap-1.5 text-gray-600 dark:text-gray-300">
                  <Share2 size={16} />
                  <span>{t('share')}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

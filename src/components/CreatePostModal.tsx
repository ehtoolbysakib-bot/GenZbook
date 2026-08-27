import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { X, Image as ImageIcon, Smile, Globe, Users, Lock, Palette, Send, Upload } from 'lucide-react';
import { getUserAvatar } from '../utils/avatars';

const STATUS_BACKGROUNDS = [
  { id: 'none', label: 'None', class: '' },
  { id: 'bg1', label: 'Sunset', class: 'from-amber-500 via-rose-500 to-red-500 text-white font-bold' },
  { id: 'bg2', label: 'Ocean', class: 'from-blue-600 via-cyan-600 to-teal-500 text-white font-bold' },
  { id: 'bg3', label: 'Purple', class: 'from-purple-700 via-indigo-600 to-blue-700 text-white font-bold' },
  { id: 'bg4', label: 'Emerald', class: 'from-emerald-600 to-teal-800 text-white font-bold' },
  { id: 'bg5', label: 'Rose', class: 'from-pink-500 via-rose-600 to-purple-600 text-white font-bold' },
  { id: 'bg6', label: 'Night', class: 'from-gray-900 via-slate-800 to-zinc-900 text-white font-bold' },
  { id: 'bg7', label: 'Fire', class: 'from-yellow-400 via-orange-500 to-red-600 text-white font-bold' }
];

const FEELINGS = [
  '😄 Happy', '🙏 Blessed', '🎉 Excited', '❤️ Loved', 
  '✈️ Traveling', '🍕 Eating', '☕ Relaxed', '🔥 Motivated'
];

export const CreatePostModal: React.FC = () => {
  const { 
    isCreatePostOpen, 
    setIsCreatePostOpen, 
    currentUser, 
    createPost, 
    activeGroupId,
    groups,
    t 
  } = useApp();

  const [content, setContent] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [selectedBg, setSelectedBg] = useState('');
  const [privacy, setPrivacy] = useState<'public' | 'friends' | 'only_me'>('public');
  const [selectedFeeling, setSelectedFeeling] = useState<string | null>(null);
  const [showBgPicker, setShowBgPicker] = useState(false);
  const [showFeelingsPicker, setShowFeelingsPicker] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isCreatePostOpen) return null;

  const currentGroup = activeGroupId ? groups.find(g => g.id === activeGroupId) : null;
  const userAvatar = currentUser ? getUserAvatar(currentUser.avatar, currentUser.gender) : '';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setMediaUrl(event.target.result as string);
          setSelectedBg(''); // Clear background styling if photo is added
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !mediaUrl.trim()) return;

    let finalContent = content.trim();
    if (selectedFeeling) {
      finalContent = `— is feeling ${selectedFeeling}\n\n` + finalContent;
    }

    createPost({
      content: finalContent,
      mediaUrl: mediaUrl.trim() || undefined,
      mediaType: 'image',
      backgroundStyle: selectedBg || undefined,
      privacy,
      groupId: activeGroupId || undefined
    });

    // Reset
    setContent('');
    setMediaUrl('');
    setSelectedBg('');
    setSelectedFeeling(null);
    setIsCreatePostOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-white dark:bg-[#242526] rounded-2xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700 max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700">
          <h3 className="font-bold text-base text-gray-900 dark:text-white">
            পোস্ট তৈরি করুন {currentGroup ? `in ${currentGroup.name}` : ''}
          </h3>
          <button
            onClick={() => setIsCreatePostOpen(false)}
            className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center text-gray-600 dark:text-gray-300"
          >
            <X size={18} />
          </button>
        </div>

        {/* User info & Privacy selector */}
        <div className="px-4 pt-3 flex items-center gap-3">
          <img
            src={userAvatar}
            alt={currentUser?.name}
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-full object-cover border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800"
          />
          <div>
            <div className="flex items-center gap-1">
              <span className="font-bold text-sm text-gray-900 dark:text-white">
                {currentUser?.name}
              </span>
              {selectedFeeling && (
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  is feeling {selectedFeeling}
                </span>
              )}
            </div>
            {/* Privacy Pill */}
            <div className="flex items-center gap-1 mt-0.5">
              <button
                type="button"
                onClick={() => {
                  const next: Record<string, 'public' | 'friends' | 'only_me'> = {
                    public: 'friends',
                    friends: 'only_me',
                    only_me: 'public'
                  };
                  setPrivacy(next[privacy]);
                }}
                className="inline-flex items-center gap-1 text-[11px] bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded font-medium hover:bg-gray-200"
              >
                {privacy === 'public' && <Globe size={11} />}
                {privacy === 'friends' && <Users size={11} />}
                {privacy === 'only_me' && <Lock size={11} />}
                <span>
                  {privacy === 'public' ? 'পাবলিক' : privacy === 'friends' ? 'শুধুমাত্র বন্ধুরা' : 'শুধু আমি'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Post Form */}
        <form onSubmit={handleSubmit} className="p-4 space-y-3 overflow-y-auto flex-1">
          {/* Status content area */}
          <div className="relative">
            {selectedBg ? (
              <div className={`w-full min-h-[140px] rounded-xl bg-gradient-to-tr ${selectedBg} p-4 flex items-center justify-center text-center shadow-inner`}>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={t('whatsOnYourMind')}
                  className="w-full bg-transparent text-white font-bold text-base sm:text-lg text-center outline-hidden placeholder-white/80 resize-none"
                  rows={3}
                  autoFocus
                />
              </div>
            ) : (
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={t('whatsOnYourMind')}
                className="w-full min-h-[100px] p-2 text-sm sm:text-base text-gray-900 dark:text-white bg-transparent outline-hidden resize-none placeholder-gray-500"
                autoFocus
              />
            )}
          </div>

          {/* Attached Image Preview */}
          {mediaUrl && (
            <div className="relative rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 max-h-64 bg-black">
              <img
                src={mediaUrl}
                alt="Upload preview"
                referrerPolicy="no-referrer"
                className="w-full h-full max-h-64 object-contain mx-auto"
              />
              <button
                type="button"
                onClick={() => setMediaUrl('')}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-white hover:bg-black"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* Optional Toggle Bars */}
          {showBgPicker && (
            <div className="p-2 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 flex items-center gap-2 overflow-x-auto">
              {STATUS_BACKGROUNDS.map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => {
                    setSelectedBg(bg.class);
                    if (bg.id === 'none') setShowBgPicker(false);
                  }}
                  className={`w-7 h-7 rounded-full shrink-0 border-2 transition-transform ${
                    bg.id === 'none'
                      ? 'bg-white border-gray-400'
                      : `bg-gradient-to-tr ${bg.class} border-transparent`
                  } ${selectedBg === bg.class ? 'scale-110 ring-2 ring-blue-500' : ''}`}
                  title={bg.label}
                />
              ))}
            </div>
          )}

          {showFeelingsPicker && (
            <div className="p-2 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
              {FEELINGS.map((feel) => (
                <button
                  key={feel}
                  type="button"
                  onClick={() => {
                    setSelectedFeeling(selectedFeeling === feel ? null : feel);
                    setShowFeelingsPicker(false);
                  }}
                  className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                    selectedFeeling === feel
                      ? 'bg-blue-600 text-white border-blue-600 font-bold'
                      : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 border-gray-300 dark:border-gray-600'
                  }`}
                >
                  {feel}
                </button>
              ))}
            </div>
          )}

          {/* Quick Action Toolbar & Gallery Button */}
          <div className="p-2.5 border border-gray-200 dark:border-gray-700 rounded-xl flex items-center justify-between bg-gray-50 dark:bg-gray-800/70">
            <span className="text-xs font-bold text-gray-700 dark:text-gray-300">পোস্টে যোগ করুন:</span>
            
            <div className="flex items-center gap-1">
              {/* Gallery Photo Upload Button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-300 hover:bg-emerald-100 flex items-center gap-1 text-xs font-bold transition-colors"
                title="গ্যালারি থেকে ছবি আপলোড করুন"
              >
                <ImageIcon size={17} />
                <span>ফটো/ছবি</span>
              </button>

              {/* Colorful Background */}
              <button
                type="button"
                onClick={() => setShowBgPicker(!showBgPicker)}
                className={`p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 text-purple-500 transition-colors ${
                  showBgPicker ? 'bg-purple-100 dark:bg-purple-900/40' : ''
                }`}
                title="Status Background"
              >
                <Palette size={18} />
              </button>

              {/* Feeling/Activity */}
              <button
                type="button"
                onClick={() => setShowFeelingsPicker(!showFeelingsPicker)}
                className={`p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 text-amber-500 transition-colors ${
                  showFeelingsPicker ? 'bg-amber-100 dark:bg-amber-900/40' : ''
                }`}
                title="Feeling / Activity"
              >
                <Smile size={18} />
              </button>
            </div>
          </div>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!content.trim() && !mediaUrl.trim()}
            className="w-full py-2.5 bg-[#1877F2] hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 active:scale-98"
          >
            <Send size={15} />
            <span>পোস্ট করুন</span>
          </button>
        </form>
      </div>
    </div>
  );
};

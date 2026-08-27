import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { X, Image as ImageIcon, Type, Sparkles, Upload } from 'lucide-react';

const BG_GRADIENTS = [
  'from-blue-600 to-indigo-600',
  'from-rose-500 to-pink-600',
  'from-amber-500 to-orange-600',
  'from-emerald-500 to-teal-700',
  'from-purple-600 to-violet-900',
  'from-cyan-500 to-blue-600',
];

export const CreateStoryModal: React.FC = () => {
  const { isCreateStoryOpen, setIsCreateStoryOpen, addStory, t } = useApp();
  const [storyType, setStoryType] = useState<'text' | 'image'>('text');
  const [textContent, setTextContent] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [selectedBg, setSelectedBg] = useState(BG_GRADIENTS[0]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isCreateStoryOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setMediaUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (storyType === 'text' && !textContent.trim()) return;
    if (storyType === 'image' && !mediaUrl.trim()) return;

    addStory({
      mediaType: storyType,
      textContent: textContent.trim(),
      mediaUrl: storyType === 'image' ? mediaUrl.trim() : undefined,
      bgColor: selectedBg
    });

    setTextContent('');
    setMediaUrl('');
    setIsCreateStoryOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white dark:bg-[#242526] rounded-2xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700">
          <h3 className="font-bold text-base text-gray-900 dark:text-white flex items-center gap-1.5">
            <Sparkles size={18} className="text-blue-500" />
            {t('createStory')}
          </h3>
          <button
            onClick={() => setIsCreateStoryOpen(false)}
            className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 flex items-center justify-center text-gray-600 dark:text-gray-300"
          >
            <X size={18} />
          </button>
        </div>

        {/* Story Type Selector */}
        <div className="grid grid-cols-2 p-2 bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 gap-1">
          <button
            type="button"
            onClick={() => setStoryType('text')}
            className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              storyType === 'text'
                ? 'bg-white dark:bg-[#242526] text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-gray-600 dark:text-gray-400'
            }`}
          >
            <Type size={16} /> টেক্সট স্টোরি
          </button>
          <button
            type="button"
            onClick={() => setStoryType('image')}
            className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              storyType === 'image'
                ? 'bg-white dark:bg-[#242526] text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-gray-600 dark:text-gray-400'
            }`}
          >
            <ImageIcon size={16} /> ফটো স্টোরি
          </button>
        </div>

        {/* Story Preview & Form */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {storyType === 'text' ? (
            <div>
              {/* Preview Box */}
              <div className={`w-full h-48 rounded-xl bg-gradient-to-tr ${selectedBg} p-4 flex items-center justify-center text-center shadow-inner relative overflow-hidden`}>
                <p className="text-white font-bold text-lg px-2 break-words max-h-40 overflow-y-auto">
                  {textContent || 'স্টোরির টেক্সট লিখুন...'}
                </p>
              </div>

              {/* Text Input */}
              <div className="mt-3">
                <textarea
                  value={textContent}
                  onChange={(e) => setTextContent(e.target.value)}
                  placeholder="আপনার মনের কথা লিখুন..."
                  rows={2}
                  maxLength={160}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
              </div>

              {/* Gradient Selector */}
              <div className="mt-2 flex items-center gap-2 overflow-x-auto py-1">
                {BG_GRADIENTS.map((bg, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedBg(bg)}
                    className={`w-7 h-7 rounded-full bg-gradient-to-tr ${bg} shrink-0 transition-transform ${
                      selectedBg === bg ? 'ring-2 ring-blue-500 scale-110' : 'opacity-80'
                    }`}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div>
              {/* Image Preview */}
              <div className="w-full h-48 rounded-xl bg-gray-900 overflow-hidden relative border border-gray-200 dark:border-gray-700">
                {mediaUrl ? (
                  <img
                    src={mediaUrl}
                    alt="Preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 text-xs p-4 text-center">
                    <ImageIcon size={32} className="mb-2 opacity-50" />
                    <span>গ্যালারি থেকে ছবি সিলেক্ট করুন</span>
                  </div>
                )}
              </div>

              {/* Gallery button */}
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-2.5 bg-blue-50 dark:bg-blue-900/30 text-[#1877F2] dark:text-blue-400 hover:bg-blue-100 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border border-blue-200 dark:border-blue-800"
                >
                  <Upload size={16} />
                  <span>গ্যালারি থেকে ফটো আপলোড করুন</span>
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                />
              </div>

              <div className="mt-2">
                <input
                  type="text"
                  value={textContent}
                  onChange={(e) => setTextContent(e.target.value)}
                  placeholder="ক্যাপশন যোগ করুন (ঐচ্ছিক)"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden"
                />
              </div>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={(storyType === 'text' && !textContent.trim()) || (storyType === 'image' && !mediaUrl.trim())}
            className="w-full py-2.5 bg-[#1877F2] hover:bg-blue-600 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-md transition-all active:scale-98"
          >
            স্টোরি শেয়ার করুন
          </button>
        </form>
      </div>
    </div>
  );
};

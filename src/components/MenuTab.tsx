import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Users, Moon, Sun, Wifi, 
  Globe, UserCheck, LogOut, ChevronRight, RefreshCw
} from 'lucide-react';
import { GenZbookLogo } from './GenZbookLogo';
import { getUserAvatar } from '../utils/avatars';

export const MenuTab: React.FC = () => {
  const { 
    currentUser, 
    setActiveTab, 
    setSelectedUserId, 
    darkMode, 
    setDarkMode, 
    dataSaver, 
    setDataSaver, 
    language, 
    setLanguage, 
    logoutUser,
    refreshAllData,
    t 
  } = useApp();

  const handleProfileClick = () => {
    if (currentUser) {
      setSelectedUserId(currentUser.id);
      setActiveTab('profile');
    }
  };

  const userAvatar = currentUser ? getUserAvatar(currentUser.avatar, currentUser.gender) : '';

  return (
    <div className="w-full bg-white dark:bg-[#242526] divide-y divide-gray-200 dark:divide-gray-700/80">
      {/* Profile Header Shortcut */}
      {currentUser && (
        <div 
          onClick={handleProfileClick}
          className="p-3.5 sm:px-4 flex items-center justify-between cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <img
              src={userAvatar}
              alt={currentUser.name}
              referrerPolicy="no-referrer"
              className="w-13 h-13 rounded-full object-cover border border-gray-300 dark:border-gray-600 bg-gray-100"
            />
            <div>
              <h2 className="font-bold text-base text-gray-900 dark:text-white flex items-center gap-1.5">
                <span>{currentUser.name}</span>
                {currentUser.isVerified && <span className="text-blue-500 text-xs font-black">✓</span>}
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">@{currentUser.username} • প্রোফাইল দেখুন</p>
            </div>
          </div>
          <ChevronRight size={18} className="text-gray-400" />
        </div>
      )}

      {/* Quick Shortcuts Grid */}
      <div className="p-3.5 sm:px-4 space-y-2.5">
        <h3 className="font-bold text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          সকল মেনু ও শর্টকাট
        </h3>

        <div className="grid grid-cols-2 gap-2">
          {/* Friends */}
          <button
            onClick={() => setActiveTab('friends')}
            className="p-3 bg-gray-50 dark:bg-gray-800/70 rounded-xl flex items-center gap-2.5 text-left hover:bg-gray-100 dark:hover:bg-gray-700/80 transition-colors border border-gray-100 dark:border-gray-700/60"
          >
            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/40 text-[#1877F2] flex items-center justify-center shrink-0">
              <UserCheck size={18} />
            </div>
            <div>
              <p className="font-bold text-xs text-gray-900 dark:text-white">{t('friends')}</p>
              <p className="text-[10px] text-gray-500">অনুরোধ ও ফ্রেন্ডস</p>
            </div>
          </button>

          {/* Groups */}
          <button
            onClick={() => setActiveTab('groups')}
            className="p-3 bg-gray-50 dark:bg-gray-800/70 rounded-xl flex items-center gap-2.5 text-left hover:bg-gray-100 dark:hover:bg-gray-700/80 transition-colors border border-gray-100 dark:border-gray-700/60"
          >
            <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 flex items-center justify-center shrink-0">
              <Users size={18} />
            </div>
            <div>
              <p className="font-bold text-xs text-gray-900 dark:text-white">{t('groups')}</p>
              <p className="text-[10px] text-gray-500">কমিউনিটি ও গ্রুপ</p>
            </div>
          </button>
        </div>
      </div>

      {/* Preferences & Settings */}
      <div className="p-3.5 sm:px-4 space-y-3">
        <h3 className="font-bold text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          {t('settings')} ও পছন্দসমূহ
        </h3>

        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {/* Dark Mode Toggle */}
          <div className="py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {darkMode ? <Moon size={18} className="text-blue-400" /> : <Sun size={18} className="text-amber-500" />}
              <div>
                <p className="font-bold text-xs text-gray-900 dark:text-white">{t('darkMode')}</p>
                <p className="text-[10px] text-gray-500">GenZbook ডার্ক থিম</p>
              </div>
            </div>
            <button
              onClick={() => setDarkMode(prev => !prev)}
              className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                darkMode ? 'bg-[#1877F2]' : 'bg-gray-300'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white transition-transform ${darkMode ? 'translate-x-5' : ''}`} />
            </button>
          </div>

          {/* Data Saver Mode */}
          <div className="py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Wifi size={18} className="text-emerald-500" />
              <div>
                <p className="font-bold text-xs text-gray-900 dark:text-white">{t('dataSaver')}</p>
                <p className="text-[10px] text-gray-500">কম ডাটা খরচের জন্য লাইট মোড</p>
              </div>
            </div>
            <button
              onClick={() => setDataSaver(prev => !prev)}
              className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                dataSaver ? 'bg-emerald-500' : 'bg-gray-300'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white transition-transform ${dataSaver ? 'translate-x-5' : ''}`} />
            </button>
          </div>

          {/* Language Selector */}
          <div className="py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Globe size={18} className="text-[#1877F2]" />
              <div>
                <p className="font-bold text-xs text-gray-900 dark:text-white">{t('language')}</p>
                <p className="text-[10px] text-gray-500">বাংলা (Bangla) / English</p>
              </div>
            </div>
            <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
              <button
                onClick={() => setLanguage('bn')}
                className={`px-2.5 py-1 rounded text-xs font-bold ${
                  language === 'bn' ? 'bg-[#1877F2] text-white' : 'text-gray-600 dark:text-gray-400'
                }`}
              >
                বাংলা
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 rounded text-xs font-bold ${
                  language === 'en' ? 'bg-[#1877F2] text-white' : 'text-gray-600 dark:text-gray-400'
                }`}
              >
                English
              </button>
            </div>
          </div>

          {/* Refresh Live Data */}
          <div className="py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <RefreshCw size={18} className="text-[#1877F2]" />
              <div>
                <p className="font-bold text-xs text-gray-900 dark:text-white">ডাটা সিঙ্ক রিফ্রেশ</p>
                <p className="text-[10px] text-gray-500">MongoDB থেকে লাইভ আপডেট আনুন</p>
              </div>
            </div>
            <button
              onClick={() => refreshAllData()}
              className="px-3 py-1.5 text-xs font-bold bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 rounded-lg hover:bg-blue-100"
            >
              সিঙ্ক করুন
            </button>
          </div>

          {/* Logout Button */}
          <div className="pt-3">
            <button
              onClick={logoutUser}
              className="w-full py-2.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/30 dark:hover:bg-red-900/40 text-red-600 dark:text-red-300 font-bold rounded-xl flex items-center justify-center gap-2 text-xs transition-colors"
            >
              <LogOut size={16} />
              <span>লগআউট করুন ({currentUser?.name})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="text-center py-6 text-xs text-gray-400 flex flex-col items-center gap-1.5">
        <GenZbookLogo size="sm" />
        <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">GenZbook • Ultra-Lite Fast Social</p>
      </div>
    </div>
  );
};

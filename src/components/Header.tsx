import React from 'react';
import { useApp } from '../context/AppContext';
import { Search, Moon, Sun, Globe, Wifi } from 'lucide-react';
import { GenZbookLogo } from './GenZbookLogo';

export const Header: React.FC = () => {
  const { 
    setActiveTab, 
    language, 
    setLanguage, 
    darkMode, 
    setDarkMode, 
    dataSaver, 
    setIsSearchOpen
  } = useApp();

  return (
    <header className="sticky top-0 z-40 w-full bg-[#1877F2] dark:bg-[#242526] text-white shadow-xs select-none transition-colors">
      {/* Main Bar */}
      <div className="max-w-4xl mx-auto px-3 h-12 flex items-center justify-between gap-2">
        {/* Left: Branding & Data Saver Indicator */}
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setActiveTab('feed')}
            className="hover:opacity-90 active:scale-95 transition-transform flex items-center"
            title="GenZbook Feed"
          >
            <GenZbookLogo size="sm" inverted={true} />
          </button>

          {dataSaver && (
            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] bg-white/20 text-white border border-white/30 px-1.5 py-0.5 rounded-full font-medium">
              <Wifi size={10} /> Lite
            </span>
          )}
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Live Search Button */}
          <button
            onClick={() => setIsSearchOpen(true)}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 active:bg-white/30 flex items-center justify-center text-white transition-colors"
            title="Search"
            aria-label="Search"
          >
            <Search size={17} />
          </button>

          {/* Language Switcher Button (BN / EN) */}
          <button
            onClick={() => setLanguage(language === 'bn' ? 'en' : 'bn')}
            className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center gap-1 transition-colors"
            title="Toggle Language"
          >
            <Globe size={12} />
            <span>{language === 'bn' ? 'বাং' : 'EN'}</span>
          </button>

          {/* Dark Mode Toggle */}
          <button
            onClick={() => setDarkMode(prev => !prev)}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors"
            title="Toggle Dark Mode"
            aria-label="Toggle Dark Mode"
          >
            {darkMode ? <Sun size={16} className="text-amber-300" /> : <Moon size={16} />}
          </button>
        </div>
      </div>
    </header>
  );
};

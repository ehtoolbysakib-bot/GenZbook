import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, Lock, ArrowLeft, KeyRound, AlertCircle, Sparkles } from 'lucide-react';
import { GenZbookLogo } from './GenZbookLogo';
import confetti from 'canvas-confetti';

export const AdminLogin: React.FC = () => {
  const { adminLogin, setActiveTab, t } = useApp();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('অনুগ্রহ করে অ্যাডমিন পাসওয়ার্ড দিন।');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const success = await adminLogin(password);
      if (success) {
        try {
          confetti({ particleCount: 50, spread: 70 });
        } catch {}
      }
    } catch (err: any) {
      setError(err.message || 'ভুল অ্যাডমিন পাসওয়ার্ড! প্রবেশাধিকার প্রত্যাখ্যাত।');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-3">
      <div className="w-full max-w-md bg-white dark:bg-[#242526] rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 p-6 text-white text-center relative flex flex-col items-center">
          <div className="mb-3">
            <GenZbookLogo size="lg" inverted={true} />
          </div>
          <h2 className="text-sm font-bold tracking-tight text-blue-100 flex items-center justify-center gap-1.5">
            <ShieldCheck size={16} className="text-amber-300" /> Master Admin Console
          </h2>
          <p className="text-[11px] text-blue-200 mt-1">
            সেন্ট্রাল অ্যাডমিন কন্ট্রোল প্যানেল লগইন
          </p>
          <span className="inline-block mt-2.5 bg-amber-400 text-gray-900 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            Protected Zone (/admin)
          </span>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-300 rounded-xl flex items-center gap-2 font-semibold">
              <AlertCircle size={16} className="shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                অ্যাডমিন পাসওয়ার্ড (Admin Master Password)
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  required
                  autoFocus
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="পাসওয়ার্ড দিন..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden focus:ring-2 focus:ring-[#1877F2] text-sm"
                />
              </div>
              <p className="text-[11px] text-gray-400 mt-1">
                অ্যাডমিন প্যানেল আনলক করতে সিকিউরিটি পাসওয়ার্ড ইনপুট করুন।
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 bg-[#1877F2] hover:bg-blue-600 active:scale-[0.99] text-white font-bold rounded-xl shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-50 text-sm"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <KeyRound size={16} />
                  <span>অ্যাডমিন প্যানেলে প্রবেশ করুন</span>
                </>
              )}
            </button>
          </form>

          <div className="pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
            <button
              onClick={() => setActiveTab('feed')}
              className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white flex items-center gap-1 font-semibold"
            >
              <ArrowLeft size={13} /> মূল ওয়েবসাইটে ফিরে যান
            </button>
            <span className="text-[10px] text-gray-400">GenZbook Security v2.0</span>
          </div>
        </div>
      </div>
    </div>
  );
};

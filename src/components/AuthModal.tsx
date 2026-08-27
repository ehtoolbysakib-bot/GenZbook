import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Lock, Mail, User as UserIcon, LogIn, UserPlus, Calendar, AtSign } from 'lucide-react';
import { GenZbookLogo } from './GenZbookLogo';

export const AuthModal: React.FC = () => {
  const { 
    isAuthModalOpen, 
    setIsAuthModalOpen, 
    loginUser, 
    registerUser,
    t 
  } = useApp();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  
  // Login
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
  const [birthDay, setBirthDay] = useState('1');
  const [birthMonth, setBirthMonth] = useState('1');
  const [birthYear, setBirthYear] = useState('2000');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const days = Array.from({ length: 31 }, (_, i) => String(i + 1));
  const months = [
    { value: '1', name: 'Jan' },
    { value: '2', name: 'Feb' },
    { value: '3', name: 'Mar' },
    { value: '4', name: 'Apr' },
    { value: '5', name: 'May' },
    { value: '6', name: 'Jun' },
    { value: '7', name: 'Jul' },
    { value: '8', name: 'Aug' },
    { value: '9', name: 'Sep' },
    { value: '10', name: 'Oct' },
    { value: '11', name: 'Nov' },
    { value: '12', name: 'Dec' },
  ];
  const years = Array.from({ length: 90 }, (_, i) => String(2026 - 13 - i));

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (mode === 'login') {
        await loginUser(email, password);
        setIsAuthModalOpen(false);
      } else {
        if (!fullName.trim() || !username.trim() || !regEmail.trim() || !regPassword.trim()) {
          setError('সকল ঘর সঠিকভাবে পূরণ করুন');
          return;
        }
        if (regPassword.length < 6) {
          setError('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে');
          return;
        }
        const dob = `${birthYear}-${birthMonth.padStart(2, '0')}-${birthDay.padStart(2, '0')}`;
        await registerUser({
          name: fullName.trim(),
          username: username.trim().toLowerCase().replace(/[^a-z0-9_.]/g, ''),
          gender,
          dob,
          email: regEmail.trim().toLowerCase(),
          password: regPassword
        });
        setIsAuthModalOpen(false);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-sm bg-white dark:bg-[#242526] rounded-2xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <GenZbookLogo size="sm" />
          <button
            onClick={() => setIsAuthModalOpen(false)}
            className="w-7 h-7 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 flex items-center justify-center text-gray-600 dark:text-gray-300"
          >
            <X size={16} />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-4 space-y-3.5 text-xs overflow-y-auto">
          {error && (
            <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 text-red-600 text-center font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'register' ? (
              <>
                <div>
                  <label className="font-semibold text-gray-700 dark:text-gray-300">পূর্ণ নাম (Full Name)</label>
                  <div className="relative mt-1">
                    <UserIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="যেমন: সাকিব হোসাইন"
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden focus:ring-2 focus:ring-[#1877F2]"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-gray-700 dark:text-gray-300">ইউজারনেম (Username)</label>
                  <div className="relative mt-1">
                    <AtSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_.]/g, ''))}
                      placeholder="sakib12"
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden focus:ring-2 focus:ring-[#1877F2]"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-gray-700 dark:text-gray-300">জেন্ডার (Gender)</label>
                  <div className="grid grid-cols-3 gap-1.5 mt-1">
                    {(['male', 'female', 'other'] as const).map(g => (
                      <label key={g} className={`flex items-center justify-center p-1.5 rounded-lg border cursor-pointer text-[11px] font-medium ${
                        gender === g ? 'border-[#1877F2] bg-blue-50 text-[#1877F2]' : 'border-gray-300 dark:border-gray-700'
                      }`}>
                        <input
                          type="radio"
                          name="m_gender"
                          value={g}
                          checked={gender === g}
                          onChange={() => setGender(g)}
                          className="sr-only"
                        />
                        <span>{g === 'male' ? 'পুরুষ' : g === 'female' ? 'মহিলা' : 'অন্যান্য'}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                    <Calendar size={12} />
                    <span>জন্ম তারিখ (Date of Birth)</span>
                  </label>
                  <div className="grid grid-cols-3 gap-1.5 mt-1">
                    <select value={birthDay} onChange={e => setBirthDay(e.target.value)} className="p-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-xs">
                      {days.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <select value={birthMonth} onChange={e => setBirthMonth(e.target.value)} className="p-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-xs">
                      {months.map(m => <option key={m.value} value={m.value}>{m.name}</option>)}
                    </select>
                    <select value={birthYear} onChange={e => setBirthYear(e.target.value)} className="p-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-xs">
                      {years.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-gray-700 dark:text-gray-300">ইমেইল বা ফোন (Email)</label>
                  <div className="relative mt-1">
                    <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="user@gmail.com"
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden focus:ring-2 focus:ring-[#1877F2]"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-gray-700 dark:text-gray-300">পাসওয়ার্ড (Password)</label>
                  <div className="relative mt-1">
                    <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="password"
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden focus:ring-2 focus:ring-[#1877F2]"
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="font-semibold text-gray-700 dark:text-gray-300">ইমেইল বা ইউজারনেম (Email or Username)</label>
                  <div className="relative mt-1">
                    <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="user@gmail.com"
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden focus:ring-2 focus:ring-[#1877F2]"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-gray-700 dark:text-gray-300">পাসওয়ার্ড (Password)</label>
                  <div className="relative mt-1">
                    <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden focus:ring-2 focus:ring-[#1877F2]"
                    />
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 bg-[#1877F2] text-white font-bold rounded-xl hover:bg-blue-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5 mt-2"
            >
              {isLoading ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : mode === 'login' ? (
                <>
                  <LogIn size={15} />
                  <span>{t('login')}</span>
                </>
              ) : (
                <>
                  <UserPlus size={15} />
                  <span>{t('register')}</span>
                </>
              )}
            </button>
          </form>

          <div className="text-center pt-2 border-t border-gray-100 dark:border-gray-800">
            <button
              type="button"
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
              className="text-[#1877F2] dark:text-blue-400 font-semibold hover:underline"
            >
              {mode === 'login' ? 'অ্যাকাউন্ট নেই? সাইন আপ করুন' : 'অ্যাকাউন্ট আছে? লগইন করুন'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

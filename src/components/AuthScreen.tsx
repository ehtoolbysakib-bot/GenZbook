import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Lock, Mail, User as UserIcon, LogIn, UserPlus, AlertCircle, Globe, Calendar, AtSign } from 'lucide-react';
import { GenZbookLogo } from './GenZbookLogo';
import confetti from 'canvas-confetti';

export const AuthScreen: React.FC = () => {
  const { loginUser, registerUser, language, setLanguage } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  
  // Login fields
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  // Registration fields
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
    { value: '1', name: 'Jan (জানুয়ারি)' },
    { value: '2', name: 'Feb (ফেব্রুয়ারি)' },
    { value: '3', name: 'Mar (মার্চ)' },
    { value: '4', name: 'Apr (এপ্রিল)' },
    { value: '5', name: 'May (মে)' },
    { value: '6', name: 'Jun (জুন)' },
    { value: '7', name: 'Jul (জুলাই)' },
    { value: '8', name: 'Aug (আগস্ট)' },
    { value: '9', name: 'Sep (সেপ্টেম্বর)' },
    { value: '10', name: 'Oct (অক্টোবর)' },
    { value: '11', name: 'Nov (নভেম্বর)' },
    { value: '12', name: 'Dec (ডিসেম্বর)' },
  ];
  const currentYear = 2026;
  const years = Array.from({ length: 90 }, (_, i) => String(currentYear - 13 - i));

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (!loginIdentifier.trim() || !loginPassword.trim()) {
        throw new Error('ইমেইল/ইউজারনেম এবং পাসওয়ার্ড দিন');
      }
      await loginUser(loginIdentifier, loginPassword);
      try {
        confetti({ particleCount: 50, spread: 70 });
      } catch {}
    } catch (err: any) {
      setError(err.message || 'লগইন ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (!fullName.trim()) throw new Error('আপনার পূর্ণ নাম দিন');
      if (!username.trim()) throw new Error('ইউজারনেম দিন (যেমন: sakib12)');
      if (!regEmail.trim()) throw new Error('ইমেইল বা মোবাইল নম্বর দিন');
      if (!regPassword.trim()) throw new Error('পাসওয়ার্ড দিন');
      if (regPassword.length < 6) throw new Error('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে');

      const dob = `${birthYear}-${birthMonth.padStart(2, '0')}-${birthDay.padStart(2, '0')}`;

      await registerUser({
        name: fullName.trim(),
        username: username.trim().toLowerCase().replace(/[^a-z0-9_.]/g, ''),
        gender,
        dob,
        email: regEmail.trim().toLowerCase(),
        password: regPassword
      });

      try {
        confetti({ particleCount: 60, spread: 80 });
      } catch {}
    } catch (err: any) {
      setError(err.message || 'নিবন্ধন ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] dark:bg-[#18191A] flex flex-col justify-between selection:bg-blue-200">
      {/* Top Language Bar */}
      <div className="bg-white dark:bg-[#242526] border-b border-gray-200 dark:border-gray-800 px-4 py-2 flex items-center justify-between text-xs">
        <GenZbookLogo size="sm" />

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-gray-500">
            <Globe size={13} />
            <button
              onClick={() => setLanguage(language === 'bn' ? 'en' : 'bn')}
              className="hover:text-blue-600 font-bold text-xs"
            >
              {language === 'bn' ? 'English' : 'বাংলা'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 flex items-center justify-center p-3 sm:p-4 my-4">
        <div className="w-full max-w-md">
          {/* Brand Header */}
          <div className="text-center mb-5 flex flex-col items-center">
            <GenZbookLogo size="xl" className="justify-center" />
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-2 font-medium">
              দ্রুত, হালকা এবং আসল সোশ্যাল মিডিয়া প্ল্যাটফর্ম
            </p>
          </div>

          {/* Auth Card */}
          <div className="bg-white dark:bg-[#242526] rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700/80 overflow-hidden">
            {/* Mode Switch Tabs */}
            <div className="flex border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
              <button
                type="button"
                onClick={() => { setMode('login'); setError(''); }}
                className={`flex-1 py-3 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all ${
                  mode === 'login'
                    ? 'bg-white dark:bg-[#242526] text-[#1877F2] border-b-2 border-[#1877F2]'
                    : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <LogIn size={16} />
                <span>লগইন করুন</span>
              </button>
              <button
                type="button"
                onClick={() => { setMode('register'); setError(''); }}
                className={`flex-1 py-3 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all ${
                  mode === 'register'
                    ? 'bg-white dark:bg-[#242526] text-[#1877F2] border-b-2 border-[#1877F2]'
                    : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <UserPlus size={16} />
                <span>নতুন অ্যাকাউন্ট</span>
              </button>
            </div>

            {/* Content Form */}
            <div className="p-5 sm:p-6 space-y-4">
              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-300 rounded-xl flex items-center gap-2 text-xs font-semibold">
                  <AlertCircle size={15} className="shrink-0 text-red-500" />
                  <span>{error}</span>
                </div>
              )}

              {mode === 'login' ? (
                /* LOGIN FORM */
                <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                      ইমেইল বা ইউজারনেম (Email or Username)
                    </label>
                    <div className="relative">
                      <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        required
                        value={loginIdentifier}
                        onChange={(e) => setLoginIdentifier(e.target.value)}
                        placeholder="আপনার ইমেইল বা ইউজারনেম"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden focus:ring-2 focus:ring-[#1877F2] text-xs sm:text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                      পাসওয়ার্ড (Password)
                    </label>
                    <div className="relative">
                      <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="password"
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden focus:ring-2 focus:ring-[#1877F2] text-xs sm:text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-2.5 bg-[#1877F2] hover:bg-blue-600 text-white font-bold rounded-xl shadow-md active:scale-98 transition-all disabled:opacity-50 text-xs sm:text-sm flex items-center justify-center gap-2 mt-2"
                  >
                    {isLoading ? (
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <LogIn size={16} />
                        <span>লগইন করুন</span>
                      </>
                    )}
                  </button>

                  <div className="text-center pt-2">
                    <button
                      type="button"
                      onClick={() => setMode('register')}
                      className="text-xs text-[#1877F2] dark:text-blue-400 font-bold hover:underline"
                    >
                      নতুন অ্যাকাউন্ট খুলতে চান? এখানে ক্লিক করুন
                    </button>
                  </div>
                </form>
              ) : (
                /* REGISTRATION FORM - All required fields */
                <form onSubmit={handleRegisterSubmit} className="space-y-3">
                  {/* Full Name */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                      ফুল নাম (Full Name) <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <UserIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="যেমন: সাকিব হোসাইন"
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden focus:ring-2 focus:ring-[#1877F2] text-xs sm:text-sm"
                      />
                    </div>
                  </div>

                  {/* Username */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                      ইউজারনেম (Username) <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <AtSign size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_.]/g, ''))}
                        placeholder="যেমন: sakib12"
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden focus:ring-2 focus:ring-[#1877F2] text-xs sm:text-sm"
                      />
                    </div>
                  </div>

                  {/* Gender Selection */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                      জেন্ডার (Gender) <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      <label className={`flex items-center justify-center gap-1.5 p-2 rounded-xl border cursor-pointer text-xs font-semibold transition-all ${
                        gender === 'male' 
                          ? 'border-[#1877F2] bg-blue-50 dark:bg-blue-950/40 text-[#1877F2] dark:text-blue-300' 
                          : 'border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                      }`}>
                        <input
                          type="radio"
                          name="gender"
                          value="male"
                          checked={gender === 'male'}
                          onChange={() => setGender('male')}
                          className="text-[#1877F2]"
                        />
                        <span>পুরুষ</span>
                      </label>

                      <label className={`flex items-center justify-center gap-1.5 p-2 rounded-xl border cursor-pointer text-xs font-semibold transition-all ${
                        gender === 'female' 
                          ? 'border-[#1877F2] bg-blue-50 dark:bg-blue-950/40 text-[#1877F2] dark:text-blue-300' 
                          : 'border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                      }`}>
                        <input
                          type="radio"
                          name="gender"
                          value="female"
                          checked={gender === 'female'}
                          onChange={() => setGender('female')}
                          className="text-[#1877F2]"
                        />
                        <span>মহিলা</span>
                      </label>

                      <label className={`flex items-center justify-center gap-1.5 p-2 rounded-xl border cursor-pointer text-xs font-semibold transition-all ${
                        gender === 'other' 
                          ? 'border-[#1877F2] bg-blue-50 dark:bg-blue-950/40 text-[#1877F2] dark:text-blue-300' 
                          : 'border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                      }`}>
                        <input
                          type="radio"
                          name="gender"
                          value="other"
                          checked={gender === 'other'}
                          onChange={() => setGender('other')}
                          className="text-[#1877F2]"
                        />
                        <span>অন্যান্য</span>
                      </label>
                    </div>
                  </div>

                  {/* Date of Birth */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-1">
                      <Calendar size={13} className="text-gray-500" />
                      <span>জন্ম তারিখ (Date of Birth)</span> <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {/* Day */}
                      <select
                        value={birthDay}
                        onChange={(e) => setBirthDay(e.target.value)}
                        className="py-2 px-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-xs font-medium outline-hidden focus:ring-2 focus:ring-[#1877F2]"
                      >
                        {days.map(d => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>

                      {/* Month */}
                      <select
                        value={birthMonth}
                        onChange={(e) => setBirthMonth(e.target.value)}
                        className="py-2 px-1 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-xs font-medium outline-hidden focus:ring-2 focus:ring-[#1877F2]"
                      >
                        {months.map(m => (
                          <option key={m.value} value={m.value}>{m.name}</option>
                        ))}
                      </select>

                      {/* Year */}
                      <select
                        value={birthYear}
                        onChange={(e) => setBirthYear(e.target.value)}
                        className="py-2 px-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-xs font-medium outline-hidden focus:ring-2 focus:ring-[#1877F2]"
                      >
                        {years.map(y => (
                          <option key={y} value={y}>{y}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Email or Phone */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                      ইমেইল বা মোবাইল নম্বর (Email or Phone) <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="যেমন: name@gmail.com বা 017xxxxxxxx"
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden focus:ring-2 focus:ring-[#1877F2] text-xs sm:text-sm"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                      পাসওয়ার্ড (Password) <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="password"
                        required
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড"
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden focus:ring-2 focus:ring-[#1877F2] text-xs sm:text-sm"
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-2.5 bg-[#42b72a] hover:bg-[#36a420] text-white font-bold rounded-xl shadow-md active:scale-98 transition-all disabled:opacity-50 text-xs sm:text-sm flex items-center justify-center gap-2 mt-3"
                  >
                    {isLoading ? (
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <UserPlus size={16} />
                        <span>সাইন আপ করুন (Sign Up)</span>
                      </>
                    )}
                  </button>

                  <div className="text-center pt-1">
                    <button
                      type="button"
                      onClick={() => setMode('login')}
                      className="text-xs text-[#1877F2] dark:text-blue-400 font-bold hover:underline"
                    >
                      আগের অ্যাকাউন্ট আছে? লগইন করুন
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center py-3 text-[11px] text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-[#242526]">
        GenZbook © 2026 • ফাস্ট এবং আধুনিক সোশ্যাল নেটওয়ার্ক
      </div>
    </div>
  );
};

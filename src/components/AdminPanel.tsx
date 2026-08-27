import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Users, ShieldAlert, Settings, FileText, Database, ShieldCheck, 
  Trash2, Ban, CheckCircle, AlertTriangle, RefreshCw, LogOut, 
  Eye, Check, X, Shield, Lock, Bell, Flame, Globe, Radio
} from 'lucide-react';
import { api } from '../services/api';
import { GenZbookLogo } from './GenZbookLogo';
import confetti from 'canvas-confetti';

export const AdminPanel: React.FC = () => {
  const { 
    users, posts, stories, reports, siteSettings, 
    updateSiteSettings, banUser, unbanUser, toggleVerifyBadge, 
    updateUserRole, deleteUserPermanent, deletePost, resolveReport,
    adminLogout, refreshAllData
  } = useApp();

  const [activeAdminSubTab, setActiveAdminSubTab] = useState<'overview' | 'users' | 'posts' | 'reports' | 'settings'>('overview');
  const [adminStats, setAdminStats] = useState<any>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [announcementText, setAnnouncementText] = useState(siteSettings.globalAnnouncement || '');
  const [announcementActive, setAnnouncementActive] = useState(siteSettings.announcementActive !== false);
  const [allowReg, setAllowReg] = useState(siteSettings.allowNewRegistrations !== false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const fetchStats = async () => {
    setIsRefreshing(true);
    try {
      const stats = await api.getAdminStats();
      setAdminStats(stats);
      await refreshAllData();
    } catch (err) {
      console.error(err);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleSaveSettings = async () => {
    await updateSiteSettings({
      globalAnnouncement: announcementText,
      announcementActive,
      allowNewRegistrations: allowReg
    });
    setSaveSuccess(true);
    try {
      confetti({ particleCount: 30, spread: 60 });
    } catch {}
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="space-y-3 pb-12">
      {/* Admin Top Header Card */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 rounded-xl p-4 text-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 backdrop-blur-xs px-2.5 py-1.5 rounded-xl border border-white/20 shrink-0">
              <GenZbookLogo size="sm" inverted={true} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-black tracking-tight">Master Admin Control Panel</h1>
                <span className="bg-amber-400 text-gray-900 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                  Live MongoDB
                </span>
              </div>
              <p className="text-xs text-blue-100 mt-0.5">
                সিস্টেমের সমস্ত পোস্ট, ইউজার ও সেটিংস সম্পূর্ণ নিয়ন্ত্রণ করুন
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchStats}
              disabled={isRefreshing}
              className="px-3 py-1.5 bg-white/15 hover:bg-white/25 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors border border-white/20"
            >
              <RefreshCw size={13} className={isRefreshing ? 'animate-spin' : ''} />
              <span>রিফ্রেশ</span>
            </button>
            <button
              onClick={adminLogout}
              className="px-3 py-1.5 bg-red-500/80 hover:bg-red-600 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors text-white"
            >
              <LogOut size={13} />
              <span>লগআউট</span>
            </button>
          </div>
        </div>

        {/* Database status banner */}
        <div className="mt-3 pt-3 border-t border-white/15 flex flex-wrap items-center justify-between text-[11px] text-blue-100">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>ডাটাবেস: <strong>MongoDB Atlas (Cluster0)</strong></span>
            <span className="opacity-75">| ডিবি নেম: genzbook_db</span>
          </div>
          <div className="font-mono text-[10px] bg-black/20 px-2 py-0.5 rounded">
            Protected Secret: Sakib@7890
          </div>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex overflow-x-auto no-scrollbar gap-1.5 p-1 bg-gray-200 dark:bg-[#242526] rounded-xl text-xs font-bold text-gray-600 dark:text-gray-300">
        <button
          onClick={() => setActiveAdminSubTab('overview')}
          className={`px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-all shrink-0 ${
            activeAdminSubTab === 'overview'
              ? 'bg-[#1877F2] text-white shadow-xs'
              : 'hover:bg-gray-300 dark:hover:bg-gray-700'
          }`}
        >
          <Database size={14} /> ওভারভিউ ও মেট্রিক্স
        </button>
        <button
          onClick={() => setActiveAdminSubTab('users')}
          className={`px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-all shrink-0 ${
            activeAdminSubTab === 'users'
              ? 'bg-[#1877F2] text-white shadow-xs'
              : 'hover:bg-gray-300 dark:hover:bg-gray-700'
          }`}
        >
          <Users size={14} /> ইউজার নিয়ন্ত্রণ ({users.length})
        </button>
        <button
          onClick={() => setActiveAdminSubTab('posts')}
          className={`px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-all shrink-0 ${
            activeAdminSubTab === 'posts'
              ? 'bg-[#1877F2] text-white shadow-xs'
              : 'hover:bg-gray-300 dark:hover:bg-gray-700'
          }`}
        >
          <FileText size={14} /> পোস্ট মডারেশন ({posts.length})
        </button>
        <button
          onClick={() => setActiveAdminSubTab('reports')}
          className={`px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-all shrink-0 ${
            activeAdminSubTab === 'reports'
              ? 'bg-[#1877F2] text-white shadow-xs'
              : 'hover:bg-gray-300 dark:hover:bg-gray-700'
          }`}
        >
          <ShieldAlert size={14} /> রিপোর্টস ({reports.filter(r => r.status === 'pending').length})
        </button>
        <button
          onClick={() => setActiveAdminSubTab('settings')}
          className={`px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-all shrink-0 ${
            activeAdminSubTab === 'settings'
              ? 'bg-[#1877F2] text-white shadow-xs'
              : 'hover:bg-gray-300 dark:hover:bg-gray-700'
          }`}
        >
          <Settings size={14} /> সাইট কনফিগারেশন
        </button>
      </div>

      {/* OVERVIEW TAB */}
      {activeAdminSubTab === 'overview' && (
        <div className="space-y-3">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="bg-white dark:bg-[#242526] p-3.5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs">
              <div className="flex items-center justify-between text-gray-500 dark:text-gray-400 mb-1">
                <span className="text-[11px] font-bold">মোট ইউজার</span>
                <Users size={16} className="text-blue-500" />
              </div>
              <div className="text-xl font-black text-gray-900 dark:text-white">
                {users.length}
              </div>
              <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
                MongoDB Atlas Synced
              </div>
            </div>

            <div className="bg-white dark:bg-[#242526] p-3.5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs">
              <div className="flex items-center justify-between text-gray-500 dark:text-gray-400 mb-1">
                <span className="text-[11px] font-bold">মোট পোস্ট</span>
                <FileText size={16} className="text-emerald-500" />
              </div>
              <div className="text-xl font-black text-gray-900 dark:text-white">
                {posts.length}
              </div>
              <div className="text-[10px] text-gray-500 mt-1">
                লাইভ ফিড ডাটাবেস
              </div>
            </div>

            <div className="bg-white dark:bg-[#242526] p-3.5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs">
              <div className="flex items-center justify-between text-gray-500 dark:text-gray-400 mb-1">
                <span className="text-[11px] font-bold">অ্যাক্টিভ স্টোরিজ</span>
                <Flame size={16} className="text-amber-500" />
              </div>
              <div className="text-xl font-black text-gray-900 dark:text-white">
                {stories.length}
              </div>
              <div className="text-[10px] text-amber-600 mt-1">
                ২৪ ঘণ্টার স্টোরি
              </div>
            </div>

            <div className="bg-white dark:bg-[#242526] p-3.5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs">
              <div className="flex items-center justify-between text-gray-500 dark:text-gray-400 mb-1">
                <span className="text-[11px] font-bold">পেন্ডিং রিপোর্ট</span>
                <ShieldAlert size={16} className="text-red-500" />
              </div>
              <div className="text-xl font-black text-gray-900 dark:text-white">
                {reports.filter(r => r.status === 'pending').length}
              </div>
              <div className="text-[10px] text-red-500 font-semibold mt-1">
                মডারেশন প্রয়োজন
              </div>
            </div>
          </div>

          {/* System Info Banner */}
          <div className="bg-white dark:bg-[#242526] rounded-xl border border-gray-200 dark:border-gray-700 p-4 space-y-3">
            <h3 className="font-black text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
              <Globe size={16} className="text-[#1877F2]" /> GenZbook প্ল্যাটফর্ম স্ট্যাটাস
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-gray-50 dark:bg-gray-800/60 rounded-xl space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-gray-500">হোস্টিং পরিবেশ:</span>
                  <span className="font-bold text-gray-800 dark:text-gray-200">Vercel Ready / Node Express</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">ডাটাবেস কানেক্টিভিটি:</span>
                  <span className="font-bold text-emerald-600 flex items-center gap-1">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full inline-block" /> সংযুক্ত (Active)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">রেজিস্ট্রেশন পারমিশন:</span>
                  <span className="font-bold text-blue-600">{allowReg ? 'উন্মুক্ত (Open)' : 'বন্ধ (Disabled)'}</span>
                </div>
              </div>

              <div className="p-3 bg-gray-50 dark:bg-gray-800/60 rounded-xl space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-gray-500">অ্যাডমিন রুট:</span>
                  <span className="font-mono font-bold text-blue-600">/admin</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">সুরক্ষা লেভেল:</span>
                  <span className="font-bold text-emerald-600">JWT Token + BCrypt Hash</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">ব্রডকাস্ট নোটিশ:</span>
                  <span className="font-bold text-amber-600">{announcementActive ? 'সক্রিয় (Active)' : 'নিষ্ক্রিয়'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* USERS TAB */}
      {activeAdminSubTab === 'users' && (
        <div className="bg-white dark:bg-[#242526] rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-xs">
          <div className="p-3.5 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
            <h3 className="font-black text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
              <Users size={16} className="text-[#1877F2]" /> নিবন্ধিত ইউজার তালিকা ({users.length})
            </h3>
            <span className="text-xs text-gray-500">সরাসরি MongoDB থেকে লোডকৃত</span>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-gray-700/60">
            {users.length === 0 ? (
              <div className="p-8 text-center text-gray-500 text-xs">
                কোনো ইউজার পাওয়া যায়নি। নতুন অ্যাকাউন্ট রেজিস্টার করুন।
              </div>
            ) : (
              users.map(u => (
                <div key={u.id} className="p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <img src={u.avatar} alt={u.name} className="w-10 h-10 rounded-full object-cover border border-gray-200 dark:border-gray-600" />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-black text-gray-900 dark:text-white text-sm">{u.name}</span>
                        {u.isVerified && <CheckCircle size={14} className="text-[#1877F2] fill-[#1877F2] text-white" />}
                        <span className={`text-[9px] font-black px-1.5 py-0.2 rounded uppercase ${
                          u.role === 'admin' 
                            ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300' 
                            : u.role === 'moderator' 
                            ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300' 
                            : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
                        }`}>
                          {u.role}
                        </span>
                        {u.isBanned && (
                          <span className="bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300 text-[9px] font-black px-1.5 py-0.2 rounded uppercase">
                            BANNED
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                        @{u.username} • {u.email} • ফ্রেন্ডস: {u.friends?.length || 0}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      onClick={() => toggleVerifyBadge(u.id)}
                      className={`px-2.5 py-1 rounded-lg font-bold text-[11px] border transition-colors ${
                        u.isVerified 
                          ? 'border-blue-300 bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-300' 
                          : 'border-gray-300 hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                      }`}
                      title="ভেরিফাইড ব্যাজ অন/অফ"
                    >
                      ✓ {u.isVerified ? 'Verified' : 'Verify'}
                    </button>

                    <select
                      value={u.role}
                      onChange={(e) => updateUserRole(u.id, e.target.value as any)}
                      className="px-2 py-1 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-[11px] font-bold text-gray-800 dark:text-gray-200 outline-hidden"
                    >
                      <option value="user">User</option>
                      <option value="moderator">Moderator</option>
                      <option value="admin">Admin</option>
                    </select>

                    {u.isBanned ? (
                      <button
                        onClick={() => unbanUser(u.id)}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] flex items-center gap-1"
                      >
                        <Check size={12} /> আনব্যান
                      </button>
                    ) : (
                      <button
                        onClick={() => banUser(u.id)}
                        className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold text-[11px] flex items-center gap-1"
                      >
                        <Ban size={12} /> ব্যান
                      </button>
                    )}

                    <button
                      onClick={() => {
                        deleteUserPermanent(u.id);
                      }}
                      className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg border border-red-200 dark:border-red-800/60 transition-colors"
                      title="স্থায়ীভাবে মুছুন"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* POSTS TAB */}
      {activeAdminSubTab === 'posts' && (
        <div className="bg-white dark:bg-[#242526] rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-xs">
          <div className="p-3.5 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
            <h3 className="font-black text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
              <FileText size={16} className="text-[#1877F2]" /> পোস্ট ও কনটেন্ট মডারেশন ({posts.length})
            </h3>
            <span className="text-xs text-gray-500">সরাসরি ডিলিট ও নিয়ন্ত্রণ</span>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-gray-700/60">
            {posts.length === 0 ? (
              <div className="p-8 text-center text-gray-500 text-xs">
                কোনো পোস্ট পাওয়া যায়নি। ফিড থেকে নতুন পোস্ট তৈরি করুন।
              </div>
            ) : (
              posts.map(p => {
                const author = users.find(u => u.id === p.authorId);
                return (
                  <div key={p.id} className="p-3.5 space-y-2 text-xs hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <img src={author?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'} alt="" className="w-7 h-7 rounded-full object-cover" />
                        <span className="font-bold text-gray-900 dark:text-white">{author?.name || 'Unknown User'}</span>
                        <span className="text-[10px] text-gray-400">• {new Date(p.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {p.isReported && (
                          <span className="bg-red-100 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                            <AlertTriangle size={11} /> {p.reportReason || 'Reported'}
                          </span>
                        )}
                        <button
                          onClick={() => {
                            deletePost(p.id);
                          }}
                          className="px-2.5 py-1 bg-red-500 hover:bg-red-600 text-white rounded-lg font-bold text-[11px] flex items-center gap-1"
                        >
                          <Trash2 size={12} /> মুছুন
                        </button>
                      </div>
                    </div>

                    <p className="text-gray-800 dark:text-gray-200 line-clamp-2">
                      {p.content}
                    </p>

                    {p.mediaUrl && (
                      <div className="text-[11px] text-blue-500 font-semibold truncate max-w-sm">
                        সংযুক্ত মিডিয়া: {p.mediaUrl}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* REPORTS TAB */}
      {activeAdminSubTab === 'reports' && (
        <div className="bg-white dark:bg-[#242526] rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-xs">
          <div className="p-3.5 border-b border-gray-100 dark:border-gray-700">
            <h3 className="font-black text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
              <ShieldAlert size={16} className="text-red-500" /> ইউজার রিপোর্ট কিউ
            </h3>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-gray-700/60">
            {reports.length === 0 ? (
              <div className="p-8 text-center text-gray-500 text-xs">
                কোনো পেন্ডিং রিপোর্ট নেই। সাইট নিরাপদ!
              </div>
            ) : (
              reports.map(r => (
                <div key={r.id} className="p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-black uppercase tracking-wider text-[10px] bg-red-100 text-red-700 dark:bg-red-950/60 px-2 py-0.5 rounded">
                      টার্গেট: {r.targetType} (#{r.targetId.slice(-6)})
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      r.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {r.status}
                    </span>
                  </div>

                  <p className="font-semibold text-gray-800 dark:text-gray-200">
                    রিপোর্টের কারণ: <span className="font-normal text-red-600 dark:text-red-400">"{r.reason}"</span>
                  </p>

                  {r.status === 'pending' && (
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => resolveReport(r.id, 'resolved', 'Action taken by Sakib Admin')}
                        className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] flex items-center gap-1"
                      >
                        <Check size={12} /> সমাধান করুন (Resolve)
                      </button>
                      <button
                        onClick={() => resolveReport(r.id, 'dismissed', 'Dismissed as non-violating')}
                        className="px-3 py-1 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-bold text-[11px] flex items-center gap-1"
                      >
                        <X size={12} /> বাতিল করুন (Dismiss)
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SETTINGS TAB */}
      {activeAdminSubTab === 'settings' && (
        <div className="bg-white dark:bg-[#242526] rounded-xl border border-gray-200 dark:border-gray-700 p-4 space-y-4 shadow-xs">
          <h3 className="font-black text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
            <Settings size={16} className="text-[#1877F2]" /> সাইট গ্লোবাল কনফিগারেশন
          </h3>

          {saveSuccess && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs font-bold flex items-center gap-2">
              <CheckCircle size={15} /> সাইট কনফিগারেশন সফলভাবে আপডেট হয়েছে!
            </div>
          )}

          <div className="space-y-3.5 text-xs">
            <div>
              <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                গ্লোবাল অ্যানাউন্সমেন্ট ব্যানার (Global Broadcast Notice)
              </label>
              <textarea
                rows={2}
                value={announcementText}
                onChange={(e) => setAnnouncementText(e.target.value)}
                placeholder="সকল ইউজারের ফিডের শীর্ষে দেখানোর জন্য নোটিশ লিখুন..."
                className="w-full p-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden focus:ring-2 focus:ring-[#1877F2]"
              />
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/60 rounded-xl">
              <div>
                <div className="font-bold text-gray-900 dark:text-white">ব্যানার প্রদর্শন সক্রিয় রাখুন</div>
                <div className="text-[11px] text-gray-500">অন করলে হোম ফিডে নোটিশ শো করবে</div>
              </div>
              <input
                type="checkbox"
                checked={announcementActive}
                onChange={(e) => setAnnouncementActive(e.target.checked)}
                className="w-5 h-5 accent-[#1877F2] rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/60 rounded-xl">
              <div>
                <div className="font-bold text-gray-900 dark:text-white">নতুন ইউজার রেজিস্ট্রেশন অনুমোদন</div>
                <div className="text-[11px] text-gray-500">বন্ধ করলে নতুন কেউ একাউন্ট খুলতে পারবে না</div>
              </div>
              <input
                type="checkbox"
                checked={allowReg}
                onChange={(e) => setAllowReg(e.target.checked)}
                className="w-5 h-5 accent-[#1877F2] rounded cursor-pointer"
              />
            </div>

            <button
              onClick={handleSaveSettings}
              className="w-full py-2.5 bg-[#1877F2] hover:bg-blue-600 text-white font-bold rounded-xl shadow-md flex items-center justify-center gap-2 transition-all active:scale-[0.99] text-xs"
            >
              <Check size={15} /> পরিবর্তন সংরক্ষণ করুন (Save Settings)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

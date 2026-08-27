import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { PostCard } from './PostCard';
import { CreatePostBox } from './CreatePostBox';
import { 
  ArrowLeft, Edit3, MapPin, Briefcase, GraduationCap, Heart, 
  Calendar, UserPlus, UserCheck, MessageCircle, X, Camera, Image as ImageIcon,
  Info, Users, Newspaper, PlusCircle
} from 'lucide-react';
import { User } from '../types';
import { getUserAvatar } from '../utils/avatars';
import { formatJoinedDate } from '../utils/dateFormatter';

export const ProfileView: React.FC = () => {
  const { 
    currentUser, 
    selectedUserId, 
    setSelectedUserId, 
    users, 
    posts, 
    updateProfile, 
    sendFriendRequest, 
    cancelFriendRequest,
    acceptFriendRequest, 
    unfriend,
    startChatWithUser, 
    setActiveTab,
    language,
    t 
  } = useApp();

  const [activeProfileTab, setActiveProfileTab] = useState<'all' | 'friends'>('all');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  // Target user calculation
  const targetUser: User = selectedUserId 
    ? (users.find(u => u.id === selectedUserId) || currentUser || ({} as User)) 
    : (currentUser || ({} as User));

  const isMe = currentUser ? targetUser.id === currentUser.id : false;

  // Form states for profile editing
  const [name, setName] = useState(targetUser.name || '');
  const [bio, setBio] = useState(targetUser.bio || '');
  const [livesIn, setLivesIn] = useState(targetUser.livesIn || '');
  const [from, setFrom] = useState(targetUser.from || '');
  const [worksAt, setWorksAt] = useState(targetUser.worksAt || '');
  const [education, setEducation] = useState(targetUser.education || '');
  const [relationship, setRelationship] = useState(targetUser.relationship || '');
  const [avatar, setAvatar] = useState(targetUser.avatar || '');
  const [coverPhoto, setCoverPhoto] = useState(targetUser.coverPhoto || '');

  const userPosts = posts.filter(p => p.authorId === targetUser.id);
  const isFriend = currentUser?.friends?.includes(targetUser.id);
  const isRequestSent = currentUser?.friendRequestsSent?.includes(targetUser.id);
  const isRequestReceived = currentUser?.friendRequestsReceived?.includes(targetUser.id);

  const targetAvatar = getUserAvatar(targetUser.avatar, targetUser.gender);

  const handleAvatarFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const imgUrl = event.target.result as string;
          setAvatar(imgUrl);
          if (isMe) {
            updateProfile({ avatar: imgUrl });
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCoverFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const imgUrl = event.target.result as string;
          setCoverPhoto(imgUrl);
          if (isMe) {
            updateProfile({ coverPhoto: imgUrl });
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveCoverPhoto = () => {
    setCoverPhoto('');
    if (isMe) {
      updateProfile({ coverPhoto: '' });
    }
  };

  const handleOpenEdit = () => {
    setName(targetUser.name || '');
    setBio(targetUser.bio || '');
    setLivesIn(targetUser.livesIn || '');
    setFrom(targetUser.from || '');
    setWorksAt(targetUser.worksAt || '');
    setEducation(targetUser.education || '');
    setRelationship(targetUser.relationship || '');
    setAvatar(targetUser.avatar || '');
    setCoverPhoto(targetUser.coverPhoto || '');
    setIsEditModalOpen(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name,
      bio,
      livesIn,
      from,
      worksAt,
      education,
      relationship,
      avatar: avatar || undefined,
      coverPhoto: coverPhoto
    });
    setIsEditModalOpen(false);
  };

  const hasAnyInfo = Boolean(
    targetUser.livesIn || targetUser.from || targetUser.worksAt || 
    targetUser.education || targetUser.relationship || targetUser.joinedDate
  );

  return (
    <div className="w-full max-w-2xl mx-auto py-2 px-0 sm:px-2 space-y-2.5">
      {/* Back button if viewing another user's profile */}
      {selectedUserId && (
        <button
          onClick={() => {
            setSelectedUserId(null);
            setActiveTab('feed');
          }}
          className="flex items-center gap-1.5 text-xs font-bold text-gray-700 dark:text-gray-300 px-3 py-1.5 bg-white dark:bg-[#242526] rounded-xl border border-gray-200 dark:border-gray-700 shadow-2xs hover:bg-gray-50 mx-2 sm:mx-0 transition-colors"
        >
          <ArrowLeft size={16} /> ফিরে যান (Feed)
        </button>
      )}

      {/* Profile Header Card */}
      <div className="bg-white dark:bg-[#242526] border-y sm:border sm:rounded-xl border-gray-200 dark:border-gray-700 overflow-hidden shadow-xs">
        {/* Optional Cover Photo Area - No default background image */}
        {targetUser.coverPhoto ? (
          <div className="relative w-full h-40 sm:h-52 bg-gray-200 dark:bg-gray-800">
            <img
              src={targetUser.coverPhoto}
              alt="Cover"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            {isMe && (
              <div className="absolute top-3 right-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => coverInputRef.current?.click()}
                  className="px-3 py-1.5 bg-black/60 hover:bg-black/80 text-white rounded-lg text-xs font-semibold backdrop-blur-xs flex items-center gap-1.5 shadow-md transition-colors"
                >
                  <Camera size={14} /> কভার পরিবর্তন
                </button>
              </div>
            )}
          </div>
        ) : isMe ? (
          <div className="w-full pt-3 px-4 flex justify-end">
            <button
              type="button"
              onClick={() => coverInputRef.current?.click()}
              className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors border border-gray-200 dark:border-gray-600"
            >
              <Camera size={14} /> + কভার ফটো যোগ করুন
            </button>
          </div>
        ) : null}

        <input
          type="file"
          ref={coverInputRef}
          onChange={handleCoverFileSelect}
          accept="image/*"
          className="hidden"
        />

        <div className={`p-4 sm:p-5 flex flex-col items-center text-center ${targetUser.coverPhoto ? '-mt-16 sm:-mt-20' : ''}`}>
          {/* Profile Avatar */}
          <div className="relative group">
            <img
              src={targetAvatar}
              alt={targetUser.name || 'User'}
              referrerPolicy="no-referrer"
              className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-white dark:border-[#242526] shadow-md bg-gray-100 dark:bg-gray-800"
            />
            {targetUser.isVerified && (
              <span 
                className="absolute bottom-1 right-1 w-6 h-6 rounded-full bg-[#1877F2] text-white flex items-center justify-center text-xs font-bold border-2 border-white dark:border-[#242526]"
                title="Verified Profile"
              >
                ✓
              </span>
            )}

            {/* Quick Camera Change for current user */}
            {isMe && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-gray-900/80 hover:bg-black text-white flex items-center justify-center shadow-md border-2 border-white dark:border-[#242526] transition-transform active:scale-95"
                title="Change profile picture"
              >
                <Camera size={15} />
              </button>
            )}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleAvatarFileSelect}
              accept="image/*"
              className="hidden"
            />
          </div>

          {/* User Name & Details */}
          <div className="mt-3 space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white flex items-center justify-center gap-1.5">
              <span>{targetUser.name}</span>
            </h1>
            {targetUser.username && (
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">@{targetUser.username}</p>
            )}

            {targetUser.bio ? (
              <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 pt-1 leading-relaxed max-w-md mx-auto whitespace-pre-wrap">
                {targetUser.bio}
              </p>
            ) : isMe ? (
              <button 
                onClick={handleOpenEdit}
                className="text-xs text-[#1877F2] hover:underline font-semibold pt-1 block mx-auto"
              >
                + একটি বায়ো যোগ করুন
              </button>
            ) : null}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-center gap-2 mt-4 w-full max-w-sm">
            {isMe ? (
              <button
                onClick={handleOpenEdit}
                className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
              >
                <Edit3 size={15} /> {t('editProfile')}
              </button>
            ) : (
              <div className="flex items-center gap-2 w-full">
                {isFriend ? (
                  <div className="flex-1 flex gap-1.5">
                    <span className="flex-1 py-2 px-3 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1">
                      <UserCheck size={15} /> ফ্রেন্ড
                    </span>
                    <button
                      onClick={() => {
                        unfriend(targetUser.id);
                      }}
                      className="px-2.5 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-red-50 hover:text-red-600 rounded-xl text-xs font-semibold text-gray-600 dark:text-gray-300 transition-colors"
                      title="Unfriend"
                    >
                      বাদ দিন
                    </button>
                  </div>
                ) : isRequestReceived ? (
                  <button
                    onClick={() => acceptFriendRequest(targetUser.id)}
                    className="flex-1 py-2 px-3 bg-[#1877F2] hover:bg-blue-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 shadow-2xs"
                  >
                    <UserPlus size={15} /> {t('confirm')}
                  </button>
                ) : isRequestSent ? (
                  <button
                    onClick={() => cancelFriendRequest(targetUser.id)}
                    className="flex-1 py-2 px-3 bg-gray-100 hover:bg-red-50 hover:text-red-600 dark:bg-gray-700 dark:hover:bg-red-950/40 text-gray-700 dark:text-gray-300 rounded-xl text-xs font-medium text-center transition-colors border border-gray-200 dark:border-gray-600"
                    title="অনুরোধ বাতিল করতে ক্লিক করুন"
                  >
                    অনুরোধ পাঠানো হয়েছে ✕
                  </button>
                ) : (
                  <button
                    onClick={() => sendFriendRequest(targetUser.id)}
                    className="flex-1 py-2 px-3 bg-[#1877F2] hover:bg-blue-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 shadow-2xs"
                  >
                    <UserPlus size={15} /> {t('addFriend')}
                  </button>
                )}

                <button
                  onClick={() => startChatWithUser(targetUser.id)}
                  className="flex-1 py-2 px-3 bg-blue-50 text-[#1877F2] hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300 dark:hover:bg-blue-900/50 rounded-xl text-xs font-bold flex items-center justify-center gap-1 shadow-2xs"
                >
                  <MessageCircle size={15} /> Message
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Profile Switcher Tabs */}
        <div className="flex border-t border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-600 dark:text-gray-300">
          <button
            onClick={() => setActiveProfileTab('all')}
            className={`flex-1 py-2.5 text-center flex items-center justify-center gap-1.5 transition-colors ${
              activeProfileTab === 'all' 
                ? 'text-[#1877F2] border-b-2 border-[#1877F2]' 
                : 'hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            <Newspaper size={14} />
            <span>প্রোফাইল ও পোস্ট ({userPosts.length})</span>
          </button>
          <button
            onClick={() => setActiveProfileTab('friends')}
            className={`flex-1 py-2.5 text-center flex items-center justify-center gap-1.5 transition-colors ${
              activeProfileTab === 'friends' 
                ? 'text-[#1877F2] border-b-2 border-[#1877F2]' 
                : 'hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            <Users size={14} />
            <span>বন্ধুরা ({targetUser.friends?.length || 0})</span>
          </button>
        </div>
      </div>

      {/* Main View: "পরিচিতি ও তথ্য" Section followed by Posts */}
      {activeProfileTab === 'all' && (
        <div className="space-y-2.5">
          {/* পরিচিতি ও তথ্য (Intro & Info Card) */}
          <div className="bg-white dark:bg-[#242526] p-4 border-y sm:border sm:rounded-xl border-gray-200 dark:border-gray-700 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
              <h2 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
                <Info size={16} className="text-[#1877F2]" />
                <span>পরিচিতি ও তথ্য</span>
              </h2>
              {isMe && (
                <button
                  onClick={handleOpenEdit}
                  className="text-xs text-[#1877F2] dark:text-blue-400 font-semibold hover:underline flex items-center gap-1"
                >
                  <Edit3 size={13} />
                  <span>তথ্য সম্পাদনা</span>
                </button>
              )}
            </div>

            <div className="space-y-2.5 text-xs text-gray-700 dark:text-gray-300">
              {targetUser.livesIn ? (
                <div className="flex items-center gap-2.5">
                  <MapPin size={16} className="text-gray-400 dark:text-gray-500 shrink-0" />
                  <span>{t('livesIn')} <strong className="text-gray-900 dark:text-white">{targetUser.livesIn}</strong></span>
                </div>
              ) : isMe ? (
                <div className="flex items-center gap-2.5 text-gray-400 dark:text-gray-500">
                  <MapPin size={16} className="shrink-0" />
                  <button onClick={handleOpenEdit} className="hover:underline text-[#1877F2] dark:text-blue-400 font-medium">
                    + বর্তমান শহর যোগ করুন
                  </button>
                </div>
              ) : null}

              {targetUser.from ? (
                <div className="flex items-center gap-2.5">
                  <MapPin size={16} className="text-gray-400 dark:text-gray-500 shrink-0" />
                  <span>{t('from')} <strong className="text-gray-900 dark:text-white">{targetUser.from}</strong></span>
                </div>
              ) : isMe ? (
                <div className="flex items-center gap-2.5 text-gray-400 dark:text-gray-500">
                  <MapPin size={16} className="shrink-0" />
                  <button onClick={handleOpenEdit} className="hover:underline text-[#1877F2] dark:text-blue-400 font-medium">
                    + নিজ শহর যোগ করুন
                  </button>
                </div>
              ) : null}

              {targetUser.worksAt ? (
                <div className="flex items-center gap-2.5">
                  <Briefcase size={16} className="text-gray-400 dark:text-gray-500 shrink-0" />
                  <span>{t('worksAt')} <strong className="text-gray-900 dark:text-white">{targetUser.worksAt}</strong></span>
                </div>
              ) : isMe ? (
                <div className="flex items-center gap-2.5 text-gray-400 dark:text-gray-500">
                  <Briefcase size={16} className="shrink-0" />
                  <button onClick={handleOpenEdit} className="hover:underline text-[#1877F2] dark:text-blue-400 font-medium">
                    + কর্মস্থল যোগ করুন
                  </button>
                </div>
              ) : null}

              {targetUser.education ? (
                <div className="flex items-center gap-2.5">
                  <GraduationCap size={16} className="text-gray-400 dark:text-gray-500 shrink-0" />
                  <span>{t('education')} <strong className="text-gray-900 dark:text-white">{targetUser.education}</strong></span>
                </div>
              ) : isMe ? (
                <div className="flex items-center gap-2.5 text-gray-400 dark:text-gray-500">
                  <GraduationCap size={16} className="shrink-0" />
                  <button onClick={handleOpenEdit} className="hover:underline text-[#1877F2] dark:text-blue-400 font-medium">
                    + শিক্ষা প্রতিষ্ঠান যোগ করুন
                  </button>
                </div>
              ) : null}

              {targetUser.relationship ? (
                <div className="flex items-center gap-2.5">
                  <Heart size={16} className="text-rose-400 shrink-0" />
                  <span>{t('relationship')} <strong className="text-gray-900 dark:text-white">{targetUser.relationship}</strong></span>
                </div>
              ) : isMe ? (
                <div className="flex items-center gap-2.5 text-gray-400 dark:text-gray-500">
                  <Heart size={16} className="shrink-0" />
                  <button onClick={handleOpenEdit} className="hover:underline text-[#1877F2] dark:text-blue-400 font-medium">
                    + সম্পর্কের অবস্থা যোগ করুন
                  </button>
                </div>
              ) : null}

              <div className="flex items-center gap-2.5">
                <Calendar size={16} className="text-[#1877F2] dark:text-blue-400 shrink-0" />
                <span>{t('joined')} <strong className="text-gray-900 dark:text-white font-bold">{formatJoinedDate(targetUser.joinedDate, targetUser.createdAt, language)}</strong></span>
              </div>

              {!hasAnyInfo && !isMe && (
                <p className="text-xs text-gray-400 italic">কোনো পরিচিতি তথ্য যোগ করা হয়নি।</p>
              )}
            </div>
          </div>

          {/* If own profile, show create post prompt */}
          {isMe && <CreatePostBox />}

          {/* Posts List Section */}
          <div className="space-y-2.5">
            <div className="px-3 sm:px-1 py-1 flex items-center justify-between text-xs font-bold text-gray-500 dark:text-gray-400">
              <span>পোস্টসমূহ ({userPosts.length})</span>
            </div>

            {userPosts.length > 0 ? (
              userPosts.map(p => <PostCard key={p.id} post={p} />)
            ) : (
              <div className="bg-white dark:bg-[#242526] p-8 text-center rounded-xl border border-gray-200 dark:border-gray-700 text-xs text-gray-400 shadow-xs">
                এখনও কোনো পোস্ট প্রকাশিত হয়নি।
              </div>
            )}
          </div>
        </div>
      )}

      {/* Friends Tab View */}
      {activeProfileTab === 'friends' && (
        <div className="bg-white dark:bg-[#242526] p-4 border-y sm:border sm:rounded-xl border-gray-200 dark:border-gray-700 shadow-xs">
          <h3 className="font-bold text-sm text-gray-900 dark:text-white mb-3">
            বন্ধুরা ({targetUser.friends?.length || 0})
          </h3>
          {targetUser.friends && targetUser.friends.length > 0 ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
              {targetUser.friends.map(fId => {
                const f = users.find(u => u.id === fId);
                if (!f) return null;
                return (
                  <div
                    key={f.id}
                    onClick={() => {
                      setSelectedUserId(f.id);
                      setActiveProfileTab('all');
                    }}
                    className="cursor-pointer text-center group bg-gray-50 dark:bg-gray-800/50 p-2 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-blue-400 transition-all"
                  >
                    <img
                      src={getUserAvatar(f.avatar, f.gender)}
                      alt={f.name}
                      referrerPolicy="no-referrer"
                      className="w-full aspect-square rounded-lg object-cover border border-gray-200 dark:border-gray-700 group-hover:opacity-95 bg-gray-100 dark:bg-gray-800"
                    />
                    <p className="text-[11px] font-bold text-gray-800 dark:text-gray-200 mt-1.5 truncate">
                      {f.name}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-gray-400 text-center py-6">এখনও কোনো ফ্রেন্ড যোগ করা হয়নি।</p>
          )}
        </div>
      )}

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md bg-white dark:bg-[#242526] rounded-2xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700">
              <h3 className="font-bold text-base text-gray-900 dark:text-white flex items-center gap-2">
                <Edit3 size={18} className="text-[#1877F2]" />
                <span>{t('editProfile')}</span>
              </h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 flex items-center justify-center text-gray-600 dark:text-gray-300"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="p-4 space-y-3 overflow-y-auto flex-1 text-xs">
              <div>
                <label className="font-semibold text-gray-700 dark:text-gray-300 block mb-1">প্রোফাইল ছবি</label>
                <div className="flex items-center gap-3">
                  <img
                    src={avatar ? avatar : targetAvatar}
                    alt="Preview"
                    className="w-14 h-14 rounded-full object-cover border-2 border-[#1877F2] bg-gray-100 dark:bg-gray-800"
                  />
                  <label className="px-3 py-2 bg-blue-50 dark:bg-blue-900/40 text-[#1877F2] dark:text-blue-300 rounded-xl font-bold cursor-pointer flex items-center gap-1.5 hover:bg-blue-100 transition-colors">
                    <ImageIcon size={16} />
                    <span>গ্যালারি থেকে ছবি বেছে নিন</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarFileSelect}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="font-semibold text-gray-700 dark:text-gray-300 block mb-1">কভার ফটো (ঐচ্ছিক)</label>
                <div className="space-y-2">
                  {coverPhoto && (
                    <div className="relative w-full h-24 rounded-lg overflow-hidden border border-gray-300 dark:border-gray-600 bg-gray-100">
                      <img src={coverPhoto} alt="Cover Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={handleRemoveCoverPhoto}
                        className="absolute top-1.5 right-1.5 p-1 bg-red-600 text-white rounded-full hover:bg-red-700 shadow-md"
                        title="কভার ফটো মুছুন"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}
                  <label className="inline-flex px-3 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl font-bold cursor-pointer items-center gap-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors border border-gray-300 dark:border-gray-600">
                    <Camera size={16} />
                    <span>{coverPhoto ? 'কভার ফটো পরিবর্তন করুন' : 'কভার ফটো আপলোড করুন'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverFileSelect}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="font-semibold text-gray-700 dark:text-gray-300">নাম</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="আপনার পূর্ণ নাম"
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700 dark:text-gray-300">বায়ো (Bio / পরিচিতি)</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="নিজের সম্পর্কে সংক্ষিপ্ত তথ্য লিখুন..."
                  rows={2}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-gray-700 dark:text-gray-300">বর্তমান শহর (Lives in)</label>
                  <input
                    type="text"
                    value={livesIn}
                    onChange={(e) => setLivesIn(e.target.value)}
                    placeholder="ঢাকা, বাংলাদেশ"
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden"
                  />
                </div>
                <div>
                  <label className="font-semibold text-gray-700 dark:text-gray-300">নিজ শহর (From)</label>
                  <input
                    type="text"
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                    placeholder="বরিশাল / চট্টগ্রাম"
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-gray-700 dark:text-gray-300">কর্মস্থল (Works at)</label>
                  <input
                    type="text"
                    value={worksAt}
                    onChange={(e) => setWorksAt(e.target.value)}
                    placeholder="কোম্পানি / পেশা"
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden"
                  />
                </div>
                <div>
                  <label className="font-semibold text-gray-700 dark:text-gray-300">শিক্ষা (Education)</label>
                  <input
                    type="text"
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    placeholder="স্কুল / কলেজ / বিশ্ববিদ্যালয়"
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-gray-700 dark:text-gray-300">সম্পর্কের অবস্থা (Relationship)</label>
                <select
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden"
                >
                  <option value="">নির্বাচন করুন</option>
                  <option value="Single">Single (অবিবাহিত)</option>
                  <option value="In a relationship">In a relationship (সম্পর্কে যুক্ত)</option>
                  <option value="Engaged">Engaged (বাগদান সম্পন্ন)</option>
                  <option value="Married">Married (বিবাহিত)</option>
                  <option value="It's complicated">It's complicated</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#1877F2] hover:bg-blue-600 text-white font-bold rounded-xl shadow-md mt-2 transition-all active:scale-98"
              >
                {t('saveChanges')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PostCard } from './PostCard';
import { CreatePostBox } from './CreatePostBox';
import { Users, Plus, ArrowLeft, Shield, Check, Lock, Globe, X } from 'lucide-react';

const SAMPLE_GROUP_COVERS = [
  'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80'
];

export const GroupsTab: React.FC = () => {
  const { 
    groups, 
    currentUser, 
    activeGroupId, 
    setActiveGroupId, 
    createGroup, 
    joinGroup, 
    leaveGroup, 
    posts,
    t 
  } = useApp();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [coverUrl, setCoverUrl] = useState(SAMPLE_GROUP_COVERS[0]);
  const [privacy, setPrivacy] = useState<'public' | 'private'>('public');

  const selectedGroup = activeGroupId ? groups.find(g => g.id === activeGroupId) : null;
  const groupPosts = selectedGroup ? posts.filter(p => p.groupId === selectedGroup.id) : [];

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createGroup(name.trim(), description.trim(), coverUrl, privacy);
    setName('');
    setDescription('');
    setIsCreateModalOpen(false);
  };

  return (
    <div className="w-full max-w-2xl mx-auto py-2 px-0 sm:px-2 space-y-2">
      {/* If viewing a single Group */}
      {selectedGroup ? (
        <div className="space-y-2">
          {/* Group Header Card */}
          <div className="bg-white dark:bg-[#242526] rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 shadow-xs">
            <div className="relative h-36 sm:h-48 w-full bg-gray-800">
              <img
                src={selectedGroup.coverUrl}
                alt={selectedGroup.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setActiveGroupId(null)}
                className="absolute top-3 left-3 p-1.5 rounded-full bg-black/60 text-white hover:bg-black/80 flex items-center gap-1 text-xs"
              >
                <ArrowLeft size={16} /> Back to Groups
              </button>
            </div>

            <div className="p-3">
              <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">
                {selectedGroup.name}
              </h2>
              <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mt-1">
                {selectedGroup.privacy === 'public' ? <Globe size={13} /> : <Lock size={13} />}
                <span>{selectedGroup.privacy === 'public' ? 'Public group' : 'Private group'}</span>
                <span>•</span>
                <span>{selectedGroup.memberIds.length} {t('groupMembers')}</span>
              </div>
              <p className="text-xs text-gray-700 dark:text-gray-300 mt-2 leading-relaxed">
                {selectedGroup.description}
              </p>

              <div className="mt-3 pt-2.5 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                {selectedGroup.memberIds.includes(currentUser.id) ? (
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1.5 bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 rounded text-xs font-semibold flex items-center gap-1">
                      <Check size={14} /> {t('joinedGroup')}
                    </span>
                    <button
                      onClick={() => leaveGroup(selectedGroup.id)}
                      className="px-3 py-1.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-gray-700 dark:text-gray-300 rounded text-xs"
                    >
                      Leave Group
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => joinGroup(selectedGroup.id)}
                    className="px-4 py-1.5 bg-[#1877F2] hover:bg-blue-600 text-white rounded text-xs font-bold shadow-2xs"
                  >
                    {t('joinGroup')}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Create Post in Group */}
          {selectedGroup.memberIds.includes(currentUser.id) && (
            <CreatePostBox />
          )}

          {/* Group Posts */}
          <div className="space-y-2">
            {groupPosts.length > 0 ? (
              groupPosts.map(p => <PostCard key={p.id} post={p} />)
            ) : (
              <div className="bg-white dark:bg-[#242526] p-8 text-center rounded-lg border border-gray-200 dark:border-gray-700 text-xs text-gray-400">
                No posts in this group yet. Be the first to share!
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Groups Directory */
        <div className="space-y-2">
          <div className="bg-white dark:bg-[#242526] p-3 border-y sm:border sm:rounded-lg border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <h2 className="font-bold text-base text-gray-900 dark:text-white flex items-center gap-2">
              <Users size={18} className="text-[#1877F2]" />
              Facebook Lite Groups
            </h2>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="px-3 py-1.5 bg-[#1877F2] hover:bg-blue-600 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-2xs"
            >
              <Plus size={14} />
              <span>{t('createGroup')}</span>
            </button>
          </div>

          <div className="space-y-2">
            {groups.map(group => {
              const isMember = group.memberIds.includes(currentUser.id);

              return (
                <div
                  key={group.id}
                  className="bg-white dark:bg-[#242526] p-3 border-y sm:border sm:rounded-lg border-gray-200 dark:border-gray-700 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors cursor-pointer"
                  onClick={() => setActiveGroupId(group.id)}
                >
                  <img
                    src={group.coverUrl}
                    alt={group.name}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-lg object-cover border border-gray-300 dark:border-gray-600 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-xs sm:text-sm text-gray-900 dark:text-white truncate">
                      {group.name}
                    </h3>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                      {group.memberIds.length} {t('groupMembers')} • {group.privacy}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-300 line-clamp-1 mt-0.5">
                      {group.description}
                    </p>
                  </div>
                  <div onClick={(e) => e.stopPropagation()}>
                    {isMember ? (
                      <span className="px-2 py-1 text-[11px] font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 rounded border border-emerald-300 dark:border-emerald-800">
                        {t('joinedGroup')}
                      </span>
                    ) : (
                      <button
                        onClick={() => joinGroup(group.id)}
                        className="px-3 py-1 text-xs font-bold text-white bg-[#1877F2] hover:bg-blue-600 rounded"
                      >
                        {t('joinGroup')}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Create Group Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md bg-white dark:bg-[#242526] rounded-xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700">
              <h3 className="font-bold text-base text-gray-900 dark:text-white">
                {t('createGroup')}
              </h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 flex items-center justify-center text-gray-600 dark:text-gray-300"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-4 space-y-3">
              <div>
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Group Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Bangladesh Photography Club"
                  className="w-full mt-1 px-3 py-1.5 text-xs rounded border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Privacy</label>
                <select
                  value={privacy}
                  onChange={(e) => setPrivacy(e.target.value as any)}
                  className="w-full mt-1 px-3 py-1.5 text-xs rounded border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden"
                >
                  <option value="public">Public (Anyone can see and join)</option>
                  <option value="private">Private (Only members can see posts)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Cover Photo</label>
                <div className="flex gap-2 overflow-x-auto py-1">
                  {SAMPLE_GROUP_COVERS.map((url, i) => (
                    <img
                      key={i}
                      src={url}
                      alt="Sample"
                      referrerPolicy="no-referrer"
                      onClick={() => setCoverUrl(url)}
                      className={`w-14 h-10 rounded object-cover cursor-pointer border-2 ${
                        coverUrl === url ? 'border-blue-500 scale-105' : 'border-transparent opacity-70'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Group Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What is this group about..."
                  rows={2}
                  className="w-full mt-1 px-3 py-1.5 text-xs rounded border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-[#1877F2] hover:bg-blue-600 text-white font-bold text-xs rounded-lg shadow-sm"
              >
                Create Group
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

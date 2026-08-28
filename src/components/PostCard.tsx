import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Post, ReactionType } from '../types';
import { 
  MoreHorizontal, Globe, Users, Lock, ThumbsUp, MessageSquare, 
  Share2, Bookmark, Pin, Trash2, Flag, Send, Image as ImageIcon,
  Check, Heart, Smile
} from 'lucide-react';
import { getUserAvatar } from '../utils/avatars';
import { CommentItem } from './CommentItem';

interface PostCardProps {
  post: Post;
}

const REACTIONS: { type: ReactionType; emoji: string; label: string; color: string }[] = [
  { type: 'like', emoji: '👍', label: 'Like', color: 'text-[#1877F2]' },
  { type: 'love', emoji: '❤️', label: 'Love', color: 'text-rose-500' },
  { type: 'care', emoji: '🥰', label: 'Care', color: 'text-amber-500' },
  { type: 'haha', emoji: '😆', label: 'Haha', color: 'text-amber-500' },
  { type: 'wow', emoji: '😮', label: 'Wow', color: 'text-amber-500' },
  { type: 'sad', emoji: '😢', label: 'Sad', color: 'text-amber-600' },
  { type: 'angry', emoji: '😡', label: 'Angry', color: 'text-orange-600' },
];

export const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const { 
    users, 
    currentUser, 
    toggleReaction, 
    addComment, 
    deletePost, 
    pinPost, 
    sharePost, 
    reportPost,
    setSelectedUserId,
    setActiveTab,
    startChatWithUser,
    t 
  } = useApp();

  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentImageUrl, setCommentImageUrl] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReasonText, setReportReasonText] = useState('স্প্যাম বা বিভ্রান্তিকর তথ্য');

  // Input ref to focus on comment button click
  const commentInputRef = useRef<HTMLInputElement | null>(null);

  // Long press refs for like button
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isLongPressTriggeredRef = useRef<boolean>(false);
  const hoverTimerRef = useRef<NodeJS.Timeout | null>(null);
  const reactionPickerContainerRef = useRef<HTMLDivElement | null>(null);

  // Click outside to close reaction picker
  useEffect(() => {
    if (!showReactionPicker) return;
    const handleDocumentClick = (e: MouseEvent | TouchEvent) => {
      if (
        reactionPickerContainerRef.current && 
        !reactionPickerContainerRef.current.contains(e.target as Node)
      ) {
        setShowReactionPicker(false);
      }
    };
    document.addEventListener('mousedown', handleDocumentClick);
    document.addEventListener('touchstart', handleDocumentClick);
    return () => {
      document.removeEventListener('mousedown', handleDocumentClick);
      document.removeEventListener('touchstart', handleDocumentClick);
    };
  }, [showReactionPicker]);

  const handlePressStart = () => {
    isLongPressTriggeredRef.current = false;
    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = setTimeout(() => {
      isLongPressTriggeredRef.current = true;
      setShowReactionPicker(true);
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        try { navigator.vibrate(30); } catch {}
      }
    }, 400); // 400ms press & hold triggers reactions panel
  };

  const handlePressEnd = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleLikeClick = (e: React.MouseEvent) => {
    // If long press triggered the picker, don't execute normal click
    if (isLongPressTriggeredRef.current) {
      isLongPressTriggeredRef.current = false;
      return;
    }

    // If reaction picker is currently visible, clicking button closes it
    if (showReactionPicker) {
      setShowReactionPicker(false);
      return;
    }

    // Normal direct click toggles like/reaction directly
    toggleReaction(post.id, myReaction ? myReaction : 'like');
  };

  const handleMouseEnter = () => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    // On desktop, resting cursor for 600ms opens reaction picker
    hoverTimerRef.current = setTimeout(() => {
      setShowReactionPicker(true);
    }, 600);
  };

  const handleMouseLeave = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    handlePressEnd();
  };

  const author = users.find(u => String(u.id) === String(post.authorId));
  if (!author) return null;

  const isOwner = currentUser ? String(currentUser.id) === String(post.authorId) : false;
  const isAdmin = currentUser 
    ? (currentUser.role === 'admin' || currentUser.role === 'moderator' || currentUser.email === 'mdsakibhosen1219@gmail.com' || sessionStorage.getItem('genzbook_admin_session') === 'true') 
    : (sessionStorage.getItem('genzbook_admin_session') === 'true');
  const myReaction = currentUser ? post.reactions?.[currentUser.id] : undefined;
  const totalReactions = Object.keys(post.reactions || {}).length;
  const totalComments = post.comments?.length || 0;

  // Format time relative
  const formatTime = (time: number) => {
    const diff = Math.floor((Date.now() - time) / 1000);
    if (diff < 60) return t('justNow');
    if (diff < 3600) return `${Math.floor(diff / 60)}${t('minAgo')}`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}${t('hrAgo')}`;
    return `${Math.floor(diff / 86400)}${t('daysAgo')}`;
  };

  const handleProfileClick = () => {
    setSelectedUserId(author.id);
    setActiveTab('profile');
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() && !commentImageUrl.trim()) return;
    addComment(post.id, commentText.trim(), commentImageUrl.trim() || undefined);
    setCommentText('');
    setCommentImageUrl('');
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText?.(window.location.origin + '#' + post.id);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
    setShowMenu(false);
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reportReasonText.trim()) {
      reportPost(post.id, reportReasonText.trim());
    }
    setShowReportModal(false);
  };

  const handleDeleteConfirm = () => {
    deletePost(post.id);
    setShowDeleteModal(false);
    setShowMenu(false);
  };

  // Get distinct reaction emojis for preview
  const reactionValues = Object.values(post.reactions || {});
  const distinctReactions = Array.from(new Set(reactionValues));

  const currentReactionObj = REACTIONS.find(r => r.type === myReaction);

  const handleToggleComments = () => {
    if (!showComments) {
      setShowComments(true);
      setTimeout(() => {
        commentInputRef.current?.focus();
      }, 100);
    } else {
      setShowComments(false);
    }
  };

  return (
    <article className="bg-white dark:bg-[#242526] overflow-visible">
      {/* Pinned Post Indicator */}
      {post.isPinned && (
        <div className="px-3 pt-2 pb-1 text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1.5 border-b border-gray-100 dark:border-gray-800">
          <Pin size={13} className="rotate-45" />
          <span>Pinned Post</span>
        </div>
      )}

      {/* Post Header */}
      <div className="p-3 flex items-start justify-between">
        <div className="flex items-center gap-2.5">
          <button 
            onClick={handleProfileClick}
            className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-gray-200 dark:border-gray-700 hover:opacity-90 bg-gray-100 dark:bg-gray-800"
          >
            <img
              src={getUserAvatar(author.avatar, author.gender)}
              alt={author.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </button>
          <div>
            <div className="flex items-center gap-1 flex-wrap">
              <button
                onClick={handleProfileClick}
                className="font-bold text-sm text-gray-900 dark:text-white hover:underline text-left"
              >
                {author.name}
              </button>
              {author.isVerified && (
                <span className="text-[#1877F2] text-xs" title="Verified">✓</span>
              )}
              {author.role === 'admin' && (
                <span className="text-[10px] bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 font-bold px-1.5 py-0.2 rounded border border-amber-300 dark:border-amber-700">
                  ADMIN
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
              <span>{formatTime(post.createdAt)}</span>
              <span>•</span>
              {post.privacy === 'public' && <Globe size={11} title="Public" />}
              {post.privacy === 'friends' && <Users size={11} title="Friends" />}
              {post.privacy === 'only_me' && <Lock size={11} title="Only Me" />}
            </div>
          </div>
        </div>

        {/* 3-Dots Menu Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
          >
            <MoreHorizontal size={18} />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-8 z-30 w-44 bg-white dark:bg-[#242526] rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 py-1 text-xs font-medium text-gray-700 dark:text-gray-200 animate-in fade-in zoom-in-95">
              <button
                onClick={handleCopyLink}
                className="w-full px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
              >
                {copiedLink ? <Check size={14} className="text-emerald-500" /> : <Bookmark size={14} />}
                <span>{copiedLink ? 'Copied!' : t('copyLink')}</span>
              </button>

              {(isOwner || isAdmin) && (
                <button
                  onClick={() => {
                    pinPost(post.id);
                    setShowMenu(false);
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                >
                  <Pin size={14} />
                  <span>{post.isPinned ? t('unpinPost') : t('pinPost')}</span>
                </button>
              )}

              <button
                onClick={() => {
                  setShowReportModal(true);
                  setShowMenu(false);
                }}
                className="w-full px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 text-amber-600 dark:text-amber-400"
              >
                <Flag size={14} />
                <span>{t('reportPost')}</span>
              </button>

              {(isOwner || isAdmin) && (
                <button
                  onClick={() => {
                    setShowDeleteModal(true);
                    setShowMenu(false);
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-red-50 dark:hover:bg-red-900/30 flex items-center gap-2 text-red-600 dark:text-red-400 border-t border-gray-100 dark:border-gray-700 mt-1"
                >
                  <Trash2 size={14} />
                  <span>{t('deletePost')}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Post Content */}
      <div className="px-3 pb-2">
        {post.backgroundStyle ? (
          <div className={`w-full min-h-[180px] rounded-lg bg-gradient-to-tr ${post.backgroundStyle} p-6 flex items-center justify-center text-center shadow-inner`}>
            <p className="text-white font-bold text-lg md:text-xl leading-snug break-words">
              {post.content}
            </p>
          </div>
        ) : (
          <p className="text-sm md:text-base text-gray-900 dark:text-gray-100 whitespace-pre-line leading-relaxed break-words">
            {post.content}
          </p>
        )}
      </div>

      {/* Media Attachment (Photo) */}
      {post.mediaUrl && !post.backgroundStyle && (
        <div className="w-full bg-black flex items-center justify-center overflow-hidden max-h-[500px]">
          <img
            src={post.mediaUrl}
            alt="Post attachment"
            referrerPolicy="no-referrer"
            className="w-full h-auto object-contain hover:scale-[1.01] transition-transform duration-300"
          />
        </div>
      )}

      {/* Reaction & Comments Count Bar */}
      {(totalReactions > 0 || totalComments > 0 || post.sharesCount > 0) && (
        <div className="px-3 py-2 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-1.5">
            {totalReactions > 0 && (
              <div className="flex items-center -space-x-1">
                {distinctReactions.slice(0, 3).map((r) => {
                  const rObj = REACTIONS.find(x => x.type === r);
                  return (
                    <span key={r} className="text-xs bg-white dark:bg-gray-800 rounded-full shadow-2xs">
                      {rObj?.emoji || '👍'}
                    </span>
                  );
                })}
              </div>
            )}
            {totalReactions > 0 && (
              <span>{totalReactions}</span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {totalComments > 0 && (
              <button onClick={handleToggleComments} className="hover:underline">
                {totalComments} {t('comments')}
              </button>
            )}
            {post.sharesCount > 0 && (
              <span>{post.sharesCount} {t('shares')}</span>
            )}
          </div>
        </div>
      )}

      {/* Action Buttons Row with Reaction Picker */}
      <div className="px-2 py-1 flex items-center justify-around relative">
        {/* Reaction Popover (Opens on long press or sustained hover) */}
        {showReactionPicker && (
          <div 
            ref={reactionPickerContainerRef}
            onMouseLeave={handleMouseLeave}
            className="absolute -top-12 left-2 z-40 bg-white dark:bg-[#242526] rounded-full shadow-2xl border border-gray-200 dark:border-gray-700 px-2.5 py-1.5 flex items-center gap-2 animate-in fade-in zoom-in-90 slide-in-from-bottom-2 duration-150 select-none"
          >
            {REACTIONS.map(r => (
              <button
                key={r.type}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleReaction(post.id, r.type);
                  setShowReactionPicker(false);
                }}
                className="text-2xl hover:scale-135 active:scale-95 transition-transform duration-150 p-1 flex flex-col items-center hover:-translate-y-1"
                title={r.label}
              >
                <span>{r.emoji}</span>
              </button>
            ))}
          </div>
        )}

        {/* Like/Reaction Button */}
        <button
          type="button"
          onClick={handleLikeClick}
          onMouseDown={handlePressStart}
          onMouseUp={handlePressEnd}
          onTouchStart={handlePressStart}
          onTouchEnd={handlePressEnd}
          onTouchCancel={handlePressEnd}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className={`flex-1 py-1.5 rounded-md select-none hover:bg-gray-100 dark:hover:bg-gray-800 active:bg-gray-200 dark:active:bg-gray-700 flex items-center justify-center gap-1.5 text-xs font-semibold transition-all ${
            currentReactionObj ? currentReactionObj.color : 'text-gray-600 dark:text-gray-300'
          }`}
        >
          {currentReactionObj ? (
            <span className="text-base leading-none animate-in zoom-in-75 duration-150">{currentReactionObj.emoji}</span>
          ) : (
            <ThumbsUp size={16} />
          )}
          <span>{currentReactionObj ? currentReactionObj.label : t('like')}</span>
        </button>

        {/* Comment Button */}
        <button
          type="button"
          onClick={handleToggleComments}
          className="flex-1 py-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center gap-1.5 text-xs font-semibold text-gray-600 dark:text-gray-300 transition-colors"
        >
          <MessageSquare size={16} />
          <span>{t('comment')}</span>
        </button>

        {/* Share Button */}
        <button
          type="button"
          onClick={() => setShowShareModal(true)}
          className="flex-1 py-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center gap-1.5 text-xs font-semibold text-gray-600 dark:text-gray-300 transition-colors"
        >
          <Share2 size={16} />
          <span>{t('share')}</span>
        </button>
      </div>

      {/* Comments Drawer */}
      {showComments && (
        <div className="border-t border-gray-100 dark:border-gray-800 p-3 space-y-3 bg-gray-50/50 dark:bg-[#1c1d1e]/50">
          {/* Write Comment Form */}
          <form onSubmit={handleAddComment} className="flex items-start gap-2">
            <img
              src={currentUser ? getUserAvatar(currentUser.avatar, currentUser.gender) : ''}
              alt={currentUser?.name || ''}
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-full object-cover shrink-0 mt-0.5 border border-gray-300 bg-gray-100 dark:bg-gray-800"
            />
            <div className="flex-1 space-y-1.5">
              <div className="relative">
                <input
                  ref={commentInputRef}
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder={t('writeComment')}
                  className="w-full px-3 py-1.5 pr-8 text-xs rounded-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#242526] text-gray-900 dark:text-white outline-hidden focus:ring-1 focus:ring-[#1877F2]"
                />
                <button
                  type="submit"
                  disabled={!commentText.trim() && !commentImageUrl.trim()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#1877F2] disabled:opacity-30 hover:opacity-80"
                >
                  <Send size={14} />
                </button>
              </div>
            </div>
          </form>

          {/* Comments List */}
          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {post.comments && post.comments.length > 0 ? (
              post.comments.map((c) => (
                <CommentItem
                  key={c.id}
                  postId={post.id}
                  comment={c}
                  isPostOwner={isOwner}
                  isAdmin={isAdmin}
                />
              ))
            ) : (
              <p className="text-center text-xs text-gray-400 py-2">
                No comments yet. Be the first to comment!
              </p>
            )}
          </div>
        </div>
      )}

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white dark:bg-[#242526] rounded-xl shadow-2xl p-4 border border-gray-200 dark:border-gray-700">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <Share2 size={16} className="text-[#1877F2]" />
              Share Post
            </h3>
            <div className="space-y-2 text-xs font-semibold">
              <button
                onClick={() => {
                  sharePost(post.id);
                  setShowShareModal(false);
                }}
                className="w-full py-2.5 px-3 rounded-lg bg-[#1877F2] hover:bg-blue-600 text-white flex items-center justify-center gap-2"
              >
                <Share2 size={14} /> Share to Feed Now
              </button>
              <button
                onClick={() => {
                  handleCopyLink();
                  setShowShareModal(false);
                }}
                className="w-full py-2.5 px-3 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 hover:bg-gray-200 flex items-center justify-center gap-2"
              >
                <Bookmark size={14} /> Copy Post Link
              </button>
              <button
                onClick={() => {
                  startChatWithUser(post.authorId);
                  setShowShareModal(false);
                }}
                className="w-full py-2.5 px-3 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 hover:bg-gray-200 flex items-center justify-center gap-2"
              >
                <Send size={14} /> Send in Messenger
              </button>
              <button
                onClick={() => setShowShareModal(false)}
                className="w-full py-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              >
                {t('cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-[#242526] rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-gray-200 dark:border-gray-700 text-center space-y-4 animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 mx-auto flex items-center justify-center">
              <Trash2 size={24} />
            </div>
            <div>
              <h3 className="font-bold text-base text-gray-900 dark:text-white">
                পোস্টটি মুছে ফেলতে চান?
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                মুছে ফেলার পর পোস্টটি আর ফিরিয়ে আনা যাবে না।
              </p>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 py-2.5 px-4 rounded-xl border border-gray-300 dark:border-gray-600 font-semibold text-xs text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                {t('cancel')}
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="flex-1 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 font-bold text-xs text-white shadow-md transition-colors flex items-center justify-center gap-1.5"
              >
                <Trash2 size={14} /> ডিলিট করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-[#242526] rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-gray-200 dark:border-gray-700 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 border-b border-gray-100 dark:border-gray-700 pb-3">
              <Flag size={18} />
              <h3 className="font-bold text-sm text-gray-900 dark:text-white">
                রিপোর্ট জমা দিন
              </h3>
            </div>
            <form onSubmit={handleReportSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                  রিপোর্টের কারণ নির্বাচন করুন:
                </label>
                <select
                  value={reportReasonText}
                  onChange={(e) => setReportReasonText(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden"
                >
                  <option value="স্প্যাম বা বিভ্রান্তিকর তথ্য">স্প্যাম বা বিভ্রান্তিকর তথ্য</option>
                  <option value="আপত্তিকর বা অশোভন কনটেন্ট">আপত্তিকর বা অশোভন কনটেন্ট</option>
                  <option value="হিংসাত্মক বা উসকানিমূলক বার্তা">হিংসাত্মক বা উসকানিমূলক বার্তা</option>
                  <option value="অন্যের অধিকার লঙ্ঘন বা নকল">অন্যের অধিকার লঙ্ঘন বা নকল</option>
                  <option value="অন্যান্য কারণ">অন্যান্য কারণ</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="flex-1 py-2 px-3 rounded-xl border border-gray-300 dark:border-gray-600 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-xs font-bold text-white shadow-xs"
                >
                  জমা দিন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </article>
  );
};

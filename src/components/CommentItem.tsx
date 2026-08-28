import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Comment, CommentReply, ReactionType } from '../types';
import { ThumbsUp, Trash2, CornerDownRight, Send, X, MoreHorizontal } from 'lucide-react';
import { getUserAvatar } from '../utils/avatars';

interface CommentItemProps {
  postId: string;
  comment: Comment;
  isPostOwner: boolean;
  isAdmin: boolean;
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

export const CommentItem: React.FC<CommentItemProps> = ({ postId, comment, isPostOwner, isAdmin }) => {
  const { 
    users, 
    currentUser, 
    deleteComment, 
    reactToComment, 
    replyToComment, 
    deleteReply, 
    reactToReply,
    setSelectedUserId,
    setActiveTab,
    t 
  } = useApp();

  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [activeReplyReactionPickerId, setActiveReplyReactionPickerId] = useState<string | null>(null);

  // Refs for comment long press
  const commentPressTimer = useRef<NodeJS.Timeout | null>(null);
  const isCommentLongPressed = useRef(false);
  const commentHoverTimer = useRef<NodeJS.Timeout | null>(null);
  const commentPickerRef = useRef<HTMLDivElement | null>(null);

  // Refs for reply long press
  const replyPressTimer = useRef<NodeJS.Timeout | null>(null);
  const isReplyLongPressed = useRef(false);
  const replyHoverTimer = useRef<NodeJS.Timeout | null>(null);
  const replyInputRef = useRef<HTMLInputElement | null>(null);

  // Close reaction pickers on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (commentPickerRef.current && !commentPickerRef.current.contains(e.target as Node)) {
        setShowReactionPicker(false);
      }
      if (activeReplyReactionPickerId) {
        setActiveReplyReactionPickerId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [activeReplyReactionPickerId]);

  const author = users.find(u => String(u.id) === String(comment.authorId));
  if (!author) return null;

  const canDelete = currentUser ? (currentUser.id === comment.authorId || isPostOwner || isAdmin) : false;
  const myCommentReaction = currentUser ? (comment.reactions?.[currentUser.id] as ReactionType | undefined) : undefined;
  const currentReactionObj = REACTIONS.find(r => r.type === myCommentReaction);

  // Format relative time
  const formatTime = (time: number) => {
    const diff = Math.floor((Date.now() - time) / 1000);
    if (diff < 60) return t('justNow');
    if (diff < 3600) return `${Math.floor(diff / 60)}${t('minAgo')}`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}${t('hrAgo')}`;
    return `${Math.floor(diff / 86400)}${t('daysAgo')}`;
  };

  // Reactions summary for comment
  const commentReactions = comment.reactions || {};
  const totalCommentReactions = Object.keys(commentReactions).length;
  const distinctCommentReactions = Array.from(new Set(Object.values(commentReactions)));

  // Comment Like/Reaction press handlers
  const handleCommentPressStart = () => {
    isCommentLongPressed.current = false;
    if (commentPressTimer.current) clearTimeout(commentPressTimer.current);
    commentPressTimer.current = setTimeout(() => {
      isCommentLongPressed.current = true;
      setShowReactionPicker(true);
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        try { navigator.vibrate(25); } catch {}
      }
    }, 400);
  };

  const handleCommentPressEnd = () => {
    if (commentPressTimer.current) {
      clearTimeout(commentPressTimer.current);
      commentPressTimer.current = null;
    }
  };

  const handleCommentLikeClick = (e: React.MouseEvent) => {
    if (isCommentLongPressed.current) {
      isCommentLongPressed.current = false;
      return;
    }
    if (showReactionPicker) {
      setShowReactionPicker(false);
      return;
    }
    reactToComment(postId, comment.id, myCommentReaction ? myCommentReaction : 'like');
  };

  // Reply submit handler
  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    replyToComment(postId, comment.id, replyText.trim());
    setReplyText('');
    setShowReplyBox(false);
  };

  const handleProfileClick = (userId: string) => {
    setSelectedUserId(userId);
    setActiveTab('profile');
  };

  return (
    <div className="space-y-1.5 group/comment">
      {/* Main Comment Row */}
      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={() => handleProfileClick(author.id)}
          className="w-7 h-7 rounded-full overflow-hidden shrink-0 mt-0.5 border border-gray-200 dark:border-gray-700 hover:opacity-90 bg-gray-100 dark:bg-gray-800"
        >
          <img
            src={getUserAvatar(author.avatar, author.gender)}
            alt={author.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </button>

        <div className="flex-1 min-w-0">
          {/* Bubble & Reaction badge */}
          <div className="relative inline-block max-w-full">
            <div className="bg-gray-100 dark:bg-[#2e2f30] rounded-2xl px-3 py-2 text-xs">
              <button
                type="button"
                onClick={() => handleProfileClick(author.id)}
                className="font-bold text-gray-900 dark:text-white hover:underline flex items-center gap-1 text-left"
              >
                <span>{author.name}</span>
                {author.isVerified && (
                  <span className="text-[#1877F2] text-[10px]">✓</span>
                )}
                {author.role === 'admin' && (
                  <span className="text-[9px] bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 font-bold px-1 py-0.2 rounded">
                    ADMIN
                  </span>
                )}
              </button>
              <p className="text-gray-800 dark:text-gray-200 mt-0.5 whitespace-pre-wrap break-words leading-relaxed">
                {comment.text}
              </p>
            </div>

            {/* Total Reactions Floating Badge */}
            {totalCommentReactions > 0 && (
              <div 
                className="absolute -bottom-2.5 right-1.5 bg-white dark:bg-[#242526] border border-gray-200 dark:border-gray-700 rounded-full shadow-xs px-1.5 py-0.5 flex items-center gap-0.5 text-[10px] text-gray-600 dark:text-gray-300 select-none z-10"
                title={`${totalCommentReactions} reactions`}
              >
                <div className="flex items-center -space-x-1">
                  {distinctCommentReactions.slice(0, 3).map((r) => {
                    const rObj = REACTIONS.find(x => x.type === r);
                    return (
                      <span key={r} className="text-xs leading-none">
                        {rObj?.emoji || '👍'}
                      </span>
                    );
                  })}
                </div>
                {totalCommentReactions > 1 && (
                  <span className="font-semibold ml-0.5 text-[10px]">{totalCommentReactions}</span>
                )}
              </div>
            )}
          </div>

          {/* Comment Actions Row */}
          <div className="relative flex items-center gap-3.5 text-[11px] text-gray-500 dark:text-gray-400 mt-1 px-2 font-semibold">
            {/* Reaction Popover for Comment */}
            {showReactionPicker && (
              <div
                ref={commentPickerRef}
                className="absolute -top-10 left-0 z-30 bg-white dark:bg-[#242526] rounded-full shadow-xl border border-gray-200 dark:border-gray-700 px-2 py-1 flex items-center gap-1.5 animate-in fade-in zoom-in-90 duration-150 select-none"
              >
                {REACTIONS.map(r => (
                  <button
                    key={r.type}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      reactToComment(postId, comment.id, r.type);
                      setShowReactionPicker(false);
                    }}
                    className="text-xl hover:scale-130 active:scale-95 transition-transform duration-150 p-0.5 hover:-translate-y-0.5"
                    title={r.label}
                  >
                    <span>{r.emoji}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Like/React Button */}
            <button
              type="button"
              onClick={handleCommentLikeClick}
              onMouseDown={handleCommentPressStart}
              onMouseUp={handleCommentPressEnd}
              onTouchStart={handleCommentPressStart}
              onTouchEnd={handleCommentPressEnd}
              onTouchCancel={handleCommentPressEnd}
              onMouseEnter={() => {
                if (commentHoverTimer.current) clearTimeout(commentHoverTimer.current);
                commentHoverTimer.current = setTimeout(() => setShowReactionPicker(true), 600);
              }}
              onMouseLeave={() => {
                if (commentHoverTimer.current) clearTimeout(commentHoverTimer.current);
                handleCommentPressEnd();
              }}
              className={`hover:underline select-none flex items-center gap-1 transition-colors ${
                currentReactionObj ? currentReactionObj.color + ' font-bold' : 'hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              {currentReactionObj ? (
                <span>{currentReactionObj.emoji} {currentReactionObj.label}</span>
              ) : (
                <span>{t('like')}</span>
              )}
            </button>

            {/* Reply Button */}
            <button
              type="button"
              onClick={() => {
                setShowReplyBox(!showReplyBox);
                setTimeout(() => replyInputRef.current?.focus(), 50);
              }}
              className="hover:underline hover:text-gray-800 dark:hover:text-gray-200 text-[#1877F2] font-semibold"
            >
              {t('reply')}
            </button>

            {/* Timestamp */}
            <span className="font-normal text-gray-400 dark:text-gray-500">
              {formatTime(comment.createdAt)}
            </span>

            {/* Delete button */}
            {canDelete && (
              <button
                type="button"
                onClick={() => deleteComment(postId, comment.id)}
                className="text-red-500 hover:underline font-normal"
              >
                {t('delete')}
              </button>
            )}
          </div>

          {/* Nested Replies Section */}
          {comment.replies && comment.replies.length > 0 && (
            <div className="mt-2.5 ml-1 pl-3 border-l-2 border-gray-200 dark:border-gray-700 space-y-2.5">
              {comment.replies.map((reply: CommentReply) => {
                const replyAuthor = users.find(u => String(u.id) === String(reply.authorId));
                if (!replyAuthor) return null;

                const canDeleteReply = currentUser ? (currentUser.id === reply.authorId || isPostOwner || isAdmin) : false;
                const myReplyReaction = currentUser ? (reply.reactions?.[currentUser.id] as ReactionType | undefined) : undefined;
                const replyReactionObj = REACTIONS.find(r => r.type === myReplyReaction);

                const replyReactions = reply.reactions || {};
                const totalReplyReactions = Object.keys(replyReactions).length;
                const distinctReplyReactions = Array.from(new Set(Object.values(replyReactions)));

                return (
                  <div key={reply.id} className="flex items-start gap-2 group/reply">
                    <button
                      type="button"
                      onClick={() => handleProfileClick(replyAuthor.id)}
                      className="w-6 h-6 rounded-full overflow-hidden shrink-0 mt-0.5 border border-gray-200 dark:border-gray-700 hover:opacity-90 bg-gray-100 dark:bg-gray-800"
                    >
                      <img
                        src={getUserAvatar(replyAuthor.avatar, replyAuthor.gender)}
                        alt={replyAuthor.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>

                    <div className="flex-1 min-w-0">
                      {/* Reply Bubble */}
                      <div className="relative inline-block max-w-full">
                        <div className="bg-gray-100 dark:bg-[#2e2f30] rounded-2xl px-2.5 py-1.5 text-xs">
                          <button
                            type="button"
                            onClick={() => handleProfileClick(replyAuthor.id)}
                            className="font-bold text-gray-900 dark:text-white hover:underline flex items-center gap-1 text-left"
                          >
                            <span>{replyAuthor.name}</span>
                            {replyAuthor.isVerified && (
                              <span className="text-[#1877F2] text-[10px]">✓</span>
                            )}
                            {replyAuthor.role === 'admin' && (
                              <span className="text-[9px] bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 font-bold px-1 py-0.2 rounded">
                                ADMIN
                              </span>
                            )}
                          </button>
                          <p className="text-gray-800 dark:text-gray-200 mt-0.5 whitespace-pre-wrap break-words leading-relaxed">
                            {reply.text}
                          </p>
                        </div>

                        {/* Reply Reactions Floating Badge */}
                        {totalReplyReactions > 0 && (
                          <div 
                            className="absolute -bottom-2 right-1 bg-white dark:bg-[#242526] border border-gray-200 dark:border-gray-700 rounded-full shadow-xs px-1.5 py-0.5 flex items-center gap-0.5 text-[10px] text-gray-600 dark:text-gray-300 select-none z-10"
                            title={`${totalReplyReactions} reactions`}
                          >
                            <div className="flex items-center -space-x-1">
                              {distinctReplyReactions.slice(0, 3).map((r) => {
                                const rObj = REACTIONS.find(x => x.type === r);
                                return (
                                  <span key={r} className="text-xs leading-none">
                                    {rObj?.emoji || '👍'}
                                  </span>
                                );
                              })}
                            </div>
                            {totalReplyReactions > 1 && (
                              <span className="font-semibold ml-0.5 text-[9px]">{totalReplyReactions}</span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Reply Actions Row */}
                      <div className="relative flex items-center gap-3 text-[11px] text-gray-500 dark:text-gray-400 mt-1 px-1.5 font-semibold">
                        {/* Reply Reaction Popover */}
                        {activeReplyReactionPickerId === reply.id && (
                          <div
                            className="absolute -top-10 left-0 z-30 bg-white dark:bg-[#242526] rounded-full shadow-xl border border-gray-200 dark:border-gray-700 px-2 py-1 flex items-center gap-1.5 animate-in fade-in zoom-in-90 duration-150 select-none"
                          >
                            {REACTIONS.map(r => (
                              <button
                                key={r.type}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  reactToReply(postId, comment.id, reply.id, r.type);
                                  setActiveReplyReactionPickerId(null);
                                }}
                                className="text-xl hover:scale-130 active:scale-95 transition-transform duration-150 p-0.5 hover:-translate-y-0.5"
                                title={r.label}
                              >
                                <span>{r.emoji}</span>
                              </button>
                            ))}
                          </div>
                        )}

                        {/* Reply Like/React Button */}
                        <button
                          type="button"
                          onClick={() => {
                            if (isReplyLongPressed.current) {
                              isReplyLongPressed.current = false;
                              return;
                            }
                            reactToReply(postId, comment.id, reply.id, myReplyReaction ? myReplyReaction : 'like');
                          }}
                          onMouseDown={() => {
                            isReplyLongPressed.current = false;
                            if (replyPressTimer.current) clearTimeout(replyPressTimer.current);
                            replyPressTimer.current = setTimeout(() => {
                              isReplyLongPressed.current = true;
                              setActiveReplyReactionPickerId(reply.id);
                            }, 400);
                          }}
                          onMouseUp={() => {
                            if (replyPressTimer.current) clearTimeout(replyPressTimer.current);
                          }}
                          onTouchStart={() => {
                            isReplyLongPressed.current = false;
                            if (replyPressTimer.current) clearTimeout(replyPressTimer.current);
                            replyPressTimer.current = setTimeout(() => {
                              isReplyLongPressed.current = true;
                              setActiveReplyReactionPickerId(reply.id);
                            }, 400);
                          }}
                          onTouchEnd={() => {
                            if (replyPressTimer.current) clearTimeout(replyPressTimer.current);
                          }}
                          className={`hover:underline select-none flex items-center gap-1 transition-colors ${
                            replyReactionObj ? replyReactionObj.color + ' font-bold' : 'hover:text-gray-800 dark:hover:text-gray-200'
                          }`}
                        >
                          {replyReactionObj ? (
                            <span>{replyReactionObj.emoji} {replyReactionObj.label}</span>
                          ) : (
                            <span>{t('like')}</span>
                          )}
                        </button>

                        {/* Sub-reply button */}
                        <button
                          type="button"
                          onClick={() => {
                            setShowReplyBox(true);
                            setReplyText(`@${replyAuthor.name} `);
                            setTimeout(() => replyInputRef.current?.focus(), 50);
                          }}
                          className="hover:underline hover:text-gray-800 dark:hover:text-gray-200 text-[#1877F2] font-semibold"
                        >
                          {t('reply')}
                        </button>

                        <span className="font-normal text-gray-400 dark:text-gray-500">
                          {formatTime(reply.createdAt)}
                        </span>

                        {canDeleteReply && (
                          <button
                            type="button"
                            onClick={() => deleteReply(postId, comment.id, reply.id)}
                            className="text-red-500 hover:underline font-normal"
                          >
                            {t('delete')}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Inline Reply Input Box */}
          {showReplyBox && (
            <form onSubmit={handleSendReply} className="mt-2.5 flex items-center gap-2 pl-3 border-l-2 border-blue-400 animate-in fade-in slide-in-from-top-1 duration-150">
              <img
                src={currentUser ? getUserAvatar(currentUser.avatar, currentUser.gender) : ''}
                alt={currentUser?.name || ''}
                referrerPolicy="no-referrer"
                className="w-6 h-6 rounded-full object-cover shrink-0 border border-gray-300 bg-gray-100 dark:bg-gray-800"
              />
              <div className="flex-1 relative flex items-center">
                <input
                  ref={replyInputRef}
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Reply to ${author.name}...`}
                  className="w-full px-3 py-1 text-xs rounded-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#242526] text-gray-900 dark:text-white outline-hidden focus:ring-1 focus:ring-[#1877F2] pr-14"
                />
                <div className="absolute right-1.5 flex items-center gap-1">
                  <button
                    type="submit"
                    disabled={!replyText.trim()}
                    className="p-1 text-[#1877F2] disabled:opacity-30 hover:opacity-80"
                  >
                    <Send size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowReplyBox(false);
                      setReplyText('');
                    }}
                    className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                  >
                    <X size={13} />
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

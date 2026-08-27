import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Search, ArrowLeft, Send, Mic, Image as ImageIcon, ThumbsUp, 
  Check, CheckCheck, Play, Pause, Phone, Video, Clock, X, PhoneCall, VideoOff
} from 'lucide-react';
import { getUserAvatar } from '../utils/avatars';

export const MessengerLite: React.FC = () => {
  const { 
    conversations, 
    users, 
    currentUser, 
    activeChatId, 
    setActiveChatId, 
    sendMessage, 
    setSelectedUserId,
    setActiveTab,
    onlineUserIds,
    typingUsers,
    sendTypingIndicator,
    markChatRead,
    t 
  } = useApp();

  const [messageText, setMessageText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [callModal, setCallModal] = useState<{ type: 'audio' | 'video'; user: any } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<any>(null);

  // Auto scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversations, activeChatId, typingUsers]);

  // Voice recording timer simulation
  useEffect(() => {
    let timer: any;
    if (isRecording) {
      timer = setInterval(() => {
        setRecordingSeconds(s => s + 1);
      }, 1000);
    } else {
      setRecordingSeconds(0);
    }
    return () => clearInterval(timer);
  }, [isRecording]);

  // Identify target user & active conversation
  let targetUserId = '';
  let activeConversation: any = null;

  if (activeChatId) {
    if (activeChatId.startsWith('new_')) {
      targetUserId = activeChatId.replace('new_', '');
      activeConversation = conversations.find(c => 
        currentUser && c.participantIds.includes(currentUser.id) && c.participantIds.includes(targetUserId)
      );
    } else {
      activeConversation = conversations.find(c => c.id === activeChatId);
      targetUserId = activeConversation?.participantIds.find((id: string) => id !== currentUser?.id) || '';
    }
  }

  const targetUser = targetUserId ? users.find(u => u.id === targetUserId) : null;
  const isTargetOnline = targetUserId ? onlineUserIds.includes(targetUserId) : false;
  const isTargetTyping = targetUserId ? Boolean(typingUsers[targetUserId]) : false;

  // Mark conversation as read when viewing it
  useEffect(() => {
    if (activeChatId && !activeChatId.startsWith('new_') && currentUser) {
      markChatRead(activeChatId);
    }
  }, [activeChatId, currentUser]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageText(e.target.value);

    if (targetUserId) {
      sendTypingIndicator(targetUserId, true);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        sendTypingIndicator(targetUserId, false);
      }, 2000);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || (!activeChatId && !targetUserId)) return;
    if (targetUserId) sendTypingIndicator(targetUserId, false);
    sendMessage(activeChatId || `new_${targetUserId}`, messageText.trim());
    setMessageText('');
  };

  const handleSendThumbsUp = () => {
    if (!activeChatId && !targetUserId) return;
    sendMessage(activeChatId || `new_${targetUserId}`, '👍');
  };

  const handleSendVoiceNote = () => {
    if (!activeChatId && !targetUserId) return;
    setIsRecording(false);
    sendMessage(activeChatId || `new_${targetUserId}`, undefined, undefined, true, Math.max(recordingSeconds, 3));
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || (!activeChatId && !targetUserId)) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        sendMessage(activeChatId || `new_${targetUserId}`, undefined, reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Filter conversations
  const filteredConvs = conversations.filter(c => {
    const otherId = c.participantIds.find(id => id !== currentUser?.id);
    const otherUser = users.find(u => u.id === otherId);
    if (!otherUser) return false;
    if (!searchQuery.trim()) return true;
    return otherUser.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (otherUser.username && otherUser.username.toLowerCase().includes(searchQuery.toLowerCase()));
  });

  // When searching, also find friends and users to chat with
  const searchedOtherUsers = searchQuery.trim()
    ? users.filter(u => {
        if (!currentUser || u.id === currentUser.id) return false;
        const matchesName = u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (u.username && u.username.toLowerCase().includes(searchQuery.toLowerCase()));
        if (!matchesName) return false;
        const hasExistingConv = conversations.some(c => 
          c.participantIds.includes(currentUser.id) && c.participantIds.includes(u.id)
        );
        return !hasExistingConv;
      })
    : [];

  return (
    <div className="w-full flex-1 min-h-0 h-full flex flex-col overflow-hidden relative">
      <div className="flex-1 min-h-0 h-full flex flex-col overflow-hidden relative">
        
        {/* Calling Modal Simulation */}
        {callModal && (
          <div className="absolute inset-0 z-50 bg-gray-950/90 flex flex-col items-center justify-between p-8 text-white backdrop-blur-xs">
            <div className="text-center pt-8">
              <div className="relative inline-block mb-4">
                <img
                  src={getUserAvatar(callModal.user.avatar, callModal.user.gender)}
                  alt={callModal.user.name}
                  className="w-24 h-24 rounded-full object-cover border-4 border-blue-500/40 shadow-xl"
                />
                <div className="absolute inset-0 rounded-full border-2 border-blue-400 animate-ping opacity-60 pointer-events-none" />
              </div>
              <h3 className="text-xl font-bold">{callModal.user.name}</h3>
              <p className="text-sm text-gray-300 mt-1">
                {callModal.type === 'video' ? 'ভিডিও কলিং হচ্ছে...' : 'অডিও কলিং হচ্ছে...'}
              </p>
            </div>

            <div className="flex items-center gap-6 pb-6">
              <button
                onClick={() => setCallModal(null)}
                className="w-14 h-14 rounded-full bg-red-600 hover:bg-red-700 flex items-center justify-center shadow-lg transition-transform active:scale-95"
              >
                <PhoneCall size={24} className="rotate-[135deg]" />
              </button>
            </div>
          </div>
        )}

        {/* If viewing a specific active chat */}
        {activeChatId && targetUser ? (
          <div className="flex-1 flex flex-col h-full min-h-0">
            {/* Chat Top Header - NON-SCROLLING */}
            <div className="shrink-0 px-3 py-2.5 bg-white dark:bg-[#242526] border-b border-gray-200 dark:border-gray-700 flex items-center justify-between shadow-2xs z-10">
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setActiveChatId(null)}
                  className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                >
                  <ArrowLeft size={20} />
                </button>
                <div 
                  onClick={() => {
                    setSelectedUserId(targetUser.id);
                    setActiveTab('profile');
                  }}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <div className="relative">
                    <img
                      src={getUserAvatar(targetUser.avatar, targetUser.gender)}
                      alt={targetUser.name}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800"
                    />
                    <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border border-white dark:border-[#242526] ${isTargetOnline ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                  </div>
                  <div>
                    <p className="font-bold text-xs sm:text-sm text-gray-900 dark:text-white leading-tight flex items-center gap-1">
                      {targetUser.name}
                      {targetUser.isVerified && <span className="text-blue-500 text-xs">✓</span>}
                    </p>
                    <p className={`text-[10px] font-medium flex items-center gap-1 ${isTargetOnline ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400'}`}>
                      {isTargetTyping ? (
                        <span className="text-blue-500 font-semibold animate-pulse">টাইপ করছেন...</span>
                      ) : isTargetOnline ? (
                        t('activeNow')
                      ) : (
                        'অফলাইন'
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Call Buttons */}
              <div className="flex items-center gap-2 text-[#1877F2]">
                <button 
                  onClick={() => setCallModal({ type: 'audio', user: targetUser })}
                  className="p-2 rounded-full hover:bg-blue-50 dark:hover:bg-gray-700"
                  title="Audio Call"
                >
                  <Phone size={17} />
                </button>
                <button 
                  onClick={() => setCallModal({ type: 'video', user: targetUser })}
                  className="p-2 rounded-full hover:bg-blue-50 dark:hover:bg-gray-700"
                  title="Video Call"
                >
                  <Video size={17} />
                </button>
              </div>
            </div>

            {/* Messages Thread Container - ONLY THIS SCROLLS */}
            <div className="flex-1 min-h-0 p-3 overflow-y-auto space-y-2.5 bg-gray-50/70 dark:bg-[#18191a]">
              {activeConversation?.messages && activeConversation.messages.length > 0 ? (
                activeConversation.messages.map((msg: any) => {
                  const isMe = currentUser && msg.senderId === currentUser.id;

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[78%] rounded-2xl px-3 py-2 text-xs shadow-2xs ${
                          isMe
                            ? 'bg-[#1877F2] text-white rounded-br-xs'
                            : 'bg-white dark:bg-[#3a3b3c] text-gray-900 dark:text-white rounded-bl-xs border border-gray-200 dark:border-gray-700'
                        }`}
                      >
                        {/* Text */}
                        {msg.text && (
                          <p className={`whitespace-pre-wrap break-words leading-relaxed ${msg.text === '👍' ? 'text-2xl' : ''}`}>
                            {msg.text}
                          </p>
                        )}

                        {/* Image */}
                        {msg.mediaUrl && (
                          <img
                            src={msg.mediaUrl}
                            alt="Attachment"
                            referrerPolicy="no-referrer"
                            className="rounded-lg max-h-48 w-auto object-cover mt-1 cursor-pointer hover:opacity-95"
                            onClick={() => window.open(msg.mediaUrl, '_blank')}
                          />
                        )}

                        {/* Voice Note Simulation */}
                        {msg.isAudio && (
                          <div className="flex items-center gap-2 py-1 min-w-[140px]">
                            <button
                              type="button"
                              onClick={() => setPlayingAudioId(playingAudioId === msg.id ? null : msg.id)}
                              className={`w-7 h-7 rounded-full flex items-center justify-center ${
                                isMe ? 'bg-white text-[#1877F2]' : 'bg-[#1877F2] text-white'
                              }`}
                            >
                              {playingAudioId === msg.id ? <Pause size={13} /> : <Play size={13} className="ml-0.5" />}
                            </button>
                            <div className="flex-1">
                              <div className="flex items-center gap-1">
                                {[3, 7, 4, 8, 12, 6, 9, 5, 11, 4].map((h, i) => (
                                  <div
                                    key={i}
                                    className={`w-1 rounded-full ${isMe ? 'bg-white/80' : 'bg-blue-500'}`}
                                    style={{ height: `${h + (playingAudioId === msg.id ? Math.random() * 6 : 0)}px` }}
                                  />
                                ))}
                              </div>
                              <span className="text-[9px] opacity-80 block mt-0.5">
                                0:0{msg.audioDuration || 4}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Status receipt */}
                      {isMe && (
                        <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5 pr-1">
                          {msg.status === 'sending' ? (
                            <span className="flex items-center gap-0.5 text-gray-400">
                              <Clock size={10} className="animate-spin" /> পাঠানো হচ্ছে...
                            </span>
                          ) : msg.status === 'seen' ? (
                            <span className="text-[#1877F2] flex items-center gap-0.5">
                              <CheckCheck size={11} /> {t('seen')}
                            </span>
                          ) : (
                            <span className="flex items-center gap-0.5 text-gray-400">
                              <Check size={11} />
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-400">
                  <img
                    src={getUserAvatar(targetUser.avatar, targetUser.gender)}
                    alt={targetUser.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-full object-cover mb-2 border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800"
                  />
                  <p className="font-bold text-sm text-gray-800 dark:text-gray-200">{targetUser.name}</p>
                  <p className="text-xs text-gray-500">@{targetUser.username} {targetUser.livesIn ? `• ${targetUser.livesIn}` : ''}</p>
                  <p className="text-[12px] text-blue-500 dark:text-blue-400 font-medium mt-3 bg-blue-50 dark:bg-blue-950/40 px-3 py-1.5 rounded-full">
                    কথোপকথন শুরু করতে মেসেজ পাঠান 👋
                  </p>
                </div>
              )}

              {/* Typing indicator bubble */}
              {isTargetTyping && (
                <div className="flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-[#3a3b3c] rounded-2xl rounded-bl-xs w-fit text-xs text-gray-500 shadow-2xs border border-gray-200 dark:border-gray-700 animate-fadeIn">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce [animation-delay:0.4s]" />
                  <span className="text-[10px] ml-1 text-gray-600 dark:text-gray-300 font-medium">{targetUser.name} টাইপ করছেন...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Recording audio bar mode */}
            {isRecording ? (
              <div className="shrink-0 p-3 bg-red-50 dark:bg-red-950/40 border-t border-red-200 dark:border-red-900 flex items-center justify-between animate-pulse">
                <div className="flex items-center gap-2 text-red-600 dark:text-red-400 text-xs font-bold">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" />
                  <span>ভয়েস নোট রেকর্ড হচ্ছে... (0:0{recordingSeconds})</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsRecording(false)}
                    className="px-2.5 py-1 text-xs bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded font-semibold"
                  >
                    বাতিল
                  </button>
                  <button
                    onClick={handleSendVoiceNote}
                    className="px-3 py-1 text-xs bg-red-600 hover:bg-red-700 text-white rounded font-bold"
                  >
                    পাঠান
                  </button>
                </div>
              </div>
            ) : (
              /* Message Input Bar - FIXED / NON-SCROLLING */
              <form onSubmit={handleSend} className="shrink-0 p-2.5 bg-white dark:bg-[#242526] border-t border-gray-200 dark:border-gray-700 flex items-center gap-1.5">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageFileChange}
                  accept="image/*"
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
                  title="ছবি পাঠান"
                >
                  <ImageIcon size={18} />
                </button>

                <button
                  type="button"
                  onClick={() => setIsRecording(true)}
                  className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
                  title="ভয়েস রেকর্ড করুন"
                >
                  <Mic size={18} />
                </button>

                <input
                  type="text"
                  value={messageText}
                  onChange={handleInputChange}
                  placeholder={t('typeMessage')}
                  className="flex-1 px-3.5 py-2 text-xs rounded-full bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden border border-gray-200 dark:border-gray-700 focus:ring-1 focus:ring-blue-500"
                />

                {messageText.trim() ? (
                  <button
                    type="submit"
                    className="w-8 h-8 rounded-full bg-[#1877F2] text-white flex items-center justify-center hover:bg-blue-600 shrink-0 shadow-2xs transition-transform active:scale-95"
                  >
                    <Send size={14} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSendThumbsUp}
                    className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-[#1877F2] transition-transform active:scale-110"
                  >
                    <ThumbsUp size={18} />
                  </button>
                )}
              </form>
            )}
          </div>
        ) : (
          /* Conversation List */
          <div className="flex-1 flex flex-col h-full min-h-0">
            {/* Header & Search - FIXED / NON-SCROLLING */}
            <div className="shrink-0 p-3 bg-white dark:bg-[#242526] border-b border-gray-200 dark:border-gray-700 space-y-2 z-10">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-gray-900 dark:text-white">
                  {t('messages')} (Messenger Lite)
                </h2>
                <div className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full text-xs font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>{onlineUserIds.length} অনলাইন</span>
                </div>
              </div>

              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="মেসেঞ্জারে খুঁজুন বা বন্ধুদের সার্চ করুন..."
                  className="w-full pl-8 pr-8 py-1.5 text-xs rounded-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-hidden focus:ring-1 focus:ring-blue-500"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* Chat List - ONLY THIS AREA SCROLLS */}
            <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800 bg-white dark:bg-[#242526]">
              {/* Existing Conversations */}
              {filteredConvs.length > 0 && (
                <div>
                  {searchQuery && (
                    <div className="px-3 py-1.5 bg-gray-50 dark:bg-gray-800/50 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                      কথোপকথন ({filteredConvs.length})
                    </div>
                  )}
                  {filteredConvs.map((c) => {
                    const otherId = currentUser ? c.participantIds.find(id => id !== currentUser.id) : null;
                    const otherUser = users.find(u => u.id === otherId);
                    if (!otherUser) return null;

                    const isOnline = otherId ? onlineUserIds.includes(otherId) : false;
                    const isTyping = otherId ? Boolean(typingUsers[otherId]) : false;

                    return (
                      <div
                        key={c.id}
                        onClick={() => setActiveChatId(c.id)}
                        className="p-3 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-800/60 cursor-pointer transition-colors"
                      >
                        <div className="relative shrink-0">
                          <img
                            src={getUserAvatar(otherUser.avatar, otherUser.gender)}
                            alt={otherUser.name}
                            referrerPolicy="no-referrer"
                            className="w-12 h-12 rounded-full object-cover border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800"
                          />
                          <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-[#242526] ${isOnline ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-0.5">
                            <p className="font-bold text-xs sm:text-sm text-gray-900 dark:text-white truncate flex items-center gap-1">
                              {otherUser.name}
                              {otherUser.isVerified && <span className="text-blue-500 text-xs">✓</span>}
                            </p>
                            <span className="text-[10px] text-gray-400">
                              {new Date(c.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            {isTyping ? (
                              <p className="text-xs text-blue-500 font-semibold truncate pr-2 animate-pulse">
                                টাইপ করছেন...
                              </p>
                            ) : (
                              <p className={`text-xs truncate pr-2 ${Boolean(c.unreadCount && c.unreadCount > 0) ? 'font-bold text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>
                                {c.lastMessage || 'মেসেজ পাঠান'}
                              </p>
                            )}
                            {Boolean(c.unreadCount && c.unreadCount > 0) && (
                              <span className="w-4 h-4 bg-[#1877F2] text-white text-[10px] font-bold rounded-full flex items-center justify-center shrink-0">
                                {c.unreadCount}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Other searched friends/users to start a new chat */}
              {searchQuery.trim() && searchedOtherUsers.length > 0 && (
                <div>
                  <div className="px-3 py-1.5 bg-gray-50 dark:bg-gray-800/50 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                    অন্যান্য বন্ধু ও ব্যবহারকারী ({searchedOtherUsers.length})
                  </div>
                  {searchedOtherUsers.map((user) => {
                    const isOnline = onlineUserIds.includes(user.id);
                    return (
                      <div
                        key={user.id}
                        onClick={() => setActiveChatId(`new_${user.id}`)}
                        className="p-3 flex items-center gap-3 hover:bg-blue-50/50 dark:hover:bg-gray-800/60 cursor-pointer transition-colors"
                      >
                        <div className="relative shrink-0">
                          <img
                            src={getUserAvatar(user.avatar, user.gender)}
                            alt={user.name}
                            referrerPolicy="no-referrer"
                            className="w-12 h-12 rounded-full object-cover border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800"
                          />
                          <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-[#242526] ${isOnline ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-xs sm:text-sm text-gray-900 dark:text-white truncate flex items-center gap-1">
                            {user.name}
                            {user.isVerified && <span className="text-blue-500 text-xs">✓</span>}
                          </p>
                          <p className="text-xs text-blue-500 dark:text-blue-400 font-medium truncate">
                            নতুন মেসেজ শুরু করতে ট্যাপ করুন
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Empty state when no conversations and not searching */}
              {filteredConvs.length === 0 && searchedOtherUsers.length === 0 && (
                <div className="p-8 text-center text-xs text-gray-400 flex flex-col items-center justify-center h-48">
                  {searchQuery ? (
                    <p>"{searchQuery}" দিয়ে কোনো আইডি বা মেসেজ পাওয়া যায়নি।</p>
                  ) : (
                    <p>কোনো পূর্ববর্তী কনভারশেসন নেই। সার্চ বক্সে বন্ধুদের নাম লিখে চ্যাট শুরু করুন!</p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { 
  User, Post, Story, Conversation, MarketplaceItem, Group, 
  NotificationItem, ReportTicket, SiteSettings, TabType, Language, 
  ReactionType, ChatMessage 
} from '../types';
import { translations } from '../data/translations';
import { api } from '../services/api';
import { realtime } from '../services/websocket';
import confetti from 'canvas-confetti';

function playIncomingSound() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.25);
  } catch {}
}

function playSendSound() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, ctx.currentTime);
    osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.06);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.18);
  } catch {}
}

interface AppContextType {
  currentUser: User | null;
  isAuthenticated: boolean;
  isAdminAuthenticated: boolean;
  users: User[];
  posts: Post[];
  stories: Story[];
  conversations: Conversation[];
  marketplaceItems: MarketplaceItem[];
  groups: Group[];
  notifications: NotificationItem[];
  reports: ReportTicket[];
  siteSettings: SiteSettings;
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  selectedUserId: string | null;
  setSelectedUserId: (id: string | null) => void;
  activeGroupId: string | null;
  setActiveGroupId: (id: string | null) => void;
  activeChatId: string | null;
  setActiveChatId: (id: string | null) => void;
  activeStoryViewerIndex: number | null;
  setActiveStoryViewerIndex: (idx: number | null) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations['bn']) => string;
  darkMode: boolean;
  setDarkMode: (val: boolean | ((prev: boolean) => boolean)) => void;
  dataSaver: boolean;
  setDataSaver: (val: boolean | ((prev: boolean) => boolean)) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  isCreatePostOpen: boolean;
  setIsCreatePostOpen: (open: boolean) => void;
  isCreateStoryOpen: boolean;
  setIsCreateStoryOpen: (open: boolean) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  isLoading: boolean;
  onlineUserIds: string[];
  typingUsers: Record<string, boolean>;
  sendTypingIndicator: (recipientId: string, isTyping: boolean) => void;
  markChatRead: (convId: string) => Promise<void>;
  
  // Auth Actions
  loginUser: (email: string, password?: string) => Promise<boolean>;
  registerUser: (data: { name: string; username?: string; gender?: string; dob?: string; email: string; password?: string } | string, email?: string, password?: string) => Promise<boolean>;
  logoutUser: () => void;
  adminLogin: (password: string) => Promise<boolean>;
  adminLogout: () => void;
  
  // Feed & Content Actions
  createPost: (data: { content: string; mediaUrl?: string; mediaType?: 'image' | 'video'; backgroundStyle?: string; privacy?: 'public' | 'friends' | 'only_me'; groupId?: string }) => Promise<void>;
  deletePost: (postId: string) => Promise<void>;
  toggleReaction: (postId: string, reaction: ReactionType) => Promise<void>;
  addComment: (postId: string, text: string, mediaUrl?: string) => Promise<void>;
  deleteComment: (postId: string, commentId: string) => Promise<void>;
  reactToComment: (postId: string, commentId: string, reaction: ReactionType) => Promise<void>;
  replyToComment: (postId: string, commentId: string, text: string, mediaUrl?: string) => Promise<void>;
  deleteReply: (postId: string, commentId: string, replyId: string) => Promise<void>;
  reactToReply: (postId: string, commentId: string, replyId: string, reaction: ReactionType) => Promise<void>;
  sharePost: (postId: string) => Promise<void>;
  pinPost: (postId: string) => Promise<void>;
  reportPost: (postId: string, reason: string) => Promise<void>;
  addStory: (data: { mediaUrl?: string; mediaType?: 'image' | 'text'; textContent?: string; bgColor?: string }) => Promise<void>;
  deleteStory: (storyId: string) => Promise<void>;
  viewStory: (storyId: string) => Promise<void>;
  sendFriendRequest: (targetUserId: string) => Promise<void>;
  cancelFriendRequest: (targetUserId: string) => Promise<void>;
  acceptFriendRequest: (targetUserId: string) => Promise<void>;
  rejectFriendRequest: (targetUserId: string) => Promise<void>;
  unfriend: (targetUserId: string) => Promise<void>;
  sendMessage: (convIdOrTargetUserId: string, text?: string, mediaUrl?: string, isAudio?: boolean, audioDuration?: number) => Promise<void>;
  startChatWithUser: (targetUserId: string) => void;
  addMarketplaceItem: (item: Partial<MarketplaceItem>) => Promise<void>;
  toggleMarketplaceSold: (itemId: string) => Promise<void>;
  deleteMarketplaceItem: (itemId: string) => Promise<void>;
  createGroup: (name: string, description: string, coverUrl: string, privacy: 'public' | 'private') => Promise<void>;
  joinGroup: (groupId: string) => Promise<void>;
  leaveGroup: (groupId: string) => Promise<void>;
  markNotificationRead: (notifId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  switchUser: (userId: string) => void;
  updateProfile: (updatedData: Partial<User>) => Promise<void>;
  
  // Admin Controls
  banUser: (userId: string) => Promise<void>;
  unbanUser: (userId: string) => Promise<void>;
  toggleVerifyBadge: (userId: string) => Promise<void>;
  updateUserRole: (userId: string, role: 'admin' | 'moderator' | 'user') => Promise<void>;
  deleteUserPermanent: (userId: string) => Promise<void>;
  resolveReport: (reportId: string, status: 'resolved' | 'dismissed', notes?: string) => Promise<void>;
  updateSiteSettings: (newSettings: Partial<SiteSettings>) => Promise<void>;
  refreshAllData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

const defaultSiteSettings: SiteSettings = {
  siteName: 'GenZbook',
  maintenanceMode: false,
  allowNewRegistrations: true,
  globalAnnouncement: '',
  announcementActive: false,
  dataSaverDefault: false,
  totalViews: 0
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return !!localStorage.getItem('genzbook_token');
  });
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('genzbook_admin_session') === 'true';
  });

  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [marketplaceItems, setMarketplaceItems] = useState<MarketplaceItem[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [reports, setReports] = useState<ReportTicket[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(defaultSiteSettings);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Real-time states
  const [onlineUserIds, setOnlineUserIds] = useState<string[]>([]);
  const [typingUsers, setTypingUsers] = useState<Record<string, boolean>>({});
  const typingTimersRef = useRef<Record<string, any>>({});

  // UI state
  const [activeTab, setActiveTabState] = useState<TabType>(() => {
    const hash = window.location.hash.replace('#', '');
    const path = window.location.pathname.replace('/', '');
    if (path === 'admin' || hash === 'admin') return 'admin';
    return 'feed';
  });
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [activeStoryViewerIndex, setActiveStoryViewerIndex] = useState<number | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [isCreateStoryOpen, setIsCreateStoryOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem('genzbook_lang') as Language) || 'bn';
  });

  const [darkMode, setDarkModeState] = useState<boolean>(() => {
    return localStorage.getItem('genzbook_dark') === 'true';
  });

  const [dataSaver, setDataSaverState] = useState<boolean>(() => {
    return localStorage.getItem('genzbook_datasaver') === 'true';
  });

  const setActiveTab = (tab: TabType) => {
    setActiveTabState(tab);
    if (tab === 'admin') {
      window.history.pushState(null, '', '/admin');
    } else {
      window.history.pushState(null, '', '/');
    }
  };

  // Sync URL hash & pathname for /admin
  useEffect(() => {
    const handleLocation = () => {
      const path = window.location.pathname.replace('/', '');
      const hash = window.location.hash.replace('#', '');
      if (path === 'admin' || hash === 'admin') {
        setActiveTabState('admin');
      }
    };
    window.addEventListener('popstate', handleLocation);
    return () => window.removeEventListener('popstate', handleLocation);
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('genzbook_lang', lang);
  };

  const setDarkMode = (val: boolean | ((prev: boolean) => boolean)) => {
    setDarkModeState(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      localStorage.setItem('genzbook_dark', String(next));
      if (next) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return next;
    });
  };

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const setDataSaver = (val: boolean | ((prev: boolean) => boolean)) => {
    setDataSaverState(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      localStorage.setItem('genzbook_datasaver', String(next));
      return next;
    });
  };

  // Translation helper
  const t = (key: keyof typeof translations['bn']) => {
    const langDict = translations[language] || translations.bn;
    return langDict[key] || translations.en[key] || key;
  };

  // Fetch initial data from MongoDB API
  const refreshAllData = useCallback(async () => {
    try {
      const [fetchedPosts, fetchedStories, fetchedUsers, fetchedGroups, fetchedMarketplace, fetchedSettings] = await Promise.all([
        api.getPosts(),
        api.getStories(),
        api.getUsers(),
        api.getGroups(),
        api.getMarketplace(),
        api.getSettings().catch(() => defaultSiteSettings)
      ]);

      setPosts(fetchedPosts || []);
      setStories(fetchedStories || []);
      setUsers(fetchedUsers || []);
      setGroups(fetchedGroups || []);
      setMarketplaceItems(fetchedMarketplace || []);
      if (fetchedSettings) setSiteSettings(fetchedSettings);

      // If user is logged in, fetch conversations and notifications
      const token = localStorage.getItem('genzbook_token');
      if (token) {
        try {
          const meData = await api.getMe();
          if (meData?.user) {
            setCurrentUser(meData.user);
            setIsAuthenticated(true);

            const [fetchedConvs, fetchedNotifs] = await Promise.all([
              api.getConversations(meData.user.id),
              api.getNotifications(meData.user.id)
            ]);
            setConversations(fetchedConvs || []);
            setNotifications(fetchedNotifs || []);
          }
        } catch {
          // Token expired or invalid
          localStorage.removeItem('genzbook_token');
          setCurrentUser(null);
          setIsAuthenticated(false);
        }
      }
    } catch (err) {
      console.error('Error fetching data from MongoDB:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  // Realtime connection and WebSocket event subscriptions
  useEffect(() => {
    if (currentUser) {
      realtime.connect(currentUser.id);

      const unsubMsg = realtime.on('new_message', (payload: any) => {
        const { conversation, message, senderId } = payload;
        if (!conversation) return;

        setConversations(prev => {
          const idx = prev.findIndex(c => c.id === conversation.id);
          if (idx >= 0) {
            const next = [...prev];
            const filteredMsgs = next[idx].messages.filter(m => !m.id.startsWith('temp_'));
            const hasMsg = filteredMsgs.some(m => m.id === message.id);
            next[idx] = {
              ...conversation,
              messages: hasMsg ? conversation.messages : [...filteredMsgs, message]
            };
            return next.sort((a, b) => b.lastMessageTime - a.lastMessageTime);
          } else {
            return [conversation, ...prev].sort((a, b) => b.lastMessageTime - a.lastMessageTime);
          }
        });

        if (senderId !== currentUser.id) {
          playIncomingSound();
        }
      });

      const unsubRead = realtime.on('messages_read', (payload: any) => {
        const { convId } = payload;
        setConversations(prev => prev.map(c => c.id === convId ? { ...c, unreadCount: 0 } : c));
      });

      const unsubTyping = realtime.on('typing', (payload: any) => {
        const { senderId, isTyping } = payload;
        if (!senderId) return;

        setTypingUsers(prev => ({ ...prev, [senderId]: Boolean(isTyping) }));

        if (typingTimersRef.current[senderId]) {
          clearTimeout(typingTimersRef.current[senderId]);
        }

        if (isTyping) {
          typingTimersRef.current[senderId] = setTimeout(() => {
            setTypingUsers(prev => ({ ...prev, [senderId]: false }));
          }, 3500);
        }
      });

      const unsubPresence = realtime.on('presence', (payload: any) => {
        if (payload.onlineUserIds && Array.isArray(payload.onlineUserIds)) {
          setOnlineUserIds(payload.onlineUserIds);
        }
      });

      const unsubNotif = realtime.on('notification', (payload: any) => {
        if (payload.notification) {
          setNotifications(prev => [payload.notification, ...prev.filter(n => n.id !== payload.notification.id)]);
          playIncomingSound();
        }
      });

      const unsubUser = realtime.on('user_updated', (payload: any) => {
        const { sender, target } = payload;
        if (sender) {
          setUsers(prev => prev.map(u => u.id === sender.id ? sender : u));
          if (currentUser.id === sender.id) setCurrentUser(sender);
        }
        if (target) {
          setUsers(prev => prev.map(u => u.id === target.id ? target : u));
          if (currentUser.id === target.id) setCurrentUser(target);
        }
      });

      return () => {
        unsubMsg();
        unsubRead();
        unsubTyping();
        unsubPresence();
        unsubNotif();
        unsubUser();
      };
    } else {
      realtime.disconnect();
      setOnlineUserIds([]);
      setTypingUsers({});
    }
  }, [currentUser]);

  // Periodic background polling sync
  useEffect(() => {
    if (!currentUser) return;

    const interval = setInterval(async () => {
      try {
        const convs = await api.getConversations(currentUser.id);
        if (convs && Array.isArray(convs)) {
          setConversations(prev => {
            const pendingTemps: ChatMessage[] = [];
            prev.forEach(c => {
              c.messages.forEach(m => {
                if (m.id.startsWith('temp_')) pendingTemps.push(m);
              });
            });

            if (pendingTemps.length === 0) return convs;

            return convs.map(c => {
              const existing = prev.find(p => p.id === c.id);
              if (existing) {
                const temps = existing.messages.filter(m => m.id.startsWith('temp_'));
                return {
                  ...c,
                  messages: [...c.messages, ...temps]
                };
              }
              return c;
            });
          });
        }

        const notifs = await api.getNotifications(currentUser.id);
        if (notifs && Array.isArray(notifs)) {
          setNotifications(notifs);
        }
      } catch {}
    }, activeTab === 'messages' ? 3000 : 8000);

    return () => clearInterval(interval);
  }, [currentUser, activeTab]);

  // Auth Operations
  const loginUser = async (emailOrUsername: string, password = 'password123') => {
    try {
      const res = await api.login(emailOrUsername, password);
      if (res.token && res.user) {
        localStorage.setItem('genzbook_token', res.token);
        setCurrentUser(res.user);
        setIsAuthenticated(true);
        setIsAuthModalOpen(false);
        refreshAllData();
        return true;
      }
      return false;
    } catch (err: any) {
      throw err;
    }
  };

  const registerUser = async (dataOrName: { name: string; username?: string; gender?: string; dob?: string; email: string; password?: string } | string, emailArg?: string, passwordArg = 'password123') => {
    try {
      let payload: { name: string; username?: string; gender?: string; dob?: string; email: string; password: string };
      if (typeof dataOrName === 'string') {
        payload = {
          name: dataOrName,
          email: emailArg || '',
          password: passwordArg
        };
      } else {
        payload = {
          name: dataOrName.name,
          username: dataOrName.username,
          gender: dataOrName.gender,
          dob: dataOrName.dob,
          email: dataOrName.email,
          password: dataOrName.password || 'password123'
        };
      }

      const res = await api.register(payload);
      if (res.token && res.user) {
        localStorage.setItem('genzbook_token', res.token);
        setCurrentUser(res.user);
        setIsAuthenticated(true);
        setIsAuthModalOpen(false);
        refreshAllData();
        return true;
      }
      return false;
    } catch (err: any) {
      throw err;
    }
  };

  const logoutUser = () => {
    localStorage.removeItem('genzbook_token');
    setCurrentUser(null);
    setIsAuthenticated(false);
    setIsAdminAuthenticated(false);
    sessionStorage.removeItem('genzbook_admin_session');
    setActiveTab('feed');
  };

  const adminLogin = async (password: string) => {
    try {
      const res = await api.adminLogin(password);
      if (res.success) {
        setIsAdminAuthenticated(true);
        sessionStorage.setItem('genzbook_admin_session', 'true');
        if (res.adminUser) {
          setCurrentUser(res.adminUser);
        }
        return true;
      }
      return false;
    } catch (err: any) {
      throw err;
    }
  };

  const adminLogout = () => {
    setIsAdminAuthenticated(false);
    sessionStorage.removeItem('genzbook_admin_session');
    setActiveTab('feed');
  };

  // Post Actions
  const createPost = async ({
    content,
    mediaUrl,
    mediaType = 'image',
    backgroundStyle,
    privacy = 'public',
    groupId
  }: {
    content: string;
    mediaUrl?: string;
    mediaType?: 'image' | 'video';
    backgroundStyle?: string;
    privacy?: 'public' | 'friends' | 'only_me';
    groupId?: string;
  }) => {
    if (!currentUser) return;
    if (!content.trim() && !mediaUrl) return;

    try {
      const newPost = await api.createPost({
        authorId: currentUser.id,
        content,
        mediaUrl,
        mediaType,
        backgroundStyle,
        privacy,
        groupId
      });

      setPosts(prev => [newPost, ...prev]);
      setIsCreatePostOpen(false);

      try {
        confetti({ particleCount: 35, spread: 60, origin: { y: 0.8 } });
      } catch {}
    } catch (err) {
      console.error('Failed to create post:', err);
    }
  };

  const deletePost = async (postId: string) => {
    setPosts(prev => prev.filter(p => p.id !== postId));
    try {
      await api.deletePost(postId);
    } catch (err) {
      console.error('Failed to delete post:', err);
    }
  };

  const toggleReaction = async (postId: string, reaction: ReactionType) => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }

    // Optimistic UI update
    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      const current = p.reactions ? p.reactions[currentUser.id] : undefined;
      const nextReactions = { ...(p.reactions || {}) };
      if (current === reaction) {
        delete nextReactions[currentUser.id];
      } else {
        nextReactions[currentUser.id] = reaction;
      }
      return { ...p, reactions: nextReactions };
    }));

    try {
      const updatedPost = await api.reactToPost(postId, currentUser.id, reaction);
      if (updatedPost && updatedPost.id) {
        setPosts(prev => prev.map(p => p.id === postId ? updatedPost : p));
      }
    } catch (err) {
      console.error('Failed to react:', err);
    }
  };

  const addComment = async (postId: string, text: string, mediaUrl?: string) => {
    if (!currentUser || (!text.trim() && !mediaUrl)) return;

    try {
      const updatedPost = await api.addComment(postId, currentUser.id, text, mediaUrl);
      if (updatedPost) {
        setPosts(prev => prev.map(p => p.id === postId ? updatedPost : p));
      }
    } catch (err) {
      console.error('Failed to comment:', err);
    }
  };

  const deleteComment = async (postId: string, commentId: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      return {
        ...p,
        comments: p.comments.filter(c => c.id !== commentId)
      };
    }));

    try {
      await api.deleteComment(postId, commentId);
    } catch (err) {
      console.error('Failed to delete comment:', err);
    }
  };

  const reactToComment = async (postId: string, commentId: string, reaction: ReactionType) => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }

    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      return {
        ...p,
        comments: (p.comments || []).map(c => {
          if (c.id !== commentId) return c;
          const current = c.reactions ? c.reactions[currentUser.id] : undefined;
          const nextReactions = { ...(c.reactions || {}) };
          if (current === reaction) {
            delete nextReactions[currentUser.id];
          } else {
            nextReactions[currentUser.id] = reaction;
          }
          return { ...c, reactions: nextReactions };
        })
      };
    }));

    try {
      const updatedPost = await api.reactToComment(postId, commentId, currentUser.id, reaction);
      if (updatedPost && updatedPost.id) {
        setPosts(prev => prev.map(p => p.id === postId ? updatedPost : p));
      }
    } catch (err) {
      console.error('Failed to react to comment:', err);
    }
  };

  const replyToComment = async (postId: string, commentId: string, text: string, mediaUrl?: string) => {
    if (!currentUser || (!text.trim() && !mediaUrl)) {
      if (!currentUser) setIsAuthModalOpen(true);
      return;
    }

    const optimisticReply = {
      id: 'rep_' + Date.now(),
      commentId,
      authorId: currentUser.id,
      text: text.trim(),
      mediaUrl,
      createdAt: Date.now(),
      reactions: {}
    };

    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      return {
        ...p,
        comments: (p.comments || []).map(c => {
          if (c.id !== commentId) return c;
          return {
            ...c,
            replies: [...(c.replies || []), optimisticReply]
          };
        })
      };
    }));

    try {
      const updatedPost = await api.replyToComment(postId, commentId, currentUser.id, text.trim(), mediaUrl);
      if (updatedPost && updatedPost.id) {
        setPosts(prev => prev.map(p => p.id === postId ? updatedPost : p));
      }
    } catch (err) {
      console.error('Failed to reply to comment:', err);
    }
  };

  const deleteReply = async (postId: string, commentId: string, replyId: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      return {
        ...p,
        comments: (p.comments || []).map(c => {
          if (c.id !== commentId) return c;
          return {
            ...c,
            replies: (c.replies || []).filter(r => r.id !== replyId)
          };
        })
      };
    }));

    try {
      const updatedPost = await api.deleteReply(postId, commentId, replyId);
      if (updatedPost && updatedPost.id) {
        setPosts(prev => prev.map(p => p.id === postId ? updatedPost : p));
      }
    } catch (err) {
      console.error('Failed to delete reply:', err);
    }
  };

  const reactToReply = async (postId: string, commentId: string, replyId: string, reaction: ReactionType) => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }

    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      return {
        ...p,
        comments: (p.comments || []).map(c => {
          if (c.id !== commentId) return c;
          return {
            ...c,
            replies: (c.replies || []).map(r => {
              if (r.id !== replyId) return r;
              const current = r.reactions ? r.reactions[currentUser.id] : undefined;
              const nextReactions = { ...(r.reactions || {}) };
              if (current === reaction) {
                delete nextReactions[currentUser.id];
              } else {
                nextReactions[currentUser.id] = reaction;
              }
              return { ...r, reactions: nextReactions };
            })
          };
        })
      };
    }));

    try {
      const updatedPost = await api.reactToReply(postId, commentId, replyId, currentUser.id, reaction);
      if (updatedPost && updatedPost.id) {
        setPosts(prev => prev.map(p => p.id === postId ? updatedPost : p));
      }
    } catch (err) {
      console.error('Failed to react to reply:', err);
    }
  };

  const sharePost = async (postId: string) => {
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, sharesCount: (p.sharesCount || 0) + 1 } : p));
    try {
      await api.sharePost(postId);
      try {
        confetti({ particleCount: 25, spread: 50 });
      } catch {}
    } catch (err) {
      console.error('Failed to share:', err);
    }
  };

  const pinPost = async (postId: string) => {
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, isPinned: !p.isPinned } : p));
    try {
      await api.pinPost(postId);
    } catch (err) {
      console.error('Failed to pin:', err);
    }
  };

  const reportPost = async (postId: string, reason: string) => {
    if (!currentUser) return;
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, isReported: true, reportReason: reason } : p));
    try {
      await api.reportPost(postId, currentUser.id, reason);
    } catch (err) {
      console.error('Failed to report:', err);
    }
  };

  // Stories
  const addStory = async ({
    mediaUrl,
    mediaType = 'image',
    textContent,
    bgColor = 'from-blue-600 to-indigo-600'
  }: {
    mediaUrl?: string;
    mediaType?: 'image' | 'text';
    textContent?: string;
    bgColor?: string;
  }) => {
    if (!currentUser) return;
    try {
      const newStory = await api.createStory({
        authorId: currentUser.id,
        mediaUrl,
        mediaType,
        textContent,
        bgColor
      });
      setStories(prev => [newStory, ...prev]);
      setIsCreateStoryOpen(false);
      try {
        confetti({ particleCount: 30, spread: 60 });
      } catch {}
    } catch (err) {
      console.error('Failed to add story:', err);
    }
  };

  const deleteStory = async (storyId: string) => {
    setStories(prev => prev.filter(s => s.id !== storyId));
    try {
      await api.deleteStory(storyId);
    } catch (err) {
      console.error('Failed to delete story:', err);
    }
  };

  const viewStory = async (storyId: string) => {
    if (!currentUser) return;
    setStories(prev => prev.map(s => {
      if (s.id !== storyId) return s;
      if (s.viewers.includes(currentUser.id)) return s;
      return { ...s, viewers: [...s.viewers, currentUser.id] };
    }));

    try {
      await api.viewStory(storyId, currentUser.id);
    } catch (err) {
      console.error('Failed to view story:', err);
    }
  };

  // Friend actions
  const sendFriendRequest = async (targetUserId: string) => {
    if (!currentUser || currentUser.id === targetUserId) return;

    setCurrentUser(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        friendRequestsSent: [...(prev.friendRequestsSent || []).filter(id => id !== targetUserId), targetUserId]
      };
    });

    setUsers(prev => prev.map(u => {
      if (u.id === currentUser.id) return { ...u, friendRequestsSent: [...(u.friendRequestsSent || []).filter(id => id !== targetUserId), targetUserId] };
      if (u.id === targetUserId) return { ...u, friendRequestsReceived: [...(u.friendRequestsReceived || []).filter(id => id !== currentUser.id), currentUser.id] };
      return u;
    }));

    try {
      await api.sendFriendRequest(currentUser.id, targetUserId);
    } catch (err) {
      console.error('Failed friend request:', err);
    }
  };

  const cancelFriendRequest = async (targetUserId: string) => {
    if (!currentUser) return;

    setCurrentUser(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        friendRequestsSent: (prev.friendRequestsSent || []).filter(id => id !== targetUserId)
      };
    });

    setUsers(prev => prev.map(u => {
      if (u.id === currentUser.id) return { ...u, friendRequestsSent: (u.friendRequestsSent || []).filter(id => id !== targetUserId) };
      if (u.id === targetUserId) return { ...u, friendRequestsReceived: (u.friendRequestsReceived || []).filter(id => id !== currentUser.id) };
      return u;
    }));

    try {
      await api.cancelFriendRequest(currentUser.id, targetUserId);
    } catch (err) {
      console.error('Failed cancel friend request:', err);
    }
  };

  const acceptFriendRequest = async (targetUserId: string) => {
    if (!currentUser) return;

    setCurrentUser(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        friends: [...(prev.friends || []).filter(id => id !== targetUserId), targetUserId],
        friendRequestsReceived: (prev.friendRequestsReceived || []).filter(id => id !== targetUserId)
      };
    });

    setUsers(prev => prev.map(u => {
      if (u.id === currentUser.id) {
        return {
          ...u,
          friends: [...(u.friends || []).filter(id => id !== targetUserId), targetUserId],
          friendRequestsReceived: (u.friendRequestsReceived || []).filter(id => id !== targetUserId)
        };
      }
      if (u.id === targetUserId) {
        return {
          ...u,
          friends: [...(u.friends || []).filter(id => id !== currentUser.id), currentUser.id],
          friendRequestsSent: (u.friendRequestsSent || []).filter(id => id !== currentUser.id)
        };
      }
      return u;
    }));

    try {
      const res = await api.acceptFriendRequest(currentUser.id, targetUserId);
      if (res?.user) {
        setCurrentUser(res.user);
      }
      try {
        confetti({ particleCount: 35, spread: 60 });
      } catch {}
    } catch (err) {
      console.error('Failed accept friend request:', err);
    }
  };

  const rejectFriendRequest = async (targetUserId: string) => {
    if (!currentUser) return;

    setCurrentUser(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        friendRequestsReceived: (prev.friendRequestsReceived || []).filter(id => id !== targetUserId)
      };
    });

    setUsers(prev => prev.map(u => {
      if (u.id === currentUser.id) return { ...u, friendRequestsReceived: (u.friendRequestsReceived || []).filter(id => id !== targetUserId) };
      if (u.id === targetUserId) return { ...u, friendRequestsSent: (u.friendRequestsSent || []).filter(id => id !== currentUser.id) };
      return u;
    }));

    try {
      await api.rejectFriendRequest(currentUser.id, targetUserId);
    } catch (err) {
      console.error('Failed reject friend request:', err);
    }
  };

  const unfriend = async (targetUserId: string) => {
    if (!currentUser) return;

    setCurrentUser(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        friends: (prev.friends || []).filter(id => id !== targetUserId)
      };
    });

    setUsers(prev => prev.map(u => {
      if (u.id === currentUser.id) return { ...u, friends: (u.friends || []).filter(id => id !== targetUserId) };
      if (u.id === targetUserId) return { ...u, friends: (u.friends || []).filter(id => id !== currentUser.id) };
      return u;
    }));

    try {
      await api.unfriend(currentUser.id, targetUserId);
    } catch (err) {
      console.error('Failed unfriend:', err);
    }
  };

  // Messenger actions
  const startChatWithUser = (targetUserId: string) => {
    if (!currentUser || !targetUserId) return;
    const conv = conversations.find(c => 
      c.participantIds.includes(currentUser.id) && c.participantIds.includes(targetUserId)
    );
    if (conv) {
      setActiveChatId(conv.id);
    } else {
      setActiveChatId(`new_${targetUserId}`);
    }
    setSelectedUserId(null);
    setActiveGroupId(null);
    setActiveTab('messages');
  };

  const sendTypingIndicator = (recipientId: string, isTyping: boolean) => {
    if (!currentUser || !recipientId) return;
    realtime.sendTyping(currentUser.id, recipientId, isTyping);
  };

  const markChatRead = async (convId: string) => {
    if (!currentUser || !convId || convId.startsWith('new_')) return;
    setConversations(prev => prev.map(c => c.id === convId ? { ...c, unreadCount: 0 } : c));
    try {
      await api.markConversationAsRead(convId, currentUser.id);
    } catch {}
  };

  const sendMessage = async (
    convIdOrTargetUserId: string,
    text?: string,
    mediaUrl?: string,
    isAudio?: boolean,
    audioDuration?: number
  ) => {
    if (!currentUser || (!text?.trim() && !mediaUrl && !isAudio)) return;

    const tempMsgId = 'temp_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
    const tempMsg: ChatMessage = {
      id: tempMsgId,
      senderId: currentUser.id,
      text: text || '',
      mediaUrl,
      isAudio: Boolean(isAudio),
      audioDuration,
      createdAt: Date.now(),
      status: 'sending'
    };

    let isConvId = !convIdOrTargetUserId.startsWith('new_') && !convIdOrTargetUserId.startsWith('user_');
    let targetRecipient = convIdOrTargetUserId.startsWith('new_') 
      ? convIdOrTargetUserId.replace('new_', '') 
      : (isConvId ? undefined : convIdOrTargetUserId);

    playSendSound();

    // Optimistic UI update: show message immediately in active conversation
    setConversations(prev => {
      const existingIdx = prev.findIndex(c => 
        (isConvId && c.id === convIdOrTargetUserId) ||
        (!isConvId && targetRecipient && c.participantIds.includes(currentUser.id) && c.participantIds.includes(targetRecipient))
      );

      if (existingIdx >= 0) {
        const next = [...prev];
        const existingConv = next[existingIdx];
        next[existingIdx] = {
          ...existingConv,
          lastMessage: isAudio ? '🎤 Voice message' : (mediaUrl ? '📷 Photo' : (text || '')),
          lastMessageTime: Date.now(),
          messages: [...existingConv.messages, tempMsg]
        };
        return next.sort((a, b) => b.lastMessageTime - a.lastMessageTime);
      } else if (targetRecipient) {
        const newTempConv: Conversation = {
          id: convIdOrTargetUserId,
          participantIds: [currentUser.id, targetRecipient],
          lastMessage: isAudio ? '🎤 Voice message' : (mediaUrl ? '📷 Photo' : (text || '')),
          lastMessageTime: Date.now(),
          unreadCount: 0,
          messages: [tempMsg]
        };
        return [newTempConv, ...prev];
      }
      return prev;
    });

    try {
      const savedConv = await api.sendMessage({
        convId: isConvId ? convIdOrTargetUserId : undefined,
        senderId: currentUser.id,
        recipientId: targetRecipient,
        text,
        mediaUrl,
        isAudio,
        audioDuration
      });

      if (savedConv) {
        setConversations(prev => {
          const filtered = prev.filter(c => c.id !== convIdOrTargetUserId && c.id !== savedConv.id);
          return [savedConv, ...filtered].sort((a, b) => b.lastMessageTime - a.lastMessageTime);
        });

        if (activeChatId === convIdOrTargetUserId) {
          setActiveChatId(savedConv.id);
        }
      }
    } catch (err) {
      console.error('Failed to send message:', err);
      // Remove temp failed message
      setConversations(prev => prev.map(c => ({
        ...c,
        messages: c.messages.filter(m => m.id !== tempMsgId)
      })));
    }
  };

  // Marketplace
  const addMarketplaceItem = async (item: Partial<MarketplaceItem>) => {
    if (!currentUser) return;
    try {
      const newItem = await api.createMarketplaceItem({
        ...item,
        sellerId: currentUser.id
      });
      setMarketplaceItems(prev => [newItem, ...prev]);
      try {
        confetti({ particleCount: 30, spread: 60 });
      } catch {}
    } catch (err) {
      console.error('Failed to create marketplace item:', err);
    }
  };

  const toggleMarketplaceSold = async (itemId: string) => {
    setMarketplaceItems(prev => prev.map(i => i.id === itemId ? { ...i, isSold: !i.isSold } : i));
    try {
      await api.toggleMarketplaceSold(itemId);
    } catch (err) {
      console.error('Failed to toggle sold:', err);
    }
  };

  const deleteMarketplaceItem = async (itemId: string) => {
    setMarketplaceItems(prev => prev.filter(i => i.id !== itemId));
    try {
      await api.deleteMarketplaceItem(itemId);
    } catch (err) {
      console.error('Failed to delete marketplace item:', err);
    }
  };

  // Groups
  const createGroup = async (name: string, description: string, coverUrl: string, privacy: 'public' | 'private') => {
    if (!currentUser) return;
    try {
      const newGroup = await api.createGroup({
        name,
        description,
        coverUrl,
        privacy,
        creatorId: currentUser.id
      });
      setGroups(prev => [newGroup, ...prev]);
      setActiveGroupId(newGroup.id);
    } catch (err) {
      console.error('Failed to create group:', err);
    }
  };

  const joinGroup = async (groupId: string) => {
    if (!currentUser) return;
    setGroups(prev => prev.map(g => {
      if (g.id !== groupId) return g;
      if (g.memberIds.includes(currentUser.id)) return g;
      return { ...g, memberIds: [...g.memberIds, currentUser.id] };
    }));
    try {
      await api.joinGroup(groupId, currentUser.id);
    } catch (err) {
      console.error('Failed to join group:', err);
    }
  };

  const leaveGroup = async (groupId: string) => {
    if (!currentUser) return;
    setGroups(prev => prev.map(g => {
      if (g.id !== groupId) return g;
      return { ...g, memberIds: g.memberIds.filter(m => m !== currentUser.id) };
    }));
    try {
      await api.leaveGroup(groupId, currentUser.id);
    } catch (err) {
      console.error('Failed to leave group:', err);
    }
  };

  // Notifications
  const markNotificationRead = async (notifId: string) => {
    setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, isRead: true } : n));
    try {
      await api.markNotificationRead(notifId);
    } catch (err) {
      console.error('Failed to mark read:', err);
    }
  };

  const markAllNotificationsRead = async () => {
    if (!currentUser) return;
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    try {
      await api.markAllNotificationsRead(currentUser.id);
    } catch (err) {
      console.error('Failed mark all read:', err);
    }
  };

  // Switch / Update profile
  const switchUser = (userId: string) => {
    const target = users.find(u => u.id === userId);
    if (target) {
      setCurrentUser(target);
    }
  };

  const updateProfile = async (updatedData: Partial<User>) => {
    if (!currentUser) return;
    try {
      const updated = await api.updateProfile(currentUser.id, updatedData);
      setCurrentUser(updated);
      setUsers(prev => prev.map(u => u.id === currentUser.id ? updated : u));
    } catch (err) {
      console.error('Failed update profile:', err);
    }
  };

  // Admin Controls
  const banUser = async (userId: string) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, isBanned: true } : u));
    try {
      await api.banUser(userId);
    } catch (err) {
      console.error('Failed ban user:', err);
    }
  };

  const unbanUser = async (userId: string) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, isBanned: false } : u));
    try {
      await api.unbanUser(userId);
    } catch (err) {
      console.error('Failed unban user:', err);
    }
  };

  const toggleVerifyBadge = async (userId: string) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, isVerified: !u.isVerified } : u));
    try {
      await api.toggleVerifyBadge(userId);
    } catch (err) {
      console.error('Failed toggle verify badge:', err);
    }
  };

  const updateUserRole = async (userId: string, role: 'admin' | 'moderator' | 'user') => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, role } : u));
    try {
      await api.updateUserRole(userId, role);
    } catch (err) {
      console.error('Failed update user role:', err);
    }
  };

  const deleteUserPermanent = async (userId: string) => {
    setUsers(prev => prev.filter(u => u.id !== userId));
    setPosts(prev => prev.filter(p => p.authorId !== userId));
    try {
      await api.deleteUser(userId);
    } catch (err) {
      console.error('Failed delete user:', err);
    }
  };

  const resolveReport = async (reportId: string, status: 'resolved' | 'dismissed', notes?: string) => {
    setReports(prev => prev.map(r => r.id === reportId ? { ...r, status, moderatorNotes: notes } : r));
    try {
      await api.resolveReport(reportId, status, notes);
    } catch (err) {
      console.error('Failed resolve report:', err);
    }
  };

  const updateSiteSettings = async (newSettings: Partial<SiteSettings>) => {
    setSiteSettings(prev => ({ ...prev, ...newSettings }));
    try {
      const updated = await api.updateSettings(newSettings);
      if (updated) setSiteSettings(updated);
    } catch (err) {
      console.error('Failed update settings:', err);
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        isAuthenticated,
        isAdminAuthenticated,
        users,
        posts,
        stories,
        conversations,
        marketplaceItems,
        groups,
        notifications,
        reports,
        siteSettings,
        activeTab,
        setActiveTab,
        selectedUserId,
        setSelectedUserId,
        activeGroupId,
        setActiveGroupId,
        activeChatId,
        setActiveChatId,
        activeStoryViewerIndex,
        setActiveStoryViewerIndex,
        language,
        setLanguage,
        t,
        darkMode,
        setDarkMode,
        dataSaver,
        setDataSaver,
        isSearchOpen,
        setIsSearchOpen,
        isCreatePostOpen,
        setIsCreatePostOpen,
        isCreateStoryOpen,
        setIsCreateStoryOpen,
        isAuthModalOpen,
        setIsAuthModalOpen,
        isLoading,
        onlineUserIds,
        typingUsers,
        sendTypingIndicator,
        markChatRead,
        loginUser,
        registerUser,
        logoutUser,
        adminLogin,
        adminLogout,
        createPost,
        deletePost,
        toggleReaction,
        addComment,
        deleteComment,
        reactToComment,
        replyToComment,
        deleteReply,
        reactToReply,
        sharePost,
        pinPost,
        reportPost,
        addStory,
        deleteStory,
        viewStory,
        sendFriendRequest,
        cancelFriendRequest,
        acceptFriendRequest,
        rejectFriendRequest,
        unfriend,
        sendMessage,
        startChatWithUser,
        addMarketplaceItem,
        toggleMarketplaceSold,
        deleteMarketplaceItem,
        createGroup,
        joinGroup,
        leaveGroup,
        markNotificationRead,
        markAllNotificationsRead,
        switchUser,
        updateProfile,
        banUser,
        unbanUser,
        toggleVerifyBadge,
        updateUserRole,
        deleteUserPermanent,
        resolveReport,
        updateSiteSettings,
        refreshAllData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};

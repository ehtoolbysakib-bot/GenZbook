export type ReactionType = 'like' | 'love' | 'care' | 'haha' | 'wow' | 'sad' | 'angry';

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  gender?: 'male' | 'female' | 'other';
  dob?: string;
  avatar: string;
  coverPhoto?: string;
  bio: string;
  livesIn: string;
  from: string;
  worksAt: string;
  education: string;
  relationship: string;
  joinedDate: string;
  createdAt?: string | number;
  isVerified: boolean;
  role: 'admin' | 'moderator' | 'user';
  isBanned: boolean;
  friends: string[];
  friendRequestsReceived: string[];
  friendRequestsSent: string[];
}

export interface CommentReply {
  id: string;
  commentId: string;
  authorId: string;
  text: string;
  mediaUrl?: string;
  createdAt: number;
  likes?: string[];
  reactions?: Record<string, ReactionType>;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  text: string;
  mediaUrl?: string;
  createdAt: number;
  likes?: string[];
  reactions?: Record<string, ReactionType>;
  replies?: CommentReply[];
}

export interface Post {
  id: string;
  authorId: string;
  content: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  backgroundStyle?: string;
  createdAt: number;
  privacy: 'public' | 'friends' | 'only_me';
  reactions: Record<string, ReactionType>;
  comments: Comment[];
  sharesCount: number;
  isPinned?: boolean;
  groupId?: string;
  isReported?: boolean;
  reportReason?: string;
}

export interface Story {
  id: string;
  authorId: string;
  mediaUrl?: string;
  mediaType: 'image' | 'text';
  textContent?: string;
  bgColor?: string;
  createdAt: number;
  viewers: string[];
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text?: string;
  mediaUrl?: string;
  isAudio?: boolean;
  audioDuration?: number;
  createdAt: number;
  status: 'sending' | 'sent' | 'delivered' | 'seen';
}

export interface Conversation {
  id: string;
  participantIds: string[];
  lastMessage: string;
  lastMessageTime: number;
  unreadCount: number;
  messages: ChatMessage[];
}

export interface MarketplaceItem {
  id: string;
  title: string;
  price: number;
  currency: string;
  location: string;
  category: string;
  description: string;
  imageUrl: string;
  sellerId: string;
  isSold: boolean;
  createdAt: number;
}

export interface Group {
  id: string;
  name: string;
  coverUrl: string;
  description: string;
  privacy: 'public' | 'private';
  memberIds: string[];
  adminIds: string[];
  createdAt: number;
}

export interface NotificationItem {
  id: string;
  recipientId: string;
  actorId: string;
  type: 'like' | 'comment' | 'friend_request' | 'friend_accept' | 'admin_announcement' | 'marketplace' | 'group_invite';
  targetId?: string;
  message: string;
  isRead: boolean;
  createdAt: number;
}

export interface ReportTicket {
  id: string;
  reporterId: string;
  targetType: 'post' | 'user' | 'story' | 'comment';
  targetId: string;
  reason: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: number;
  moderatorNotes?: string;
}

export interface SiteSettings {
  siteName: string;
  maintenanceMode: boolean;
  allowNewRegistrations: boolean;
  globalAnnouncement: string;
  announcementActive: boolean;
  dataSaverDefault: boolean;
  totalViews: number;
}

export type TabType = 
  | 'feed' 
  | 'friends' 
  | 'messages' 
  | 'watch' 
  | 'notifications' 
  | 'marketplace' 
  | 'groups' 
  | 'menu' 
  | 'profile' 
  | 'admin';

export type Language = 'bn' | 'en';

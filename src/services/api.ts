import { 
  User, Post, Story, Conversation, MarketplaceItem, Group, 
  NotificationItem, ReportTicket, SiteSettings, ReactionType 
} from '../types';

const API_BASE = '/api';

function getHeaders(): HeadersInit {
  const token = localStorage.getItem('genzbook_token');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export const api = {
  // Auth
  async login(emailOrUsername: string, password: string): Promise<{ success: boolean; token: string; user: User }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ emailOrUsername, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed');
    return data;
  },

  async register(data: { name: string; username?: string; gender?: string; dob?: string; email: string; password: string }): Promise<{ success: boolean; token: string; user: User }> {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const resData = await res.json();
    if (!res.ok) throw new Error(resData.error || 'Registration failed');
    return resData;
  },

  async getMe(): Promise<{ success: boolean; user: User }> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Not authenticated');
    return data;
  },

  // Users
  async getUsers(): Promise<User[]> {
    const res = await fetch(`${API_BASE}/users`, { headers: getHeaders() });
    if (!res.ok) return [];
    return res.json();
  },

  async getUser(id: string): Promise<User | null> {
    const res = await fetch(`${API_BASE}/users/${id}`, { headers: getHeaders() });
    if (!res.ok) return null;
    return res.json();
  },

  async updateProfile(id: string, updates: Partial<User>): Promise<User> {
    const res = await fetch(`${API_BASE}/users/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update profile');
    return data;
  },

  // Friends
  async sendFriendRequest(senderId: string, targetId: string) {
    const res = await fetch(`${API_BASE}/users/friends/request`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ senderId, targetId }),
    });
    return res.json();
  },

  async cancelFriendRequest(senderId: string, targetId: string) {
    const res = await fetch(`${API_BASE}/users/friends/cancel`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ senderId, targetId }),
    });
    return res.json();
  },

  async acceptFriendRequest(currentUserId: string, targetId: string) {
    const res = await fetch(`${API_BASE}/users/friends/accept`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ currentUserId, targetId }),
    });
    return res.json();
  },

  async rejectFriendRequest(currentUserId: string, targetId: string) {
    const res = await fetch(`${API_BASE}/users/friends/reject`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ currentUserId, targetId }),
    });
    return res.json();
  },

  async unfriend(currentUserId: string, targetId: string) {
    const res = await fetch(`${API_BASE}/users/friends/unfriend`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ currentUserId, targetId }),
    });
    return res.json();
  },

  // Posts
  async getPosts(groupId?: string): Promise<Post[]> {
    const url = groupId ? `${API_BASE}/posts?groupId=${groupId}` : `${API_BASE}/posts`;
    const res = await fetch(url, { headers: getHeaders() });
    if (!res.ok) return [];
    return res.json();
  },

  async createPost(postData: {
    authorId: string;
    content: string;
    mediaUrl?: string;
    mediaType?: 'image' | 'video';
    backgroundStyle?: string;
    privacy?: 'public' | 'friends' | 'only_me';
    groupId?: string;
  }): Promise<Post> {
    const res = await fetch(`${API_BASE}/posts`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(postData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create post');
    return data;
  },

  async deletePost(id: string) {
    const res = await fetch(`${API_BASE}/posts/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return res.json();
  },

  async reactToPost(postId: string, userId: string, reaction: ReactionType): Promise<Post> {
    const res = await fetch(`${API_BASE}/posts/${postId}/react`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ userId, reaction, reactionType: reaction }),
    });
    return res.json();
  },

  async addComment(postId: string, authorId: string, text: string, mediaUrl?: string): Promise<Post> {
    const res = await fetch(`${API_BASE}/posts/${postId}/comments`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ authorId, text, mediaUrl }),
    });
    return res.json();
  },

  async deleteComment(postId: string, commentId: string): Promise<Post> {
    const res = await fetch(`${API_BASE}/posts/${postId}/comments/${commentId}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return res.json();
  },

  async reactToComment(postId: string, commentId: string, userId: string, reaction: ReactionType): Promise<Post> {
    const res = await fetch(`${API_BASE}/posts/${postId}/comments/${commentId}/react`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ userId, reaction, reactionType: reaction }),
    });
    return res.json();
  },

  async replyToComment(postId: string, commentId: string, authorId: string, text: string, mediaUrl?: string): Promise<Post> {
    const res = await fetch(`${API_BASE}/posts/${postId}/comments/${commentId}/reply`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ authorId, text, mediaUrl }),
    });
    return res.json();
  },

  async deleteReply(postId: string, commentId: string, replyId: string): Promise<Post> {
    const res = await fetch(`${API_BASE}/posts/${postId}/comments/${commentId}/replies/${replyId}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return res.json();
  },

  async reactToReply(postId: string, commentId: string, replyId: string, userId: string, reaction: ReactionType): Promise<Post> {
    const res = await fetch(`${API_BASE}/posts/${postId}/comments/${commentId}/replies/${replyId}/react`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ userId, reaction, reactionType: reaction }),
    });
    return res.json();
  },

  async pinPost(postId: string): Promise<Post> {
    const res = await fetch(`${API_BASE}/posts/${postId}/pin`, {
      method: 'POST',
      headers: getHeaders(),
    });
    return res.json();
  },

  async sharePost(postId: string): Promise<Post> {
    const res = await fetch(`${API_BASE}/posts/${postId}/share`, {
      method: 'POST',
      headers: getHeaders(),
    });
    return res.json();
  },

  async reportPost(postId: string, reporterId: string, reason: string) {
    const res = await fetch(`${API_BASE}/posts/${postId}/report`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ reporterId, reason }),
    });
    return res.json();
  },

  // Stories
  async getStories(): Promise<Story[]> {
    const res = await fetch(`${API_BASE}/stories`, { headers: getHeaders() });
    if (!res.ok) return [];
    return res.json();
  },

  async createStory(storyData: {
    authorId: string;
    mediaUrl?: string;
    mediaType?: 'image' | 'text';
    textContent?: string;
    bgColor?: string;
  }): Promise<Story> {
    const res = await fetch(`${API_BASE}/stories`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(storyData),
    });
    return res.json();
  },

  async viewStory(storyId: string, userId: string): Promise<Story> {
    const res = await fetch(`${API_BASE}/stories/${storyId}/view`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ userId }),
    });
    return res.json();
  },

  async deleteStory(storyId: string) {
    const res = await fetch(`${API_BASE}/stories/${storyId}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return res.json();
  },

  // Conversations & Chat
  async getConversations(userId: string): Promise<Conversation[]> {
    const res = await fetch(`${API_BASE}/conversations?userId=${userId}`, { headers: getHeaders() });
    if (!res.ok) return [];
    return res.json();
  },

  async sendMessage(msgData: {
    convId?: string;
    senderId: string;
    recipientId?: string;
    text?: string;
    mediaUrl?: string;
    isAudio?: boolean;
    audioDuration?: number;
  }): Promise<Conversation> {
    const res = await fetch(`${API_BASE}/conversations/send`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(msgData),
    });
    return res.json();
  },

  async markConversationAsRead(convId: string, userId: string): Promise<boolean> {
    const res = await fetch(`${API_BASE}/conversations/read`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ convId, userId }),
    });
    return res.ok;
  },

  // Marketplace
  async getMarketplace(): Promise<MarketplaceItem[]> {
    const res = await fetch(`${API_BASE}/marketplace`, { headers: getHeaders() });
    if (!res.ok) return [];
    return res.json();
  },

  async createMarketplaceItem(itemData: Partial<MarketplaceItem>): Promise<MarketplaceItem> {
    const res = await fetch(`${API_BASE}/marketplace`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(itemData),
    });
    return res.json();
  },

  async toggleMarketplaceSold(id: string): Promise<MarketplaceItem> {
    const res = await fetch(`${API_BASE}/marketplace/${id}/sold`, {
      method: 'PUT',
      headers: getHeaders(),
    });
    return res.json();
  },

  async deleteMarketplaceItem(id: string) {
    const res = await fetch(`${API_BASE}/marketplace/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return res.json();
  },

  // Groups
  async getGroups(): Promise<Group[]> {
    const res = await fetch(`${API_BASE}/groups`, { headers: getHeaders() });
    if (!res.ok) return [];
    return res.json();
  },

  async createGroup(groupData: { name: string; description: string; coverUrl?: string; privacy?: 'public' | 'private'; creatorId: string }): Promise<Group> {
    const res = await fetch(`${API_BASE}/groups`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(groupData),
    });
    return res.json();
  },

  async joinGroup(groupId: string, userId: string): Promise<Group> {
    const res = await fetch(`${API_BASE}/groups/${groupId}/join`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ userId }),
    });
    return res.json();
  },

  async leaveGroup(groupId: string, userId: string): Promise<Group> {
    const res = await fetch(`${API_BASE}/groups/${groupId}/leave`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ userId }),
    });
    return res.json();
  },

  // Notifications
  async getNotifications(userId: string): Promise<NotificationItem[]> {
    const res = await fetch(`${API_BASE}/notifications?userId=${userId}`, { headers: getHeaders() });
    if (!res.ok) return [];
    return res.json();
  },

  async markNotificationRead(id: string): Promise<NotificationItem> {
    const res = await fetch(`${API_BASE}/notifications/${id}/read`, {
      method: 'PUT',
      headers: getHeaders(),
    });
    return res.json();
  },

  async markAllNotificationsRead(userId: string) {
    const res = await fetch(`${API_BASE}/notifications/read-all`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ userId }),
    });
    return res.json();
  },

  // Admin
  async adminLogin(password: string): Promise<{ success: boolean; adminToken: string; adminUser: User }> {
    const res = await fetch(`${API_BASE}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Admin login failed');
    return data;
  },

  async getAdminStats(): Promise<any> {
    const res = await fetch(`${API_BASE}/admin/stats`, { headers: getHeaders() });
    return res.json();
  },

  async banUser(userId: string): Promise<User> {
    const res = await fetch(`${API_BASE}/admin/users/${userId}/ban`, {
      method: 'POST',
      headers: getHeaders(),
    });
    return res.json();
  },

  async unbanUser(userId: string): Promise<User> {
    const res = await fetch(`${API_BASE}/admin/users/${userId}/unban`, {
      method: 'POST',
      headers: getHeaders(),
    });
    return res.json();
  },

  async toggleVerifyBadge(userId: string): Promise<User> {
    const res = await fetch(`${API_BASE}/admin/users/${userId}/verify`, {
      method: 'POST',
      headers: getHeaders(),
    });
    return res.json();
  },

  async updateUserRole(userId: string, role: string): Promise<User> {
    const res = await fetch(`${API_BASE}/admin/users/${userId}/role`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ role }),
    });
    return res.json();
  },

  async deleteUser(userId: string) {
    const res = await fetch(`${API_BASE}/admin/users/${userId}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return res.json();
  },

  async getReports(): Promise<ReportTicket[]> {
    const res = await fetch(`${API_BASE}/admin/reports`, { headers: getHeaders() });
    return res.json();
  },

  async resolveReport(reportId: string, status: string, notes?: string): Promise<ReportTicket> {
    const res = await fetch(`${API_BASE}/admin/reports/${reportId}/resolve`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ status, notes }),
    });
    return res.json();
  },

  async getSettings(): Promise<SiteSettings> {
    const res = await fetch(`${API_BASE}/admin/settings`, { headers: getHeaders() });
    return res.json();
  },

  async updateSettings(settings: Partial<SiteSettings>): Promise<SiteSettings> {
    const res = await fetch(`${API_BASE}/admin/settings`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(settings),
    });
    return res.json();
  }
};

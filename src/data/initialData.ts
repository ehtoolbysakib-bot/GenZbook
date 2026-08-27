import { User, Post, Story, Conversation, MarketplaceItem, Group, NotificationItem, ReportTicket, SiteSettings } from '../types';

export const initialUsers: User[] = [];
export const initialPosts: Post[] = [];
export const initialStories: Story[] = [];
export const initialConversations: Conversation[] = [];
export const initialMarketplace: MarketplaceItem[] = [];
export const initialGroups: Group[] = [];
export const initialNotifications: NotificationItem[] = [];
export const initialReports: ReportTicket[] = [];

export const defaultSiteSettings: SiteSettings = {
  siteName: 'GenZbook',
  maintenanceMode: false,
  allowNewRegistrations: true,
  globalAnnouncement: '',
  announcementActive: false,
  dataSaverDefault: false,
  totalViews: 0
};

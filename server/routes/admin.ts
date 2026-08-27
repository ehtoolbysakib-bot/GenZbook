import { Router, Request, Response } from 'express';
import { User } from '../models/User';
import { Post } from '../models/Post';
import { Story } from '../models/Story';
import { ReportTicket } from '../models/Report';
import { Settings } from '../models/Settings';
import { MarketplaceItem } from '../models/MarketplaceItem';
import { Group } from '../models/Group';
import { isDbConnected } from '../db';
import bcrypt from 'bcryptjs';

const router = Router();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Sakib@7890';

// Admin Login verification
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { password } = req.body;
    if (!password) {
      return res.status(400).json({ error: 'Admin password is required' });
    }

    if (password !== ADMIN_PASSWORD) {
      return res.status(401).json({ error: 'Incorrect master admin password! Access Denied.' });
    }

    // Find or create master admin user
    let adminUser = await User.findOne({ role: 'admin' });
    if (!adminUser) {
      const hashed = await bcrypt.hash(ADMIN_PASSWORD, 10);
      adminUser = await User.create({
        name: 'Md Sakib Hosen (Admin)',
        username: 'sakib_admin',
        email: 'mdsakibhosen1219@gmail.com',
        password: hashed,
        role: 'admin',
        isVerified: true,
        bio: 'Official Administrator of GenZbook 🛡️',
        avatar: '',
        gender: 'male',
        livesIn: 'Dhaka, Bangladesh',
        from: 'Barisal, Bangladesh',
        worksAt: 'GenZbook Headquarters',
        education: 'CSE & System Architecture'
      });
    }

    return res.json({
      success: true,
      message: 'Admin authenticated successfully',
      adminToken: 'admin_session_' + Date.now(),
      adminUser: adminUser.toJSON()
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Admin Live Stats
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const [totalUsers, totalPosts, totalStories, totalReports, totalMarketplace, totalGroups, bannedUsers, verifiedUsers] = await Promise.all([
      User.countDocuments(),
      Post.countDocuments(),
      Story.countDocuments(),
      ReportTicket.countDocuments({ status: 'pending' }),
      MarketplaceItem.countDocuments(),
      Group.countDocuments(),
      User.countDocuments({ isBanned: true }),
      User.countDocuments({ isVerified: true })
    ]);

    const settings = await Settings.findOne() || {
      siteName: 'GenZbook',
      maintenanceMode: false,
      allowNewRegistrations: true,
      globalAnnouncement: 'স্বাগতম GenZbook-এ! ফাস্ট এবং আধুনিক সোশ্যাল মিডিয়া প্ল্যাটফর্ম।',
      announcementActive: true,
      dataSaverDefault: false
    };

    return res.json({
      dbStatus: isDbConnected() ? 'Connected (MongoDB Atlas)' : 'Reconnecting...',
      databaseName: 'genzbook_db',
      totalUsers,
      totalPosts,
      totalStories,
      pendingReports: totalReports,
      totalMarketplace,
      totalGroups,
      bannedUsers,
      verifiedUsers,
      settings
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Ban User
router.post('/users/:id/ban', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndUpdate(id, { isBanned: true }, { new: true });
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json(user.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Unban User
router.post('/users/:id/unban', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndUpdate(id, { isBanned: false }, { new: true });
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json(user.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Toggle Verified Checkmark
router.post('/users/:id/verify', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    user.isVerified = !user.isVerified;
    await user.save();
    return res.json(user.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Change User Role
router.post('/users/:id/role', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    if (!['admin', 'moderator', 'user'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const user = await User.findByIdAndUpdate(id, { role }, { new: true });
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json(user.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Delete User permanently
router.delete('/users/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await User.findByIdAndDelete(id);
    // Also cleanup their posts
    await Post.deleteMany({ authorId: id });
    return res.json({ success: true, message: 'User and their posts permanently deleted' });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Get reports
router.get('/reports', async (req: Request, res: Response) => {
  try {
    const reports = await ReportTicket.find().sort({ createdAt: -1 });
    return res.json(reports.map(r => r.toJSON()));
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Resolve report
router.post('/reports/:id/resolve', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    const report = await ReportTicket.findByIdAndUpdate(
      id,
      { status: status || 'resolved', moderatorNotes: notes },
      { new: true }
    );
    if (!report) return res.status(404).json({ error: 'Report not found' });
    return res.json(report.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Get Site Settings
router.get('/settings', async (req: Request, res: Response) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({
        siteName: 'GenZbook',
        maintenanceMode: false,
        allowNewRegistrations: true,
        globalAnnouncement: '📢 স্বাগতম GenZbook-এ! ফাস্ট এবং আধুনিক সোশ্যাল মিডিয়া প্ল্যাটফর্ম।',
        announcementActive: true,
        dataSaverDefault: false,
        totalViews: 1
      });
    }
    return res.json(settings.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Update Site Settings
router.put('/settings', async (req: Request, res: Response) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings(req.body);
    } else {
      Object.assign(settings, req.body);
    }
    await settings.save();
    return res.json(settings.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;

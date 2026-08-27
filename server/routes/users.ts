import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { User } from '../models/User';
import { NotificationItem } from '../models/Notification';
import { broadcastToUsers } from '../websocket';

const router = Router();

async function findUser(idOrVal: string) {
  if (!idOrVal) return null;
  try {
    if (mongoose.isValidObjectId(idOrVal)) {
      const u = await User.findById(idOrVal);
      if (u) return u;
    }
  } catch {}
  return await User.findOne({
    $or: [{ username: idOrVal }, { email: idOrVal }]
  }).catch(() => null);
}

// Get all users
router.get('/', async (req: Request, res: Response) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return res.json(users.map(u => u.toJSON()));
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Get user by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = await findUser(id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json(user.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Update user profile
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const allowedUpdates = [
      'name', 'bio', 'avatar', 'coverPhoto', 'livesIn', 'from',
      'worksAt', 'education', 'relationship', 'username'
    ];

    const updates: any = {};
    for (const key of allowedUpdates) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const user = await findUser(id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    Object.assign(user, updates);
    await user.save();

    return res.json(user.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Friend Request: Send
router.post('/friends/request', async (req: Request, res: Response) => {
  try {
    const { senderId, targetId } = req.body;
    if (!senderId || !targetId || senderId === targetId) {
      return res.status(400).json({ error: 'Invalid user IDs' });
    }

    const sender = await findUser(senderId);
    const target = await findUser(targetId);
    if (!sender || !target) return res.status(404).json({ error: 'User not found' });

    const sId = sender._id.toString();
    const tId = target._id.toString();

    if (!sender.friendRequestsSent.includes(tId)) {
      sender.friendRequestsSent.push(tId);
      await sender.save();
    }

    if (!target.friendRequestsReceived.includes(sId)) {
      target.friendRequestsReceived.push(sId);
      await target.save();

      // Create notification
      const notif = await NotificationItem.create({
        recipientId: tId,
        actorId: sId,
        type: 'friend_request',
        targetId: sId,
        message: `${sender.name} আপনাকে ফ্রেন্ড রিকোয়েস্ট পাঠিয়েছেন।`,
        isRead: false,
        createdAt: Date.now()
      });

      broadcastToUsers([tId], {
        type: 'notification',
        notification: notif.toJSON()
      });
    }

    broadcastToUsers([sId, tId], {
      type: 'user_updated',
      sender: sender.toJSON(),
      target: target.toJSON()
    });

    return res.json({ success: true, sender: sender.toJSON(), target: target.toJSON() });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Friend Request: Cancel
router.post('/friends/cancel', async (req: Request, res: Response) => {
  try {
    const { senderId, targetId } = req.body;
    const sender = await findUser(senderId);
    const target = await findUser(targetId);
    if (!sender || !target) return res.status(404).json({ error: 'User not found' });

    const sId = sender._id.toString();
    const tId = target._id.toString();

    sender.friendRequestsSent = sender.friendRequestsSent.filter(id => id !== tId && id !== targetId);
    await sender.save();

    target.friendRequestsReceived = target.friendRequestsReceived.filter(id => id !== sId && id !== senderId);
    await target.save();

    broadcastToUsers([sId, tId], {
      type: 'user_updated',
      sender: sender.toJSON(),
      target: target.toJSON()
    });

    return res.json({ success: true });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Friend Request: Accept
router.post('/friends/accept', async (req: Request, res: Response) => {
  try {
    const { currentUserId, targetId } = req.body;
    const user = await findUser(currentUserId);
    const target = await findUser(targetId);
    if (!user || !target) return res.status(404).json({ error: 'User not found' });

    const uId = user._id.toString();
    const tId = target._id.toString();

    user.friendRequestsReceived = user.friendRequestsReceived.filter(id => id !== tId && id !== targetId);
    if (!user.friends.includes(tId)) user.friends.push(tId);
    await user.save();

    target.friendRequestsSent = target.friendRequestsSent.filter(id => id !== uId && id !== currentUserId);
    if (!target.friends.includes(uId)) target.friends.push(uId);
    await target.save();

    // Create accept notification
    const notif = await NotificationItem.create({
      recipientId: tId,
      actorId: uId,
      type: 'friend_accept',
      targetId: uId,
      message: `${user.name} আপনার ফ্রেন্ড রিকোয়েস্ট গ্রহণ করেছেন।`,
      isRead: false,
      createdAt: Date.now()
    });

    broadcastToUsers([tId], {
      type: 'notification',
      notification: notif.toJSON()
    });

    broadcastToUsers([uId, tId], {
      type: 'user_updated',
      sender: user.toJSON(),
      target: target.toJSON()
    });

    return res.json({ success: true, user: user.toJSON(), target: target.toJSON() });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Friend Request: Reject
router.post('/friends/reject', async (req: Request, res: Response) => {
  try {
    const { currentUserId, targetId } = req.body;
    const user = await findUser(currentUserId);
    const target = await findUser(targetId);
    if (!user || !target) return res.status(404).json({ error: 'User not found' });

    const uId = user._id.toString();
    const tId = target._id.toString();

    user.friendRequestsReceived = user.friendRequestsReceived.filter(id => id !== tId && id !== targetId);
    await user.save();

    target.friendRequestsSent = target.friendRequestsSent.filter(id => id !== uId && id !== currentUserId);
    await target.save();

    broadcastToUsers([uId, tId], {
      type: 'user_updated',
      sender: user.toJSON(),
      target: target.toJSON()
    });

    return res.json({ success: true });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Unfriend
router.post('/friends/unfriend', async (req: Request, res: Response) => {
  try {
    const { currentUserId, targetId } = req.body;
    const user = await findUser(currentUserId);
    const target = await findUser(targetId);
    if (!user || !target) return res.status(404).json({ error: 'User not found' });

    const uId = user._id.toString();
    const tId = target._id.toString();

    user.friends = user.friends.filter(id => id !== tId && id !== targetId);
    await user.save();

    target.friends = target.friends.filter(id => id !== uId && id !== currentUserId);
    await target.save();

    broadcastToUsers([uId, tId], {
      type: 'user_updated',
      sender: user.toJSON(),
      target: target.toJSON()
    });

    return res.json({ success: true });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;

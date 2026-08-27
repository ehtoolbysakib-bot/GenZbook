import { Router, Request, Response } from 'express';
import { NotificationItem } from '../models/Notification';

const router = Router();

// Get user notifications
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = req.query.userId as string | undefined;
    if (!userId) {
      return res.status(400).json({ error: 'userId query param is required' });
    }

    const notifications = await NotificationItem.find({
      recipientId: userId
    }).sort({ createdAt: -1 }).limit(50);

    return res.json(notifications.map(n => n.toJSON()));
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Mark single as read
router.put('/:id/read', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const notif = await NotificationItem.findById(id);
    if (!notif) return res.status(404).json({ error: 'Notification not found' });

    notif.isRead = true;
    await notif.save();
    return res.json(notif.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Mark all as read
router.put('/read-all', async (req: Request, res: Response) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ error: 'userId is required' });

    await NotificationItem.updateMany(
      { recipientId: userId, isRead: false },
      { $set: { isRead: true } }
    );

    return res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;

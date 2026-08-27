import { Router, Request, Response } from 'express';
import { Group } from '../models/Group';

const router = Router();

// Get all groups
router.get('/', async (req: Request, res: Response) => {
  try {
    const groups = await Group.find().sort({ createdAt: -1 });
    return res.json(groups.map(g => g.toJSON()));
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Create group
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, description, coverUrl, privacy, creatorId } = req.body;
    if (!name || !creatorId) {
      return res.status(400).json({ error: 'Name and creatorId are required' });
    }

    const group = await Group.create({
      name,
      description: description || '',
      coverUrl: coverUrl || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80',
      privacy: privacy || 'public',
      memberIds: [creatorId],
      adminIds: [creatorId],
      createdAt: Date.now()
    });

    return res.status(201).json(group.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Join group
router.post('/:id/join', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    const group = await Group.findById(id);
    if (!group) return res.status(404).json({ error: 'Group not found' });

    if (!group.memberIds.includes(userId)) {
      group.memberIds.push(userId);
      await group.save();
    }
    return res.json(group.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Leave group
router.post('/:id/leave', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    const group = await Group.findById(id);
    if (!group) return res.status(404).json({ error: 'Group not found' });

    group.memberIds = group.memberIds.filter(m => m !== userId);
    await group.save();
    return res.json(group.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;

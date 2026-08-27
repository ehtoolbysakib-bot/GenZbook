import { Router, Request, Response } from 'express';
import { Story } from '../models/Story';

const router = Router();

// Get stories (last 24-48 hours)
router.get('/', async (req: Request, res: Response) => {
  try {
    const stories = await Story.find().sort({ createdAt: -1 }).limit(50);
    return res.json(stories.map(s => s.toJSON()));
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Create story
router.post('/', async (req: Request, res: Response) => {
  try {
    const { authorId, mediaUrl, mediaType, textContent, bgColor } = req.body;
    if (!authorId) {
      return res.status(400).json({ error: 'Author ID is required' });
    }

    const story = await Story.create({
      authorId,
      mediaUrl,
      mediaType: mediaType || 'image',
      textContent,
      bgColor: bgColor || 'from-blue-600 to-indigo-600',
      createdAt: Date.now(),
      viewers: []
    });

    return res.status(201).json(story.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// View story
router.post('/:id/view', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ error: 'userId is required' });

    const story = await Story.findById(id);
    if (!story) return res.status(404).json({ error: 'Story not found' });

    if (!story.viewers.includes(userId)) {
      story.viewers.push(userId);
      await story.save();
    }

    return res.json(story.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Delete story
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await Story.findByIdAndDelete(id);
    return res.json({ success: true, message: 'Story deleted' });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;

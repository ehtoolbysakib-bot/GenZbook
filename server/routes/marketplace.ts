import { Router, Request, Response } from 'express';
import { MarketplaceItem } from '../models/MarketplaceItem';

const router = Router();

// Get marketplace items
router.get('/', async (req: Request, res: Response) => {
  try {
    const items = await MarketplaceItem.find().sort({ createdAt: -1 });
    return res.json(items.map(i => i.toJSON()));
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Create item
router.post('/', async (req: Request, res: Response) => {
  try {
    const { title, price, currency, location, category, description, imageUrl, sellerId } = req.body;
    if (!title || price === undefined || !sellerId) {
      return res.status(400).json({ error: 'Title, price, and sellerId are required' });
    }

    const item = await MarketplaceItem.create({
      title,
      price: Number(price),
      currency: currency || '৳',
      location: location || 'Dhaka, Bangladesh',
      category: category || 'General',
      description: description || '',
      imageUrl: imageUrl || '',
      sellerId,
      isSold: false,
      createdAt: Date.now()
    });

    return res.status(201).json(item.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Toggle sold
router.put('/:id/sold', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const item = await MarketplaceItem.findById(id);
    if (!item) return res.status(404).json({ error: 'Item not found' });

    item.isSold = !item.isSold;
    await item.save();
    return res.json(item.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Delete item
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await MarketplaceItem.findByIdAndDelete(id);
    return res.json({ success: true, message: 'Item deleted' });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;

import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { Conversation } from '../models/Conversation';
import { broadcastToUsers } from '../websocket';

const router = Router();

// Get conversations for user
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = req.query.userId as string | undefined;
    if (!userId) {
      return res.status(400).json({ error: 'userId query param is required' });
    }

    const conversations = await Conversation.find({
      participantIds: userId
    }).sort({ lastMessageTime: -1 });

    return res.json(conversations.map(c => c.toJSON()));
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Send message / create conversation
router.post('/send', async (req: Request, res: Response) => {
  try {
    const { convId, senderId, recipientId, text, mediaUrl, isAudio, audioDuration } = req.body;
    if (!senderId || (!convId && !recipientId)) {
      return res.status(400).json({ error: 'Missing required message fields' });
    }

    let conversation: any = null;
    if (convId && mongoose.isValidObjectId(convId)) {
      conversation = await Conversation.findById(convId).catch(() => null);
    }

    if (!conversation && (recipientId || convId)) {
      const otherId = recipientId || (convId && convId.startsWith('new_') ? convId.replace('new_', '') : undefined);
      if (otherId) {
        // Find existing between these 2 users
        conversation = await Conversation.findOne({
          participantIds: { $all: [senderId, otherId] }
        });

        if (!conversation) {
          conversation = await Conversation.create({
            participantIds: [senderId, otherId],
            lastMessage: text || (isAudio ? 'Voice message' : 'Photo'),
            lastMessageTime: Date.now(),
            unreadCount: 1,
            messages: []
          });
        }
      }
    }

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    const newMsg = {
      id: 'm_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      senderId,
      text: text || '',
      mediaUrl,
      isAudio: Boolean(isAudio),
      audioDuration,
      createdAt: Date.now(),
      status: 'delivered' as const
    };

    conversation.messages.push(newMsg);
    conversation.lastMessage = isAudio ? '🎤 Voice message' : (mediaUrl ? '📷 Photo' : (text || ''));
    conversation.lastMessageTime = Date.now();
    await conversation.save();

    const convJson = conversation.toJSON();

    // Real-time broadcast to both participants
    broadcastToUsers(conversation.participantIds, {
      type: 'new_message',
      conversation: convJson,
      message: newMsg,
      senderId
    });

    return res.json(convJson);
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Mark conversation as read
router.post('/read', async (req: Request, res: Response) => {
  try {
    const { convId, userId } = req.body;
    if (!convId || !userId) {
      return res.status(400).json({ error: 'Missing convId or userId' });
    }

    if (mongoose.isValidObjectId(convId)) {
      const conv = await Conversation.findById(convId);
      if (conv) {
        conv.unreadCount = 0;
        await conv.save();

        broadcastToUsers(conv.participantIds, {
          type: 'messages_read',
          convId,
          userId
        });

        return res.json({ success: true });
      }
    }

    return res.json({ success: false });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;

import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { Post } from '../models/Post';
import { ReportTicket } from '../models/Report';
import { NotificationItem } from '../models/Notification';
import { User } from '../models/User';

const router = Router();

// Get all posts
router.get('/', async (req: Request, res: Response) => {
  try {
    const groupId = req.query.groupId as string | undefined;
    const query = groupId ? { groupId } : {};
    const posts = await Post.find(query).sort({ isPinned: -1, createdAt: -1 }).limit(100);
    return res.json(posts.map(p => p.toJSON()));
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Create post
router.post('/', async (req: Request, res: Response) => {
  try {
    const { authorId, content, mediaUrl, mediaType, backgroundStyle, privacy, groupId } = req.body;
    if (!authorId) {
      return res.status(400).json({ error: 'Author ID is required' });
    }
    if (!content && !mediaUrl) {
      return res.status(400).json({ error: 'Post must have content or media' });
    }

    const newPost = await Post.create({
      authorId,
      content: content || '',
      mediaUrl,
      mediaType: mediaType || 'image',
      backgroundStyle,
      privacy: privacy || 'public',
      groupId,
      createdAt: Date.now(),
      reactions: new Map(),
      comments: [],
      sharesCount: 0,
      isPinned: false,
      isReported: false
    });

    return res.status(201).json(newPost.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Delete post
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    let deletedPost = null;
    if (mongoose.isValidObjectId(id)) {
      deletedPost = await Post.findByIdAndDelete(id);
    }
    if (!deletedPost) {
      deletedPost = await Post.findOneAndDelete({ _id: id });
    }
    if (!deletedPost) {
      deletedPost = await Post.findOneAndDelete({ id: id });
    }
    
    // Clean up any report tickets or notifications associated with this post
    await ReportTicket.deleteMany({ targetId: id });
    await NotificationItem.deleteMany({ targetId: id });

    return res.json({ success: true, message: 'Post deleted successfully', id });
  } catch (error: any) {
    console.error('Error deleting post:', error);
    return res.status(500).json({ error: error.message });
  }
});

// Pin / Unpin post
router.put('/:id/pin', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const post = await Post.findById(id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    post.isPinned = !post.isPinned;
    await post.save();
    return res.json(post.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Share post
router.post('/:id/share', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    const origPost = await Post.findById(id);
    if (!origPost) return res.status(404).json({ error: 'Post not found' });

    origPost.sharesCount = (origPost.sharesCount || 0) + 1;
    await origPost.save();

    if (userId) {
      const actor = await User.findById(userId);
      const sharedPost = await Post.create({
        authorId: userId,
        content: `Shared post by @${origPost.authorId}`,
        mediaUrl: origPost.mediaUrl,
        mediaType: origPost.mediaType,
        backgroundStyle: origPost.backgroundStyle,
        privacy: 'public',
        createdAt: Date.now(),
        reactions: new Map(),
        comments: [],
        sharesCount: 0,
        isPinned: false,
        isReported: false
      });

      // Notification
      if (origPost.authorId !== userId && actor) {
        await NotificationItem.create({
          recipientId: origPost.authorId,
          actorId: userId,
          type: 'like',
          targetId: origPost.id,
          message: `${actor.name} আপনার পোস্ট শেয়ার করেছেন!`,
          isRead: false,
          createdAt: Date.now()
        });
      }

      return res.json(sharedPost.toJSON());
    }

    return res.json(origPost.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// React to post
router.post('/:id/react', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    const reactionType = req.body.reactionType || req.body.reaction || 'like';
    if (!userId) return res.status(400).json({ error: 'userId is required' });

    let post = null;
    if (mongoose.isValidObjectId(id)) {
      post = await Post.findById(id);
    }
    if (!post) {
      post = await Post.findOne({ _id: id });
    }
    if (!post) {
      post = await Post.findOne({ id: id });
    }
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const reactionsMap: Map<string, string> = post.reactions instanceof Map 
      ? post.reactions 
      : new Map(Object.entries(post.reactions || {}) as [string, string][]);
    
    if (reactionsMap.get(userId) === reactionType) {
      // Remove reaction if same
      reactionsMap.delete(userId);
    } else {
      // Set new reaction
      reactionsMap.set(userId, reactionType as string);
      
      // Notify author
      if (post.authorId !== userId) {
        let actor = null;
        if (mongoose.isValidObjectId(userId)) {
          actor = await User.findById(userId);
        }
        if (!actor) {
          actor = await User.findOne({ _id: userId }) || await User.findOne({ id: userId });
        }
        if (actor) {
          await NotificationItem.create({
            recipientId: post.authorId,
            actorId: userId,
            type: 'like',
            targetId: post.id,
            message: `${actor.name} আপনার পোস্টে ${reactionType} রিয়েক্ট দিয়েছেন।`,
            isRead: false,
            createdAt: Date.now()
          });
        }
      }
    }

    post.reactions = reactionsMap;
    post.markModified('reactions');
    await post.save();

    return res.json(post.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Add comment
router.post('/:id/comments', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { authorId, text, mediaUrl } = req.body;
    if (!authorId || (!text && !mediaUrl)) {
      return res.status(400).json({ error: 'Comment must have author and content' });
    }

    let post = null;
    if (mongoose.isValidObjectId(id)) {
      post = await Post.findById(id);
    }
    if (!post) {
      post = await Post.findOne({ _id: id }) || await Post.findOne({ id });
    }
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const newComment = {
      id: 'c_' + Date.now() + '_' + Math.random().toString(36).substring(2, 5),
      postId: post.id,
      authorId,
      text: text || '',
      mediaUrl,
      createdAt: Date.now(),
      likes: [],
      reactions: new Map(),
      replies: []
    };

    post.comments.push(newComment as any);
    post.markModified('comments');
    await post.save();

    // Create notification
    if (post.authorId !== authorId) {
      let actor = null;
      if (mongoose.isValidObjectId(authorId)) {
        actor = await User.findById(authorId);
      }
      if (!actor) {
        actor = await User.findOne({ _id: authorId }) || await User.findOne({ id: authorId });
      }
      if (actor) {
        await NotificationItem.create({
          recipientId: post.authorId,
          actorId: authorId,
          type: 'comment',
          targetId: post.id,
          message: `${actor.name} আপনার পোস্টে মন্তব্য করেছেন: "${(text || '').substring(0, 35)}..."`,
          isRead: false,
          createdAt: Date.now()
        });
      }
    }

    return res.json(post.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Delete comment
router.delete('/:id/comments/:commentId', async (req: Request, res: Response) => {
  try {
    const { id, commentId } = req.params;
    let post = null;
    if (mongoose.isValidObjectId(id)) {
      post = await Post.findById(id);
    }
    if (!post) {
      post = await Post.findOne({ _id: id }) || await Post.findOne({ id });
    }
    if (!post) return res.status(404).json({ error: 'Post not found' });

    post.comments = post.comments.filter((c: any) => c.id !== commentId);
    post.markModified('comments');
    await post.save();

    return res.json(post.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// React to a comment
router.post('/:id/comments/:commentId/react', async (req: Request, res: Response) => {
  try {
    const { id, commentId } = req.params;
    const { userId } = req.body;
    const reactionType = req.body.reactionType || req.body.reaction || 'like';
    if (!userId) return res.status(400).json({ error: 'userId is required' });

    let post = null;
    if (mongoose.isValidObjectId(id)) {
      post = await Post.findById(id);
    }
    if (!post) {
      post = await Post.findOne({ _id: id }) || await Post.findOne({ id });
    }
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const comment = post.comments.find((c: any) => c.id === commentId);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    const reactionsMap: Map<string, string> = comment.reactions instanceof Map
      ? comment.reactions
      : new Map(Object.entries(comment.reactions || {}) as [string, string][]);

    if (reactionsMap.get(userId) === reactionType) {
      // Toggle off if clicking the same reaction
      reactionsMap.delete(userId);
    } else {
      reactionsMap.set(userId, reactionType);

      // Notify comment author if different user
      if (comment.authorId !== userId) {
        let actor = null;
        if (mongoose.isValidObjectId(userId)) {
          actor = await User.findById(userId);
        }
        if (!actor) {
          actor = await User.findOne({ _id: userId }) || await User.findOne({ id: userId });
        }
        if (actor) {
          await NotificationItem.create({
            recipientId: comment.authorId,
            actorId: userId,
            type: 'like',
            targetId: post.id,
            message: `${actor.name} আপনার মন্তব্যে ${reactionType} রিয়েক্ট দিয়েছেন।`,
            isRead: false,
            createdAt: Date.now()
          });
        }
      }
    }

    comment.reactions = reactionsMap;
    post.markModified('comments');
    await post.save();

    return res.json(post.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Reply to a comment
router.post('/:id/comments/:commentId/reply', async (req: Request, res: Response) => {
  try {
    const { id, commentId } = req.params;
    const { authorId, text, mediaUrl } = req.body;
    if (!authorId || (!text && !mediaUrl)) {
      return res.status(400).json({ error: 'Reply must have author and content' });
    }

    let post = null;
    if (mongoose.isValidObjectId(id)) {
      post = await Post.findById(id);
    }
    if (!post) {
      post = await Post.findOne({ _id: id }) || await Post.findOne({ id });
    }
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const comment = post.comments.find((c: any) => c.id === commentId);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    if (!Array.isArray(comment.replies)) {
      comment.replies = [];
    }

    const newReply = {
      id: 'rep_' + Date.now() + '_' + Math.random().toString(36).substring(2, 5),
      commentId,
      authorId,
      text: text || '',
      mediaUrl,
      createdAt: Date.now(),
      likes: [],
      reactions: new Map()
    };

    comment.replies.push(newReply as any);
    post.markModified('comments');
    await post.save();

    // Create notification to comment author
    if (comment.authorId !== authorId) {
      let actor = null;
      if (mongoose.isValidObjectId(authorId)) {
        actor = await User.findById(authorId);
      }
      if (!actor) {
        actor = await User.findOne({ _id: authorId }) || await User.findOne({ id: authorId });
      }
      if (actor) {
        await NotificationItem.create({
          recipientId: comment.authorId,
          actorId: authorId,
          type: 'comment',
          targetId: post.id,
          message: `${actor.name} আপনার মন্তব্যের উত্তর দিয়েছেন: "${(text || '').substring(0, 35)}..."`,
          isRead: false,
          createdAt: Date.now()
        });
      }
    }

    return res.json(post.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Delete reply
router.delete('/:id/comments/:commentId/replies/:replyId', async (req: Request, res: Response) => {
  try {
    const { id, commentId, replyId } = req.params;
    let post = null;
    if (mongoose.isValidObjectId(id)) {
      post = await Post.findById(id);
    }
    if (!post) {
      post = await Post.findOne({ _id: id }) || await Post.findOne({ id });
    }
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const comment = post.comments.find((c: any) => c.id === commentId);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    if (Array.isArray(comment.replies)) {
      comment.replies = comment.replies.filter((r: any) => r.id !== replyId);
      post.markModified('comments');
      await post.save();
    }

    return res.json(post.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// React to a reply
router.post('/:id/comments/:commentId/replies/:replyId/react', async (req: Request, res: Response) => {
  try {
    const { id, commentId, replyId } = req.params;
    const { userId } = req.body;
    const reactionType = req.body.reactionType || req.body.reaction || 'like';
    if (!userId) return res.status(400).json({ error: 'userId is required' });

    let post = null;
    if (mongoose.isValidObjectId(id)) {
      post = await Post.findById(id);
    }
    if (!post) {
      post = await Post.findOne({ _id: id }) || await Post.findOne({ id });
    }
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const comment = post.comments.find((c: any) => c.id === commentId);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    const reply = (comment.replies || []).find((r: any) => r.id === replyId);
    if (!reply) return res.status(404).json({ error: 'Reply not found' });

    const reactionsMap: Map<string, string> = reply.reactions instanceof Map
      ? reply.reactions
      : new Map(Object.entries(reply.reactions || {}) as [string, string][]);

    if (reactionsMap.get(userId) === reactionType) {
      reactionsMap.delete(userId);
    } else {
      reactionsMap.set(userId, reactionType);

      if (reply.authorId !== userId) {
        let actor = null;
        if (mongoose.isValidObjectId(userId)) {
          actor = await User.findById(userId);
        }
        if (!actor) {
          actor = await User.findOne({ _id: userId }) || await User.findOne({ id: userId });
        }
        if (actor) {
          await NotificationItem.create({
            recipientId: reply.authorId,
            actorId: userId,
            type: 'like',
            targetId: post.id,
            message: `${actor.name} আপনার উত্তরের পোস্টে ${reactionType} রিয়েক্ট দিয়েছেন।`,
            isRead: false,
            createdAt: Date.now()
          });
        }
      }
    }

    reply.reactions = reactionsMap;
    post.markModified('comments');
    await post.save();

    return res.json(post.toJSON());
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Report post
router.post('/:id/report', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { reporterId, reason } = req.body;
    const post = await Post.findById(id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    post.isReported = true;
    post.reportReason = reason || 'Reported by community';
    await post.save();

    if (reporterId) {
      await ReportTicket.create({
        reporterId,
        targetType: 'post',
        targetId: post.id,
        reason: reason || 'Community guideline violation',
        status: 'pending',
        createdAt: Date.now()
      });
    }

    return res.json({ success: true, message: 'Post reported to moderators' });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;

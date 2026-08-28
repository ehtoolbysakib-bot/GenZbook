import mongoose, { Schema, Document } from 'mongoose';

export interface ICommentReply {
  id: string;
  commentId: string;
  authorId: string;
  text: string;
  mediaUrl?: string;
  createdAt: number;
  likes?: string[];
  reactions?: Map<string, string> | Record<string, string>;
}

export interface IComment {
  id: string;
  postId: string;
  authorId: string;
  text: string;
  mediaUrl?: string;
  createdAt: number;
  likes?: string[];
  reactions?: Map<string, string> | Record<string, string>;
  replies?: ICommentReply[];
}

export interface IPost extends Document {
  authorId: string;
  content: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  backgroundStyle?: string;
  createdAt: number;
  privacy: 'public' | 'friends' | 'only_me';
  reactions: Map<string, string>;
  comments: IComment[];
  sharesCount: number;
  isPinned: boolean;
  groupId?: string;
  isReported: boolean;
  reportReason?: string;
}

const CommentReplySchema = new Schema<ICommentReply>({
  id: { type: String, required: true },
  commentId: { type: String, required: true },
  authorId: { type: String, required: true },
  text: { type: String, required: true },
  mediaUrl: { type: String },
  createdAt: { type: Number, default: () => Date.now() },
  likes: { type: [String], default: [] },
  reactions: { type: Map, of: String, default: {} }
}, { _id: false });

const CommentSchema = new Schema<IComment>({
  id: { type: String, required: true },
  postId: { type: String, required: true },
  authorId: { type: String, required: true },
  text: { type: String, required: true },
  mediaUrl: { type: String },
  createdAt: { type: Number, default: () => Date.now() },
  likes: { type: [String], default: [] },
  reactions: { type: Map, of: String, default: {} },
  replies: { type: [CommentReplySchema], default: [] }
}, { _id: false });

const PostSchema = new Schema<IPost>({
  authorId: { type: String, required: true, index: true },
  content: { type: String, default: '' },
  mediaUrl: { type: String },
  mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
  backgroundStyle: { type: String },
  createdAt: { type: Number, default: () => Date.now(), index: true },
  privacy: { type: String, enum: ['public', 'friends', 'only_me'], default: 'public' },
  reactions: { type: Map, of: String, default: {} },
  comments: { type: [CommentSchema], default: [] },
  sharesCount: { type: Number, default: 0 },
  isPinned: { type: Boolean, default: false },
  groupId: { type: String },
  isReported: { type: Boolean, default: false },
  reportReason: { type: String }
});

PostSchema.set('toJSON', {
  virtuals: true,
  transform: (_, ret: any) => {
    ret.id = ret._id.toString();
    if (ret.reactions instanceof Map) {
      ret.reactions = Object.fromEntries(ret.reactions);
    }
    if (Array.isArray(ret.comments)) {
      ret.comments = ret.comments.map((c: any) => {
        const commentObj = { ...c };
        if (commentObj.reactions instanceof Map) {
          commentObj.reactions = Object.fromEntries(commentObj.reactions);
        }
        if (Array.isArray(commentObj.replies)) {
          commentObj.replies = commentObj.replies.map((rep: any) => {
            const replyObj = { ...rep };
            if (replyObj.reactions instanceof Map) {
              replyObj.reactions = Object.fromEntries(replyObj.reactions);
            }
            return replyObj;
          });
        } else {
          commentObj.replies = [];
        }
        return commentObj;
      });
    }
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

export const Post: mongoose.Model<IPost> = (mongoose.models.Post as mongoose.Model<IPost>) || mongoose.model<IPost>('Post', PostSchema);

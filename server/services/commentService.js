import Comment from '../models/Comment.js';
import Video from '../models/Video.js';

/**
 * Fetch all comments for a video and assemble into a tree
 */
export const getComments = async (videoId) => {
  const all = await Comment.find({ video: videoId })
    .populate('author', 'nickname profileImage')
    .sort({ createdAt: -1 })
    .lean();

  // Build tree: group by parentComment
  const map = {};
  const roots = [];

  // First pass: index by id
  for (const c of all) {
    c.replies = [];
    map[c._id.toString()] = c;
  }

  // Second pass: attach children to parents
  for (const c of all) {
    if (c.parentComment) {
      const parent = map[c.parentComment.toString()];
      if (parent) {
        parent.replies.push(c);
      }
    } else {
      roots.push(c);
    }
  }

  // Sort replies oldest-first so conversation reads naturally
  const sortReplies = (node) => {
    node.replies.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    node.replies.forEach(sortReplies);
  };
  roots.forEach(sortReplies);

  return roots;
};

export const createComment = async ({ videoId, authorId, content }) => {
  const video = await Video.findById(videoId);
  if (!video) throw { status: 404, message: '영상을 찾을 수 없습니다.' };

  const comment = await Comment.create({
    video: videoId,
    author: authorId,
    content,
    parentComment: null,
    depth: 0,
  });

  await Video.findByIdAndUpdate(videoId, { $inc: { commentCount: 1 } });

  const populated = await Comment.findById(comment._id)
    .populate('author', 'nickname profileImage')
    .lean();
  populated.replies = [];
  return populated;
};

export const createReply = async ({ videoId, parentId, authorId, content }) => {
  const parent = await Comment.findById(parentId);
  if (!parent) throw { status: 404, message: '부모 댓글을 찾을 수 없습니다.' };
  if (parent.video.toString() !== videoId) {
    throw { status: 400, message: '해당 영상의 댓글이 아닙니다.' };
  }
  if (parent.depth >= 5) {
    throw { status: 400, message: '최대 대댓글 깊이(5단계)를 초과했습니다.' };
  }

  const reply = await Comment.create({
    video: videoId,
    author: authorId,
    content,
    parentComment: parentId,
    depth: parent.depth + 1,
  });

  await Video.findByIdAndUpdate(videoId, { $inc: { commentCount: 1 } });

  const populated = await Comment.findById(reply._id)
    .populate('author', 'nickname profileImage')
    .lean();
  populated.replies = [];
  return populated;
};

export const deleteComment = async (commentId, userId) => {
  const comment = await Comment.findById(commentId);
  if (!comment) throw { status: 404, message: '댓글을 찾을 수 없습니다.' };
  if (comment.author.toString() !== userId.toString()) {
    throw { status: 403, message: '본인의 댓글만 삭제할 수 있습니다.' };
  }

  // Count this comment + all descendants for commentCount update
  const descendants = await Comment.countDocuments({ video: comment.video, _id: { $ne: comment._id } })
    .where('parentComment').exists(true);

  // Simple approach: delete just this comment, leave children orphaned or delete cascade
  // We'll delete the comment and all its descendants
  const toDelete = [commentId];
  const findDescendants = async (parentIds) => {
    const children = await Comment.find({ parentComment: { $in: parentIds } }).select('_id');
    if (children.length === 0) return;
    const childIds = children.map((c) => c._id);
    toDelete.push(...childIds);
    await findDescendants(childIds);
  };
  await findDescendants([commentId]);

  await Comment.deleteMany({ _id: { $in: toDelete } });
  await Video.findByIdAndUpdate(comment.video, { $inc: { commentCount: -toDelete.length } });

  return { deleted: toDelete.length };
};

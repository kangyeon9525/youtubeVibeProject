import Like from '../models/Like.js';
import Video from '../models/Video.js';
import Comment from '../models/Comment.js';

const getTargetModel = (targetType) => {
  if (targetType === 'video') return Video;
  if (targetType === 'comment') return Comment;
  return null;
};

export const toggleLike = async ({ userId, targetType, targetId, type }) => {
  const existing = await Like.findOne({
    user: userId,
    targetType,
    targetId,
  });

  const Model = getTargetModel(targetType);

  if (existing) {
    if (existing.type === type) {
      // Same type again → remove
      await existing.deleteOne();
      if (Model) {
        await Model.findByIdAndUpdate(targetId, {
          $inc: { [type === 'like' ? 'likes' : 'dislikes']: -1 },
        });
      }
      return { status: null };
    } else {
      // Switch type
      const oldType = existing.type;
      existing.type = type;
      await existing.save();
      if (Model) {
        await Model.findByIdAndUpdate(targetId, {
          $inc: {
            [oldType === 'like' ? 'likes' : 'dislikes']: -1,
            [type === 'like' ? 'likes' : 'dislikes']: 1,
          },
        });
      }
      return { status: type };
    }
  } else {
    // New like/dislike
    await Like.create({ user: userId, targetType, targetId, type });
    if (Model) {
      await Model.findByIdAndUpdate(targetId, {
        $inc: { [type === 'like' ? 'likes' : 'dislikes']: 1 },
      });
    }
    return { status: type };
  }
};

export const getLikeStatus = async ({ userId, targetType, targetId }) => {
  const existing = await Like.findOne({ user: userId, targetType, targetId });
  return { status: existing ? existing.type : null };
};

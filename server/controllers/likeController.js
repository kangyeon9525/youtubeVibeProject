import * as likeService from '../services/likeService.js';

export const toggleLike = async (req, res) => {
  try {
    const { targetType, targetId, type } = req.body;

    if (!targetType || !targetId || !type) {
      return res.status(400).json({ message: 'targetType, targetId, type은 필수입니다.' });
    }
    if (!['video', 'comment'].includes(targetType)) {
      return res.status(400).json({ message: 'targetType은 video 또는 comment여야 합니다.' });
    }
    if (!['like', 'dislike'].includes(type)) {
      return res.status(400).json({ message: 'type은 like 또는 dislike이어야 합니다.' });
    }

    const result = await likeService.toggleLike({
      userId: req.user._id,
      targetType,
      targetId,
      type,
    });
    res.json(result);
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || '좋아요 처리에 실패했습니다.',
    });
  }
};

export const getLikeStatus = async (req, res) => {
  try {
    const { targetType, targetId } = req.query;

    if (!targetType || !targetId) {
      return res.status(400).json({ message: 'targetType, targetId는 필수입니다.' });
    }

    const result = await likeService.getLikeStatus({
      userId: req.user._id,
      targetType,
      targetId,
    });
    res.json(result);
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || '좋아요 상태 조회에 실패했습니다.',
    });
  }
};

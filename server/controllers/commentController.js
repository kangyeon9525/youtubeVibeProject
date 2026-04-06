import * as commentService from '../services/commentService.js';

export const getComments = async (req, res) => {
  try {
    const comments = await commentService.getComments(req.params.videoId);
    res.json(comments);
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || '댓글 조회에 실패했습니다.',
    });
  }
};

export const createComment = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: '댓글 내용을 입력해주세요.' });
    }

    const comment = await commentService.createComment({
      videoId: req.params.videoId,
      authorId: req.user._id,
      content: content.trim(),
    });
    res.status(201).json(comment);
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || '댓글 작성에 실패했습니다.',
    });
  }
};

export const createReply = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: '답글 내용을 입력해주세요.' });
    }

    const reply = await commentService.createReply({
      videoId: req.params.videoId,
      parentId: req.params.commentId,
      authorId: req.user._id,
      content: content.trim(),
    });
    res.status(201).json(reply);
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || '답글 작성에 실패했습니다.',
    });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const result = await commentService.deleteComment(req.params.id, req.user._id);
    res.json(result);
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || '댓글 삭제에 실패했습니다.',
    });
  }
};

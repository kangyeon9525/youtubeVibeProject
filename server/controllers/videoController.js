// 2026-04-06 Updated - Cloudinary storage for Vercel deployment
import * as videoService from '../services/videoService.js';

export const prepareVideo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: '영상 파일을 선택해주세요.' });
    }
    const result = await videoService.prepareVideo(req.file);
    res.json(result);
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || '파일 업로드에 실패했습니다.',
    });
  }
};

export const createVideo = async (req, res) => {
  try {
    if (!req.body.videoUrl) {
      return res.status(400).json({ message: '업로드된 파일 정보가 없습니다.' });
    }
    if (!req.body.title) {
      return res.status(400).json({ message: '제목을 입력해주세요.' });
    }

    const video = await videoService.createVideo({
      body: req.body,
      userId: req.user._id,
    });

    res.status(201).json(video);
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || '영상 게시에 실패했습니다.',
    });
  }
};

export const getVideos = async (req, res) => {
  try {
    const { page = 1, limit = 12, category } = req.query;
    const result = await videoService.getVideos({
      page: parseInt(page),
      limit: parseInt(limit),
      category,
      requestUserId: req.user?._id,
    });
    res.json(result);
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || '영상 목록 조회에 실패했습니다.',
    });
  }
};

export const getSubscriptionFeed = async (req, res) => {
  try {
    const { page = 1, limit = 12 } = req.query;
    const result = await videoService.getSubscriptionFeed({
      userId: req.user._id,
      page: parseInt(page),
      limit: parseInt(limit),
    });
    res.json(result);
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || '구독 피드 조회에 실패했습니다.',
    });
  }
};

export const getChannelVideos = async (req, res) => {
  try {
    const { page = 1, limit = 12 } = req.query;
    const result = await videoService.getChannelVideos({
      channelId: req.params.channelId,
      page: parseInt(page),
      limit: parseInt(limit),
    });
    res.json(result);
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || '채널 영상 조회에 실패했습니다.',
    });
  }
};

export const getVideoById = async (req, res) => {
  try {
    const video = await videoService.getVideoById(req.params.id, req.user?._id);
    res.json(video);
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || '영상 조회에 실패했습니다.',
    });
  }
};

export const incrementViews = async (req, res) => {
  try {
    const result = await videoService.incrementViews(req.params.id);
    res.json(result);
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || '조회수 업데이트에 실패했습니다.',
    });
  }
};

export const getMyVideos = async (req, res) => {
  try {
    const videos = await videoService.getMyVideos(req.user._id);
    res.json(videos);
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || '내 영상 조회에 실패했습니다.',
    });
  }
};

export const updateVideo = async (req, res) => {
  try {
    const video = await videoService.updateVideo(req.params.id, req.user._id, req.body);
    res.json(video);
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || '영상 수정에 실패했습니다.',
    });
  }
};

export const deleteVideo = async (req, res) => {
  try {
    const result = await videoService.deleteVideo(req.params.id, req.user._id);
    res.json(result);
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || '영상 삭제에 실패했습니다.',
    });
  }
};

export const streamVideo = async (req, res) => {
  try {
    const video = await videoService.getVideoById(req.params.id);
    // Cloudinary URL로 리다이렉트 (CDN에서 직접 스트리밍)
    res.redirect(video.videoUrl);
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || '영상 스트리밍에 실패했습니다.',
    });
  }
};

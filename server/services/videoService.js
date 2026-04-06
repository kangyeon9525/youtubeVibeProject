// 2026-04-06 Updated - Cloudinary storage for Vercel deployment
import Video from '../models/Video.js';
import cloudinary from '../config/cloudinary.js';

/**
 * Step 1: Upload file to Cloudinary + generate thumbnail URLs
 * multer-storage-cloudinary already uploaded the file, so req.file has Cloudinary info
 */
export const prepareVideo = async (file) => {
  // file.path = Cloudinary URL, file.filename = Cloudinary public_id
  const videoUrl = file.path;
  const publicId = file.filename;

  // Generate 3 thumbnails at 25%, 50%, 75% using Cloudinary video transformations
  const thumbnails = [0.25, 0.5, 0.75].map((percent) => {
    const offset = `so_${percent * 100}p`;
    return cloudinary.url(publicId, {
      resource_type: 'video',
      format: 'jpg',
      transformation: [
        { width: 640, height: 360, crop: 'fill' },
        { start_offset: `${percent * 100}p` },
      ],
    });
  });

  // Get video duration from Cloudinary metadata
  let duration = 0;
  try {
    const info = await cloudinary.api.resource(publicId, { resource_type: 'video' });
    duration = info.duration || 0;
  } catch (err) {
    console.error('비디오 정보 조회 실패:', err.message);
  }

  return {
    filename: publicId,
    videoUrl,
    thumbnails,
    duration,
    fileSize: file.size || 0,
  };
};

/**
 * Step 2: Create DB record with Cloudinary URL
 */
export const createVideo = async ({ body, userId }) => {
  if (!body.videoUrl) {
    throw { status: 400, message: '업로드된 파일 정보가 없습니다. 다시 업로드해주세요.' };
  }

  const tags = body.tags
    ? (typeof body.tags === 'string' ? body.tags.split(',').map((t) => t.trim()).filter(Boolean) : body.tags)
    : [];

  const video = await Video.create({
    uploader: userId,
    title: body.title,
    description: body.description || '',
    category: body.category || '기타',
    visibility: body.visibility || 'public',
    status: 'published',
    tags,
    videoUrl: body.videoUrl,
    thumbnailUrl: body.thumbnailUrl || '',
    thumbnails: body.thumbnails || [],
    duration: body.duration || 0,
    fileSize: body.fileSize || 0,
  });

  return video.populate('uploader');
};

export const getVideos = async ({ page = 1, limit = 12, category, requestUserId }) => {
  const query = {
    status: 'published',
    $or: [
      { visibility: 'public' },
      ...(requestUserId ? [{ uploader: requestUserId }] : []),
    ],
  };
  if (category && category !== '전체') {
    query.category = category;
  }

  const skip = (page - 1) * limit;

  const [videos, total] = await Promise.all([
    Video.find(query)
      .populate('uploader', 'nickname profileImage')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Video.countDocuments(query),
  ]);

  return {
    videos,
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    totalVideos: total,
    hasMore: skip + videos.length < total,
  };
};

export const getChannelVideos = async ({ channelId, page = 1, limit = 12 }) => {
  const query = {
    uploader: channelId,
    status: 'published',
    visibility: 'public',
  };

  const skip = (page - 1) * limit;

  const [videos, total] = await Promise.all([
    Video.find(query)
      .populate('uploader', 'nickname profileImage')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Video.countDocuments(query),
  ]);

  return {
    videos,
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    totalVideos: total,
    hasMore: skip + videos.length < total,
  };
};

export const getSubscriptionFeed = async ({ userId, page = 1, limit = 12 }) => {
  const Subscription = (await import('../models/Subscription.js')).default;

  const subs = await Subscription.find({ subscriber: userId }).select('channel');
  const channelIds = subs.map((s) => s.channel);

  if (channelIds.length === 0) {
    return { videos: [], currentPage: page, totalPages: 0, totalVideos: 0, hasMore: false };
  }

  const query = {
    uploader: { $in: channelIds },
    status: 'published',
    visibility: 'public',
  };

  const skip = (page - 1) * limit;

  const [videos, total] = await Promise.all([
    Video.find(query)
      .populate('uploader', 'nickname profileImage')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Video.countDocuments(query),
  ]);

  return {
    videos,
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    totalVideos: total,
    hasMore: skip + videos.length < total,
  };
};

export const getVideoById = async (videoId, requestUserId = null) => {
  const video = await Video.findById(videoId)
    .populate('uploader', 'nickname profileImage subscribers');

  if (!video) {
    throw { status: 404, message: '영상을 찾을 수 없습니다.' };
  }

  const isOwner = requestUserId && video.uploader._id.toString() === requestUserId.toString();
  if ((video.visibility === 'private' || video.status === 'draft') && !isOwner) {
    throw { status: 404, message: '영상을 찾을 수 없습니다.' };
  }

  return video;
};

export const incrementViews = async (videoId) => {
  const video = await Video.findByIdAndUpdate(
    videoId,
    { $inc: { views: 1 } },
    { returnDocument: 'after' }
  );
  if (!video) {
    throw { status: 404, message: '영상을 찾을 수 없습니다.' };
  }
  return { views: video.views };
};

export const getMyVideos = async (userId) => {
  const videos = await Video.find({ uploader: userId })
    .sort({ createdAt: -1 })
    .lean();
  return videos;
};

export const updateVideo = async (videoId, userId, updates) => {
  const video = await Video.findById(videoId);
  if (!video) throw { status: 404, message: '영상을 찾을 수 없습니다.' };
  if (video.uploader.toString() !== userId.toString()) {
    throw { status: 403, message: '본인의 영상만 수정할 수 있습니다.' };
  }

  if (updates.title !== undefined) video.title = updates.title;
  if (updates.description !== undefined) video.description = updates.description;
  if (updates.category !== undefined) video.category = updates.category;
  if (updates.visibility !== undefined) video.visibility = updates.visibility;
  if (updates.tags !== undefined) {
    video.tags = typeof updates.tags === 'string'
      ? updates.tags.split(',').map((t) => t.trim()).filter(Boolean)
      : updates.tags;
  }
  if (updates.thumbnailUrl !== undefined) video.thumbnailUrl = updates.thumbnailUrl;
  if (updates.status !== undefined) video.status = updates.status;

  await video.save();
  return video;
};

export const deleteVideo = async (videoId, userId) => {
  const video = await Video.findById(videoId);
  if (!video) throw { status: 404, message: '영상을 찾을 수 없습니다.' };
  if (video.uploader.toString() !== userId.toString()) {
    throw { status: 403, message: '본인의 영상만 삭제할 수 있습니다.' };
  }

  // Delete from Cloudinary
  try {
    // Extract public_id from videoUrl
    const urlParts = video.videoUrl.split('/');
    const uploadIndex = urlParts.indexOf('upload');
    if (uploadIndex !== -1) {
      const publicIdWithExt = urlParts.slice(uploadIndex + 2).join('/');
      const publicId = publicIdWithExt.replace(/\.[^.]+$/, '');
      await cloudinary.uploader.destroy(publicId, { resource_type: 'video' });
    }
  } catch (err) {
    console.error('Cloudinary 영상 삭제 실패:', err.message);
  }

  await video.deleteOne();

  // Clean up related data
  const Comment = (await import('../models/Comment.js')).default;
  const Like = (await import('../models/Like.js')).default;
  await Comment.deleteMany({ video: videoId });
  await Like.deleteMany({ targetType: 'video', targetId: videoId });

  return { deleted: true };
};

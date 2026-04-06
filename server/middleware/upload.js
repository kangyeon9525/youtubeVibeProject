// 2026-04-06 Updated - Cloudinary storage for Vercel deployment
import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import cloudinary from '../config/cloudinary.js';

// Video storage - Cloudinary
const videoStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'youtubeVide/videos',
    resource_type: 'video',
    allowed_formats: ['mp4', 'webm', 'avi'],
  },
});

// Thumbnail/Image storage - Cloudinary
const imageStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'youtubeVide/thumbnails',
    resource_type: 'image',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 640, height: 360, crop: 'limit' }],
  },
});

const videoFileFilter = (req, file, cb) => {
  const allowedTypes = ['video/mp4', 'video/webm', 'video/avi', 'video/x-msvideo'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('mp4, webm, avi 형식의 영상 파일만 업로드 가능합니다.'), false);
  }
};

const imageFileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('jpeg, png, webp 형식의 이미지만 업로드 가능합니다.'), false);
  }
};

export const uploadVideo = multer({
  storage: videoStorage,
  fileFilter: videoFileFilter,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB
});

export const uploadThumbnail = multer({
  storage: imageStorage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

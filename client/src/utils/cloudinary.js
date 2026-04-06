// 2026-04-06 Created - Client-side direct Cloudinary upload
import axios from 'axios';

const CLOUD_NAME = 'dmk5wx2hr';
const UPLOAD_PRESET = 'youtube_vibe';
const UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}`;

export const uploadToCloudinary = async (file, resourceType = 'video', onProgress) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('folder', resourceType === 'video' ? 'youtubeVide/videos' : 'youtubeVide/thumbnails');

  const res = await axios.post(`${UPLOAD_URL}/${resourceType}/upload`, formData, {
    onUploadProgress: (e) => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded * 100) / e.total));
      }
    },
  });

  return res.data;
};

export const getVideoThumbnails = (publicId) => {
  const base = `https://res.cloudinary.com/${CLOUD_NAME}/video/upload`;
  return [0.25, 0.5, 0.75].map((percent) =>
    `${base}/so_${percent * 100}p,w_640,h_360,c_fill/${publicId}.jpg`
  );
};

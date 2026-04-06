import ffmpeg from 'fluent-ffmpeg';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const thumbnailsDir = path.join(__dirname, '..', 'uploads', 'thumbnails');

/**
 * Get video duration in seconds
 */
const getVideoDuration = (videoPath) => {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(videoPath, (err, metadata) => {
      if (err) return reject(err);
      resolve(metadata.format.duration);
    });
  });
};

/**
 * Extract a single thumbnail at a specific time
 */
const extractFrame = (videoPath, timeInSeconds, outputFilename) => {
  return new Promise((resolve, reject) => {
    ffmpeg(videoPath)
      .screenshots({
        timestamps: [timeInSeconds],
        filename: outputFilename,
        folder: thumbnailsDir,
        size: '640x360',
      })
      .on('end', () => resolve(`/uploads/thumbnails/${outputFilename}`))
      .on('error', (err) => reject(err));
  });
};

/**
 * Generate 3 thumbnails at 25%, 50%, 75% of video duration
 */
export const generateThumbnails = async (videoPath) => {
  const duration = await getVideoDuration(videoPath);
  const timestamps = [0.25, 0.5, 0.75];
  const baseName = `thumb-${Date.now()}`;

  const thumbnails = await Promise.all(
    timestamps.map((percent, index) => {
      const time = duration * percent;
      const filename = `${baseName}-${index + 1}.png`;
      return extractFrame(videoPath, time, filename);
    })
  );

  return { thumbnails, duration };
};

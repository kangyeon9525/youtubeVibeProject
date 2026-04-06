import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const formatViews = (views) => {
  if (views >= 100000000) return `${Math.floor(views / 100000000)}억회`;
  if (views >= 10000) return `${Math.floor(views / 10000)}만회`;
  if (views >= 1000) return `${(views / 1000).toFixed(1)}천회`;
  return `${views}회`;
};

const formatTimeAgo = (dateString) => {
  const now = new Date();
  const date = new Date(dateString);
  const seconds = Math.floor((now - date) / 1000);

  if (seconds < 60) return '방금 전';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}분 전`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}시간 전`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}일 전`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}주 전`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}개월 전`;
  const years = Math.floor(days / 365);
  return `${years}년 전`;
};

const formatDuration = (seconds) => {
  if (!seconds) return '';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
};

const VideoCard = ({ video, index = 0 }) => {
  const thumbnailSrc = video.thumbnailUrl
    ? video.thumbnailUrl
    : '/uploads/thumbnails/default.png';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link to={`/watch/${video._id}`} className="group block no-underline">
        <motion.div
          whileHover={{ scale: 1.03 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className="rounded-xl overflow-hidden"
        >
          {/* Thumbnail */}
          <div className="relative aspect-video bg-yt-card rounded-xl overflow-hidden">
            <img
              src={thumbnailSrc}
              alt={video.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
            {video.duration > 0 && (
              <span className="absolute bottom-1 right-1 bg-black/80 text-white text-xs px-1 py-0.5 rounded">
                {formatDuration(video.duration)}
              </span>
            )}
          </div>

          {/* Info */}
          <div className="flex gap-3 mt-3">
            <div className="w-9 h-9 rounded-full bg-yt-hover flex-shrink-0 flex items-center justify-center overflow-hidden">
              {video.uploader?.profileImage ? (
                <img
                  src={video.uploader.profileImage}
                  alt={video.uploader.nickname}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-sm text-yt-text">
                  {video.uploader?.nickname?.[0]?.toUpperCase() || '?'}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-medium text-yt-text line-clamp-2 leading-5 mb-1">
                {video.title}
              </h3>
              <Link
                to={`/channel/${video.uploader?._id}`}
                onClick={(e) => e.stopPropagation()}
                className="text-xs text-yt-text-secondary hover:text-yt-text no-underline block"
              >
                {video.uploader?.nickname || '알 수 없음'}
              </Link>
              <p className="text-xs text-yt-text-secondary">
                {formatViews(video.views)} · {formatTimeAgo(video.createdAt)}
              </p>
            </div>
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
};

export default VideoCard;

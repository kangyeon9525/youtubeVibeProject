import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api/axios';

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
  return `${Math.floor(days / 365)}년 전`;
};

const formatDuration = (seconds) => {
  if (!seconds) return '';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
};

const RelatedVideoItem = ({ video, index }) => {
  const thumbnailSrc = video.thumbnailUrl || '/uploads/thumbnails/default.png';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
    >
      <Link
        to={`/watch/${video._id}`}
        className="flex gap-2 group no-underline rounded-lg hover:bg-yt-hover/50 p-1 -mx-1 transition-colors"
      >
        {/* Thumbnail */}
        <div className="relative w-40 min-w-[160px] aspect-video rounded-lg overflow-hidden bg-yt-card flex-shrink-0">
          <img
            src={thumbnailSrc}
            alt={video.title}
            className="w-full h-full object-cover"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
          {video.duration > 0 && (
            <span className="absolute bottom-1 right-1 bg-black/80 text-white text-[10px] px-1 py-0.5 rounded">
              {formatDuration(video.duration)}
            </span>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0 py-0.5">
          <h4 className="text-sm font-medium text-yt-text line-clamp-2 leading-5 mb-1">
            {video.title}
          </h4>
          <p className="text-xs text-yt-text-secondary leading-4">
            {video.uploader?.nickname || '알 수 없음'}
          </p>
          <p className="text-xs text-yt-text-secondary leading-4">
            {formatViews(video.views)} · {formatTimeAgo(video.createdAt)}
          </p>
        </div>
      </Link>
    </motion.div>
  );
};

const RelatedVideos = ({ currentVideoId, category }) => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRelated = async () => {
      setLoading(true);
      try {
        // Fetch same category first, then fill with others
        const params = { limit: 20 };
        if (category && category !== '기타') params.category = category;

        const res = await api.get('/videos', { params });
        const filtered = res.data.videos.filter((v) => v._id !== currentVideoId);

        // If too few from same category, fetch more without filter
        if (filtered.length < 8 && category) {
          const moreRes = await api.get('/videos', { params: { limit: 20 } });
          const moreFiltered = moreRes.data.videos.filter(
            (v) => v._id !== currentVideoId && !filtered.find((f) => f._id === v._id)
          );
          filtered.push(...moreFiltered);
        }

        setVideos(filtered.slice(0, 20));
      } catch (err) {
        console.error('관련 영상 로딩 실패:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRelated();
  }, [currentVideoId, category]);

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex gap-2 animate-pulse">
            <div className="w-40 min-w-[160px] aspect-video bg-yt-card rounded-lg" />
            <div className="flex-1 py-0.5">
              <div className="h-4 bg-yt-card rounded w-full mb-2" />
              <div className="h-3 bg-yt-card rounded w-2/3 mb-1" />
              <div className="h-3 bg-yt-card rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (videos.length === 0) return null;

  return (
    <div className="space-y-2">
      {videos.map((video, index) => (
        <RelatedVideoItem key={video._id} video={video} index={index} />
      ))}
    </div>
  );
};

export default RelatedVideos;

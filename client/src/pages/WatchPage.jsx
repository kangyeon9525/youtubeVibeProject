import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';
import VideoPlayer from '../components/VideoPlayer';
import SubscribeButton from '../components/SubscribeButton';
import CommentSection from '../components/CommentSection';
import RelatedVideos from '../components/RelatedVideos';

const formatViews = (views) => {
  if (views >= 100000000) return `${Math.floor(views / 100000000)}억회`;
  if (views >= 10000) return `${Math.floor(views / 10000)}만회`;
  if (views >= 1000) return `${(views / 1000).toFixed(1)}천회`;
  return `${views}회`;
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return `${date.getFullYear()}. ${date.getMonth() + 1}. ${date.getDate()}.`;
};

const WatchPage = () => {
  const { videoId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [likeStatus, setLikeStatus] = useState(null);
  const [likes, setLikes] = useState(0);
  const [dislikes, setDislikes] = useState(0);
  const [subscriberCount, setSubscriberCount] = useState(0);

  useEffect(() => {
    const fetchVideo = async () => {
      try {
        setLoading(true);
        setShowFullDesc(false);
        setLikeStatus(null);
        const res = await api.get(`/videos/${videoId}`);
        setVideo(res.data);
        setLikes(res.data.likes);
        setDislikes(res.data.dislikes);
        setSubscriberCount(res.data.uploader?.subscribers || 0);
      } catch (err) {
        setError('영상을 찾을 수 없습니다.');
      } finally {
        setLoading(false);
      }
    };
    fetchVideo();
    window.scrollTo(0, 0);
  }, [videoId]);

  useEffect(() => {
    if (!user || !videoId) return;
    api
      .get('/likes/status', { params: { targetType: 'video', targetId: videoId } })
      .then((res) => setLikeStatus(res.data.status))
      .catch(() => {});
  }, [user, videoId]);

  const handleLike = async (type) => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const res = await api.post('/likes', {
        targetType: 'video',
        targetId: videoId,
        type,
      });

      const oldStatus = likeStatus;
      const newStatus = res.data.status;
      setLikeStatus(newStatus);

      if (oldStatus === 'like') setLikes((v) => v - 1);
      if (oldStatus === 'dislike') setDislikes((v) => v - 1);
      if (newStatus === 'like') setLikes((v) => v + 1);
      if (newStatus === 'dislike') setDislikes((v) => v + 1);
    } catch (err) {
      console.error('좋아요 처리 실패:', err);
    }
  };

  const handleSubscriptionChange = (subscribed) => {
    setSubscriberCount((prev) => prev + (subscribed ? 1 : -1));
  };

  if (loading) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 py-4 flex flex-col lg:flex-row gap-6">
        <div className="flex-1 min-w-0">
          <div className="aspect-video bg-yt-card rounded-xl animate-pulse" />
          <div className="mt-4 space-y-3">
            <div className="h-6 bg-yt-card rounded w-3/4 animate-pulse" />
            <div className="h-4 bg-yt-card rounded w-1/2 animate-pulse" />
          </div>
        </div>
        <div className="w-full lg:w-[400px] flex-shrink-0 space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex gap-2 animate-pulse">
              <div className="w-40 min-w-[160px] aspect-video bg-yt-card rounded-lg" />
              <div className="flex-1">
                <div className="h-4 bg-yt-card rounded w-full mb-2" />
                <div className="h-3 bg-yt-card rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 py-20 text-center text-yt-text-secondary text-lg">
        {error || '영상을 찾을 수 없습니다.'}
      </div>
    );
  }

  const formatSubscribers = (count) => {
    if (count >= 10000) return `${(count / 10000).toFixed(1)}만명`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}천명`;
    return `${count}명`;
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-4 flex flex-col lg:flex-row gap-6">
      {/* Left: Main content */}
      <div className="flex-1 min-w-0">
        {/* Video Player */}
        <VideoPlayer videoId={videoId} videoUrl={video.videoUrl} onViewCounted={(views) => setVideo((v) => ({ ...v, views }))} />

        {/* Title */}
        <h1 className="text-xl font-bold text-yt-text mt-3 mb-1">{video.title}</h1>

        {/* Views & Date + Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-2">
          <p className="text-sm text-yt-text-secondary">
            조회수 {formatViews(video.views)} · {formatDate(video.createdAt)}
          </p>

          {/* Like / Dislike buttons */}
          <div className="flex items-center gap-1 bg-yt-card rounded-full">
            <motion.button
              onClick={() => handleLike('like')}
              whileTap={{ scale: 1.3 }}
              transition={{ type: 'spring', stiffness: 500, damping: 15 }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-l-full cursor-pointer border-none text-sm ${
                likeStatus === 'like'
                  ? 'text-[#3ea6ff] bg-[#3ea6ff1a]'
                  : 'text-yt-text hover:bg-yt-hover bg-transparent'
              }`}
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
              </svg>
              <AnimatePresence mode="wait">
                <motion.span
                  key={likes}
                  initial={{ y: -10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 10, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  {likes > 0 ? likes : ''}
                </motion.span>
              </AnimatePresence>
            </motion.button>

            <div className="w-px h-6 bg-yt-border" />

            <motion.button
              onClick={() => handleLike('dislike')}
              whileTap={{ scale: 1.3 }}
              transition={{ type: 'spring', stiffness: 500, damping: 15 }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-r-full cursor-pointer border-none text-sm ${
                likeStatus === 'dislike'
                  ? 'text-[#3ea6ff] bg-[#3ea6ff1a]'
                  : 'text-yt-text hover:bg-yt-hover bg-transparent'
              }`}
            >
              <svg className="w-5 h-5 fill-current rotate-180" viewBox="0 0 24 24">
                <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
              </svg>
            </motion.button>
          </div>
        </div>

        {/* Uploader info + Subscribe */}
        <div className="flex items-center justify-between mt-4 pb-4 border-b border-yt-border">
          <Link to={`/channel/${video.uploader?._id}`} className="flex items-center gap-3 no-underline">
            <div className="w-10 h-10 rounded-full bg-yt-hover flex items-center justify-center overflow-hidden flex-shrink-0">
              {video.uploader?.profileImage ? (
                <img
                  src={video.uploader.profileImage}
                  alt={video.uploader.nickname}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-lg text-yt-text">
                  {video.uploader?.nickname?.[0]?.toUpperCase() || '?'}
                </span>
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-yt-text hover:text-yt-text-secondary transition-colors">
                {video.uploader?.nickname || '알 수 없음'}
              </p>
              <p className="text-xs text-yt-text-secondary">
                구독자 {formatSubscribers(subscriberCount)}
              </p>
            </div>
          </Link>

          <SubscribeButton
            channelId={video.uploader?._id}
            onSubscriptionChange={handleSubscriptionChange}
          />
        </div>

        {/* Description */}
        <div className="mt-4 bg-yt-card rounded-xl p-3">
          <div
            className={`text-sm text-yt-text whitespace-pre-wrap ${
              !showFullDesc && 'line-clamp-3'
            }`}
          >
            {video.description || '설명이 없습니다.'}
          </div>
          {video.description && video.description.length > 100 && (
            <button
              onClick={() => setShowFullDesc(!showFullDesc)}
              className="text-sm text-yt-text-secondary hover:text-yt-text mt-2 cursor-pointer bg-transparent border-none font-medium"
            >
              {showFullDesc ? '간략히' : '더보기'}
            </button>
          )}
          {video.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {video.tags.map((tag, i) => (
                <span key={i} className="text-xs text-[#3ea6ff]">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Comments */}
        <CommentSection videoId={videoId} commentCount={video.commentCount} />
      </div>

      {/* Right: Related Videos */}
      <aside className="w-full lg:w-[400px] flex-shrink-0">
        <RelatedVideos currentVideoId={videoId} category={video.category} />
      </aside>
    </div>
  );
};

export default WatchPage;

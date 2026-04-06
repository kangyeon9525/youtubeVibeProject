import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api/axios';
import { useAuth } from '../contexts/AuthContext';
import VideoCard from '../components/VideoCard';
import SubscribeButton from '../components/SubscribeButton';

const formatSubscribers = (count) => {
  if (count >= 100000000) return `${Math.floor(count / 100000000)}억명`;
  if (count >= 10000) return `${(count / 10000).toFixed(1)}만명`;
  if (count >= 1000) return `${(count / 1000).toFixed(1)}천명`;
  return `${count}명`;
};

const ChannelPage = () => {
  const { channelId } = useParams();
  const { user } = useAuth();

  const [channel, setChannel] = useState(null);
  const [videos, setVideos] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [subscriberCount, setSubscriberCount] = useState(0);

  useEffect(() => {
    const fetchChannel = async () => {
      try {
        const res = await api.get(`/auth/user/${channelId}`);
        setChannel(res.data);
        setSubscriberCount(res.data.subscribers || 0);
      } catch {
        setChannel(null);
      }
    };
    fetchChannel();
  }, [channelId]);

  const fetchVideos = useCallback(async (pageNum, append = false) => {
    try {
      if (append) setLoadingMore(true);
      else setLoading(true);

      const res = await api.get(`/videos/channel/${channelId}`, {
        params: { page: pageNum, limit: 12 },
      });

      if (append) {
        setVideos((prev) => [...prev, ...res.data.videos]);
      } else {
        setVideos(res.data.videos);
      }
      setHasMore(res.data.hasMore);
    } catch (err) {
      console.error('채널 영상 로딩 실패:', err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [channelId]);

  useEffect(() => {
    setPage(1);
    fetchVideos(1);
  }, [fetchVideos]);

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchVideos(nextPage, true);
  };

  if (!channel && !loading) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 py-20 text-center text-yt-text-secondary text-lg">
        채널을 찾을 수 없습니다.
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto px-4">
      {/* Channel banner area */}
      {channel && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="py-6 border-b border-yt-border mb-6"
        >
          <div className="flex items-center gap-5">
            {/* Avatar */}
            <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-full bg-yt-hover flex items-center justify-center overflow-hidden flex-shrink-0">
              {channel.profileImage ? (
                <img
                  src={channel.profileImage}
                  alt={channel.nickname}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-3xl sm:text-4xl text-yt-text">
                  {channel.nickname?.[0]?.toUpperCase() || '?'}
                </span>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-yt-text">{channel.nickname}</h1>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-sm text-yt-text-secondary">
                <span>구독자 {formatSubscribers(subscriberCount)}</span>
                <span>·</span>
                <span>동영상 {videos.length}개</span>
              </div>
              {channel.description && (
                <p className="text-sm text-yt-text-secondary mt-2 line-clamp-2">{channel.description}</p>
              )}

              <div className="mt-3">
                <SubscribeButton
                  channelId={channelId}
                  onSubscriptionChange={(subscribed) =>
                    setSubscriberCount((prev) => prev + (subscribed ? 1 : -1))
                  }
                />
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Videos */}
      <h2 className="text-base font-medium text-yt-text mb-4">동영상</h2>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-video bg-yt-card rounded-xl" />
              <div className="flex gap-3 mt-3">
                <div className="w-9 h-9 rounded-full bg-yt-card" />
                <div className="flex-1">
                  <div className="h-4 bg-yt-card rounded w-3/4 mb-2" />
                  <div className="h-3 bg-yt-card rounded w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : videos.length === 0 ? (
        <div className="text-center py-16">
          <svg viewBox="0 0 24 24" className="w-16 h-16 fill-yt-text-secondary mx-auto mb-4">
            <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
          </svg>
          <p className="text-yt-text-secondary text-lg">이 채널에 업로드된 영상이 없습니다.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {videos.map((video, index) => (
              <VideoCard key={video._id} video={video} index={index} />
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center mt-8 mb-4">
              <button
                onClick={loadMore}
                disabled={loadingMore}
                className="px-6 py-2.5 bg-yt-card hover:bg-yt-hover text-yt-text rounded-full text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
              >
                {loadingMore ? '불러오는 중...' : '더보기'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ChannelPage;

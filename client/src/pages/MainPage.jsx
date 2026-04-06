import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';
import VideoCard from '../components/VideoCard';

const CATEGORIES = ['전체', '음악', '게임', '교육', '엔터테인먼트', '스포츠', '기타'];

const MainPage = () => {
  const { user } = useAuth();

  const [feed, setFeed] = useState('home');
  const [videos, setVideos] = useState([]);
  const [category, setCategory] = useState('전체');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [subscriptions, setSubscriptions] = useState([]);

  // Fetch subscription list once
  useEffect(() => {
    if (!user) return;
    api
      .get('/subscriptions/me')
      .then((res) => setSubscriptions(res.data))
      .catch(() => {});
  }, [user]);

  const fetchVideos = useCallback(async (pageNum, cat, currentFeed, append = false) => {
    try {
      if (append) setLoadingMore(true);
      else setLoading(true);

      let res;
      if (currentFeed === 'subscriptions') {
        res = await api.get('/videos/feed/subscriptions', {
          params: { page: pageNum, limit: 12 },
        });
      } else {
        const params = { page: pageNum, limit: 12 };
        if (cat !== '전체') params.category = cat;
        res = await api.get('/videos', { params });
      }

      if (append) {
        setVideos((prev) => [...prev, ...res.data.videos]);
      } else {
        setVideos(res.data.videos);
      }
      setHasMore(res.data.hasMore);
    } catch (err) {
      console.error('영상 목록 로딩 실패:', err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    setPage(1);
    fetchVideos(1, category, feed);
  }, [category, feed, fetchVideos]);

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchVideos(nextPage, category, feed, true);
  };

  const handleFeedChange = (newFeed) => {
    setFeed(newFeed);
    setCategory('전체');
    setPage(1);
  };

  const emptyMessage = () => {
    if (feed === 'subscriptions') return '구독한 채널의 영상이 없습니다.';
    return category === '전체'
      ? '아직 업로드된 영상이 없습니다.'
      : `'${category}' 카테고리에 영상이 없습니다.`;
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-4">
      {/* Feed tabs */}
      {user && (
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => handleFeedChange('home')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              feed === 'home'
                ? 'bg-yt-text text-yt-bg'
                : 'bg-yt-card text-yt-text hover:bg-yt-hover'
            }`}
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
              <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
            </svg>
            홈
          </button>
          <button
            onClick={() => handleFeedChange('subscriptions')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              feed === 'subscriptions'
                ? 'bg-yt-text text-yt-bg'
                : 'bg-yt-card text-yt-text hover:bg-yt-hover'
            }`}
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
              <path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8 12.5v-9l6 4.5-6 4.5z" />
            </svg>
            구독
          </button>
        </div>
      )}

      {/* Subscription channel avatars */}
      {feed === 'subscriptions' && subscriptions.length > 0 && (
        <div className="mb-5">
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
            {subscriptions.map((ch) => (
              <Link
                key={ch._id}
                to={`/channel/${ch._id}`}
                className="flex flex-col items-center gap-1.5 no-underline flex-shrink-0 group"
              >
                <div className="w-14 h-14 rounded-full bg-yt-hover flex items-center justify-center overflow-hidden border-2 border-transparent group-hover:border-yt-text-secondary transition-colors">
                  {ch.profileImage ? (
                    <img src={ch.profileImage} alt={ch.nickname} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-lg text-yt-text">{ch.nickname?.[0]?.toUpperCase()}</span>
                  )}
                </div>
                <span className="text-[11px] text-yt-text-secondary group-hover:text-yt-text text-center w-16 truncate transition-colors">
                  {ch.nickname}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Category tabs (home only) */}
      {feed === 'home' && (
        <div className="flex gap-2 overflow-x-auto pb-3 mb-4 scrollbar-hide">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-yt-text text-yt-bg'
                  : 'bg-yt-card text-yt-text hover:bg-yt-hover'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Video grid */}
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
        <div className="text-center py-20">
          {feed === 'subscriptions' ? (
            <>
              <svg viewBox="0 0 24 24" className="w-16 h-16 fill-yt-text-secondary mx-auto mb-4">
                <path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8 12.5v-9l6 4.5-6 4.5z" />
              </svg>
              <p className="text-yt-text-secondary text-lg">{emptyMessage()}</p>
              <p className="text-yt-text-secondary text-sm mt-2">채널을 구독하면 여기에 영상이 표시됩니다.</p>
            </>
          ) : (
            <p className="text-yt-text-secondary text-lg">{emptyMessage()}</p>
          )}
        </div>
      ) : (
        <>
          <AnimatePresence mode="wait">
            <motion.div
              key={`${feed}-${category}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
            >
              {videos.map((video, index) => (
                <VideoCard key={video._id} video={video} index={index} />
              ))}
            </motion.div>
          </AnimatePresence>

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

export default MainPage;

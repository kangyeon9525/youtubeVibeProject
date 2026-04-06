import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../api/axios';

const CATEGORIES = ['음악', '게임', '교육', '엔터테인먼트', '스포츠', '기타'];

const formatViews = (v) => {
  if (v >= 10000) return `${(v / 10000).toFixed(1)}만`;
  return String(v);
};

const formatDate = (d) => {
  const date = new Date(d);
  return `${date.getFullYear()}. ${date.getMonth() + 1}. ${date.getDate()}.`;
};

const formatDuration = (s) => {
  if (!s) return '-';
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  return `${m}:${String(sec).padStart(2, '0')}`;
};

const formatSize = (bytes) => {
  if (!bytes) return '-';
  if (bytes >= 1073741824) return `${(bytes / 1073741824).toFixed(1)} GB`;
  if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(1)} MB`;
  return `${(bytes / 1024).toFixed(1)} KB`;
};

const StudioPage = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    try {
      setLoading(true);
      const res = await api.get('/videos/me/list');
      setVideos(res.data);
    } catch (err) {
      toast.error('영상 목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async (id) => {
    try {
      const res = await api.put(`/videos/${id}`, { status: 'published' });
      setVideos((prev) => prev.map((v) => (v._id === id ? { ...v, status: 'published' } : v)));
      toast.success('영상이 게시되었습니다.');
    } catch (err) {
      toast.error(err.response?.data?.message || '게시에 실패했습니다.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/videos/${id}`);
      setVideos((prev) => prev.filter((v) => v._id !== id));
      setDeleteConfirmId(null);
      toast.success('영상이 삭제되었습니다.');
    } catch (err) {
      toast.error(err.response?.data?.message || '삭제에 실패했습니다.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-yt-text">동영상 관리</h1>
          <p className="text-sm text-yt-text-secondary mt-1">
            업로드한 동영상 {videos.length}개
          </p>
        </div>
        <Link
          to="/upload"
          className="flex items-center gap-2 px-4 py-2.5 bg-[#3ea6ff] text-yt-bg text-sm font-medium rounded-full no-underline hover:bg-[#65b8ff] transition-colors"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
            <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4zM14 13h-3v3H9v-3H6v-2h3V8h2v3h3v2z" />
          </svg>
          새 동영상
        </Link>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex gap-4 p-4 bg-yt-card rounded-xl animate-pulse">
              <div className="w-32 aspect-video bg-yt-hover rounded-lg flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-yt-hover rounded w-1/2" />
                <div className="h-3 bg-yt-hover rounded w-1/4" />
              </div>
            </div>
          ))}
        </div>
      ) : videos.length === 0 ? (
        <div className="text-center py-20">
          <svg viewBox="0 0 24 24" className="w-16 h-16 fill-yt-text-secondary mx-auto mb-4">
            <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
          </svg>
          <p className="text-yt-text-secondary text-lg mb-4">아직 업로드한 영상이 없습니다</p>
          <Link
            to="/upload"
            className="inline-block px-6 py-2.5 bg-[#3ea6ff] text-yt-bg text-sm font-medium rounded-full no-underline"
          >
            첫 동영상 업로드하기
          </Link>
        </div>
      ) : (
        /* Video table */
        <div className="space-y-2">
          {/* Table header */}
          <div className="hidden md:grid grid-cols-[1fr_80px_80px_100px_80px_100px] gap-4 px-4 py-2 text-xs text-yt-text-secondary font-medium">
            <span>동영상</span>
            <span className="text-center">공개 상태</span>
            <span className="text-center">조회수</span>
            <span className="text-center">업로드 날짜</span>
            <span className="text-center">길이</span>
            <span className="text-center">관리</span>
          </div>

          <AnimatePresence>
            {videos.map((video) => (
              <motion.div
                key={video._id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.2 }}
              >
                {editingId === video._id ? (
                  <EditRow
                    video={video}
                    onSave={(updated) => {
                      setVideos((prev) => prev.map((v) => (v._id === updated._id ? updated : v)));
                      setEditingId(null);
                    }}
                    onCancel={() => setEditingId(null)}
                  />
                ) : (
                  <div className="bg-yt-card rounded-xl p-4 hover:bg-yt-hover/50 transition-colors">
                    <div className="md:grid md:grid-cols-[1fr_80px_80px_100px_80px_100px] md:gap-4 md:items-center flex flex-col gap-3">
                      {/* Thumbnail + Title */}
                      <div className="flex gap-3 min-w-0">
                        <Link to={`/watch/${video._id}`} className="flex-shrink-0">
                          <div className="relative w-28 aspect-video rounded-lg overflow-hidden bg-yt-hover">
                            {video.thumbnailUrl && (
                              <img
                                src={video.thumbnailUrl}
                                alt={video.title}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                        </Link>
                        <div className="min-w-0 flex-1">
                          <Link
                            to={`/watch/${video._id}`}
                            className="text-sm font-medium text-yt-text line-clamp-2 no-underline leading-5"
                          >
                            {video.title}
                          </Link>
                          <p className="text-xs text-yt-text-secondary mt-1 line-clamp-1">
                            {video.description || '설명 없음'}
                          </p>
                        </div>
                      </div>

                      {/* Visibility / Status */}
                      <div className="text-center flex flex-col items-center gap-1">
                        {video.status === 'draft' ? (
                          <span className="inline-block text-xs px-2 py-0.5 rounded-full bg-gray-500/20 text-gray-400">
                            임시저장
                          </span>
                        ) : (
                          <span
                            className={`inline-block text-xs px-2 py-0.5 rounded-full ${
                              video.visibility === 'public'
                                ? 'bg-green-500/20 text-green-400'
                                : 'bg-yellow-500/20 text-yellow-400'
                            }`}
                          >
                            {video.visibility === 'public' ? '공개' : '비공개'}
                          </span>
                        )}
                      </div>

                      {/* Views */}
                      <p className="text-xs text-yt-text-secondary text-center">
                        {formatViews(video.views)}회
                      </p>

                      {/* Date */}
                      <p className="text-xs text-yt-text-secondary text-center">
                        {formatDate(video.createdAt)}
                      </p>

                      {/* Duration */}
                      <p className="text-xs text-yt-text-secondary text-center">
                        {formatDuration(video.duration)}
                      </p>

                      {/* Actions */}
                      <div className="flex items-center justify-center gap-1">
                        {video.status === 'draft' && (
                          <button
                            onClick={() => handlePublish(video._id)}
                            title="게시"
                            className="p-2 rounded-full hover:bg-green-500/20 cursor-pointer bg-transparent border-none transition-colors"
                          >
                            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-green-400">
                              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                            </svg>
                          </button>
                        )}
                        <button
                          onClick={() => setEditingId(video._id)}
                          title="수정"
                          className="p-2 rounded-full hover:bg-yt-hover cursor-pointer bg-transparent border-none transition-colors"
                        >
                          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-yt-text-secondary">
                            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(video._id)}
                          title="삭제"
                          className="p-2 rounded-full hover:bg-red-500/20 cursor-pointer bg-transparent border-none transition-colors"
                        >
                          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-yt-text-secondary hover:fill-red-400">
                            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    {/* Delete confirmation */}
                    <AnimatePresence>
                      {deleteConfirmId === video._id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="flex items-center justify-between mt-3 pt-3 border-t border-yt-border">
                            <p className="text-sm text-red-400">
                              이 영상을 정말 삭제하시겠습니까? 되돌릴 수 없습니다.
                            </p>
                            <div className="flex gap-2 flex-shrink-0">
                              <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="px-3 py-1.5 text-sm text-yt-text-secondary rounded-full border border-yt-border bg-transparent hover:bg-yt-hover cursor-pointer transition-colors"
                              >
                                취소
                              </button>
                              <button
                                onClick={() => handleDelete(video._id)}
                                className="px-3 py-1.5 text-sm text-white bg-red-600 rounded-full border-none hover:bg-red-700 cursor-pointer transition-colors"
                              >
                                삭제
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

/* Inline edit row */
const EditRow = ({ video, onSave, onCancel }) => {
  const [title, setTitle] = useState(video.title);
  const [description, setDescription] = useState(video.description || '');
  const [category, setCategory] = useState(video.category);
  const [visibility, setVisibility] = useState(video.visibility);
  const [tags, setTags] = useState((video.tags || []).join(', '));
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('제목을 입력해주세요.');
      return;
    }
    setSaving(true);
    try {
      const res = await api.put(`/videos/${video._id}`, {
        title: title.trim(),
        description,
        category,
        visibility,
        tags,
      });
      onSave(res.data);
      toast.success('영상 정보가 수정되었습니다.');
    } catch (err) {
      toast.error(err.response?.data?.message || '수정에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-yt-card rounded-xl p-4 border border-[#3ea6ff33] space-y-3"
    >
      <div className="flex gap-3">
        <div className="w-28 aspect-video rounded-lg overflow-hidden bg-yt-hover flex-shrink-0">
          {video.thumbnailUrl && (
            <img src={video.thumbnailUrl} alt="" className="w-full h-full object-cover" />
          )}
        </div>
        <div className="flex-1 space-y-3">
          {/* Title */}
          <div>
            <label className="block text-xs text-yt-text-secondary mb-1">제목</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
              className="w-full bg-yt-input border border-yt-border rounded-lg px-3 py-2 text-yt-text text-sm focus:outline-none focus:border-[#3ea6ff]"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs text-yt-text-secondary mb-1">설명</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              maxLength={5000}
              className="w-full bg-yt-input border border-yt-border rounded-lg px-3 py-2 text-yt-text text-sm focus:outline-none focus:border-[#3ea6ff] resize-none"
            />
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Category */}
        <div>
          <label className="block text-xs text-yt-text-secondary mb-1">카테고리</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full bg-yt-input border border-yt-border rounded-lg px-3 py-2 text-yt-text text-sm focus:outline-none focus:border-[#3ea6ff]"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Visibility */}
        <div>
          <label className="block text-xs text-yt-text-secondary mb-1">공개 상태</label>
          <select
            value={visibility}
            onChange={(e) => setVisibility(e.target.value)}
            className="w-full bg-yt-input border border-yt-border rounded-lg px-3 py-2 text-yt-text text-sm focus:outline-none focus:border-[#3ea6ff]"
          >
            <option value="public">공개</option>
            <option value="private">비공개</option>
          </select>
        </div>

        {/* Tags */}
        <div>
          <label className="block text-xs text-yt-text-secondary mb-1">태그</label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="쉼표로 구분"
            className="w-full bg-yt-input border border-yt-border rounded-lg px-3 py-2 text-yt-text text-sm focus:outline-none focus:border-[#3ea6ff]"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm text-yt-text-secondary rounded-full border border-yt-border bg-transparent hover:bg-yt-hover cursor-pointer transition-colors"
        >
          취소
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 text-sm text-yt-bg bg-[#3ea6ff] rounded-full border-none hover:bg-[#65b8ff] cursor-pointer transition-colors disabled:opacity-50 font-medium"
        >
          {saving ? '저장 중...' : '저장'}
        </button>
      </div>
    </motion.form>
  );
};

export default StudioPage;

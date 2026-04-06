import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';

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

const CommentItem = ({ comment, videoId, onReplyAdded, onDelete }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [showReplyForm, setShowReplyForm] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [likeStatus, setLikeStatus] = useState(null);
  const [likesCount, setLikesCount] = useState(comment.likes || 0);
  const [dislikesCount, setDislikesCount] = useState(comment.dislikes || 0);

  // Fetch like status on mount if logged in
  useState(() => {
    if (!user) return;
    api
      .get('/likes/status', {
        params: { targetType: 'comment', targetId: comment._id },
      })
      .then((res) => setLikeStatus(res.data.status))
      .catch(() => {});
  }, [user, comment._id]);

  const handleLike = async (type) => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const res = await api.post('/likes', {
        targetType: 'comment',
        targetId: comment._id,
        type,
      });
      const oldStatus = likeStatus;
      const newStatus = res.data.status;
      setLikeStatus(newStatus);

      if (oldStatus === 'like') setLikesCount((v) => v - 1);
      if (oldStatus === 'dislike') setDislikesCount((v) => v - 1);
      if (newStatus === 'like') setLikesCount((v) => v + 1);
      if (newStatus === 'dislike') setDislikesCount((v) => v + 1);
    } catch (err) {
      console.error('좋아요 처리 실패:', err);
    }
  };

  const handleSubmitReply = async (e) => {
    e.preventDefault();
    if (!replyContent.trim() || submitting) return;

    setSubmitting(true);
    try {
      const res = await api.post(
        `/videos/${videoId}/comments/${comment._id}/reply`,
        { content: replyContent.trim() }
      );
      onReplyAdded?.(comment._id, res.data);
      setReplyContent('');
      setShowReplyForm(false);
      setShowReplies(true);
    } catch (err) {
      toast.error(err.response?.data?.message || '답글 작성에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/comments/${comment._id}`);
      onDelete?.(comment._id);
      toast.success('댓글이 삭제되었습니다.');
    } catch (err) {
      toast.error(err.response?.data?.message || '댓글 삭제에 실패했습니다.');
    }
  };

  const replies = comment.replies || [];
  const maxIndent = Math.min(comment.depth, 5);
  const paddingLeft = maxIndent * 40;

  return (
    <div style={{ paddingLeft: `${paddingLeft}px` }}>
      <div className="flex gap-3 py-3">
        {/* Profile */}
        <div className="w-8 h-8 rounded-full bg-yt-hover flex-shrink-0 flex items-center justify-center overflow-hidden">
          {comment.author?.profileImage ? (
            <img
              src={comment.author.profileImage}
              alt={comment.author.nickname}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-xs text-yt-text">
              {comment.author?.nickname?.[0]?.toUpperCase() || '?'}
            </span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          {/* Author + time */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-yt-text">
              {comment.author?.nickname || '알 수 없음'}
            </span>
            <span className="text-xs text-yt-text-secondary">
              {formatTimeAgo(comment.createdAt)}
            </span>
          </div>

          {/* Content */}
          <p className="text-sm text-yt-text mt-1 whitespace-pre-wrap break-words">
            {comment.content}
          </p>

          {/* Actions */}
          <div className="flex items-center gap-3 mt-1.5">
            {/* Like */}
            <motion.button
              onClick={() => handleLike('like')}
              whileTap={{ scale: 1.4 }}
              className={`flex items-center gap-1 text-xs cursor-pointer bg-transparent border-none ${
                likeStatus === 'like' ? 'text-[#3ea6ff]' : 'text-yt-text-secondary hover:text-yt-text'
              }`}
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
              </svg>
              {likesCount > 0 && <span>{likesCount}</span>}
            </motion.button>

            {/* Dislike */}
            <motion.button
              onClick={() => handleLike('dislike')}
              whileTap={{ scale: 1.4 }}
              className={`flex items-center gap-1 text-xs cursor-pointer bg-transparent border-none ${
                likeStatus === 'dislike' ? 'text-[#3ea6ff]' : 'text-yt-text-secondary hover:text-yt-text'
              }`}
            >
              <svg className="w-4 h-4 fill-current rotate-180" viewBox="0 0 24 24">
                <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
              </svg>
            </motion.button>

            {/* Reply button */}
            {comment.depth < 5 && (
              <button
                onClick={() => {
                  if (!user) {
                    navigate('/login');
                    return;
                  }
                  setShowReplyForm(!showReplyForm);
                }}
                className="text-xs text-yt-text-secondary hover:text-yt-text cursor-pointer bg-transparent border-none font-medium"
              >
                답글
              </button>
            )}

            {/* Delete (own comment) */}
            {user && user._id === comment.author?._id && (
              <button
                onClick={handleDelete}
                className="text-xs text-yt-text-secondary hover:text-red-500 cursor-pointer bg-transparent border-none"
              >
                삭제
              </button>
            )}
          </div>

          {/* Reply form */}
          <AnimatePresence>
            {showReplyForm && (
              <motion.form
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleSubmitReply}
                className="flex gap-2 mt-2 overflow-hidden"
              >
                <input
                  type="text"
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder="답글 추가..."
                  maxLength={1000}
                  autoFocus
                  className="flex-1 bg-transparent border-b border-yt-border text-sm text-yt-text py-1 focus:outline-none focus:border-[#3ea6ff]"
                />
                <button
                  type="button"
                  onClick={() => {
                    setShowReplyForm(false);
                    setReplyContent('');
                  }}
                  className="text-xs text-yt-text-secondary hover:text-yt-text cursor-pointer bg-transparent border-none px-2"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={!replyContent.trim() || submitting}
                  className="text-xs bg-[#3ea6ff] text-yt-bg px-3 py-1 rounded-full cursor-pointer border-none font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  답글
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Toggle replies */}
          {replies.length > 0 && (
            <button
              onClick={() => setShowReplies(!showReplies)}
              className="flex items-center gap-1 mt-2 text-xs text-[#3ea6ff] hover:bg-[#3ea6ff1a] px-2 py-1 rounded-full cursor-pointer bg-transparent border-none font-medium"
            >
              <svg
                className={`w-4 h-4 fill-current transition-transform ${showReplies ? 'rotate-180' : ''}`}
                viewBox="0 0 24 24"
              >
                <path d="M7 10l5 5 5-5z" />
              </svg>
              {showReplies ? '답글 접기' : `답글 ${replies.length}개 보기`}
            </button>
          )}
        </div>
      </div>

      {/* Replies (recursive) */}
      <AnimatePresence>
        {showReplies && replies.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            {replies.map((reply) => (
              <CommentItem
                key={reply._id}
                comment={reply}
                videoId={videoId}
                onReplyAdded={onReplyAdded}
                onDelete={onDelete}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CommentItem;

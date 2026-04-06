import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';
import CommentItem from './CommentItem';

const CommentSection = ({ videoId, commentCount: initialCount }) => {
  const { user } = useAuth();

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [focused, setFocused] = useState(false);
  const [totalCount, setTotalCount] = useState(initialCount || 0);

  useEffect(() => {
    const fetchComments = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/videos/${videoId}/comments`);
        setComments(res.data);
      } catch (err) {
        console.error('댓글 조회 실패:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchComments();
  }, [videoId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() || submitting) return;

    setSubmitting(true);
    try {
      const res = await api.post(`/videos/${videoId}/comments`, {
        content: content.trim(),
      });
      setComments((prev) => [res.data, ...prev]);
      setContent('');
      setFocused(false);
      setTotalCount((c) => c + 1);
    } catch (err) {
      toast.error(err.response?.data?.message || '댓글 작성에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  // Add a reply to the tree in-place
  const handleReplyAdded = useCallback((parentId, reply) => {
    setTotalCount((c) => c + 1);
    const addReply = (nodes) =>
      nodes.map((node) => {
        if (node._id === parentId) {
          return { ...node, replies: [...(node.replies || []), reply] };
        }
        if (node.replies?.length) {
          return { ...node, replies: addReply(node.replies) };
        }
        return node;
      });
    setComments((prev) => addReply(prev));
  }, []);

  // Remove a comment from the tree
  const handleDelete = useCallback((commentId) => {
    const countNodes = (node) => {
      let c = 1;
      (node.replies || []).forEach((r) => (c += countNodes(r)));
      return c;
    };

    const removeNode = (nodes) => {
      const result = [];
      for (const node of nodes) {
        if (node._id === commentId) {
          setTotalCount((c) => c - countNodes(node));
          continue;
        }
        if (node.replies?.length) {
          result.push({ ...node, replies: removeNode(node.replies) });
        } else {
          result.push(node);
        }
      }
      return result;
    };
    setComments((prev) => removeNode(prev));
  }, []);

  return (
    <div className="mt-6 pb-8">
      {/* Header */}
      <h3 className="text-base font-medium text-yt-text mb-4">
        댓글 {totalCount}개
      </h3>

      {/* Input form */}
      {user ? (
        <form onSubmit={handleSubmit} className="flex gap-3 mb-4">
          <div className="w-8 h-8 rounded-full bg-yt-hover flex-shrink-0 flex items-center justify-center overflow-hidden">
            {user.profileImage ? (
              <img
                src={user.profileImage}
                alt={user.nickname}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-xs text-yt-text">
                {user.nickname[0].toUpperCase()}
              </span>
            )}
          </div>
          <div className="flex-1">
            <input
              type="text"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onFocus={() => setFocused(true)}
              placeholder="댓글 추가..."
              maxLength={1000}
              className="w-full bg-transparent border-b border-yt-border text-sm text-yt-text py-1 focus:outline-none focus:border-[#3ea6ff]"
            />
            <AnimatePresence>
              {focused && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="flex justify-end gap-2 mt-2 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setFocused(false);
                      setContent('');
                    }}
                    className="text-sm text-yt-text-secondary hover:text-yt-text px-3 py-1.5 rounded-full cursor-pointer bg-transparent border-none"
                  >
                    취소
                  </button>
                  <button
                    type="submit"
                    disabled={!content.trim() || submitting}
                    className="text-sm bg-[#3ea6ff] text-yt-bg px-4 py-1.5 rounded-full cursor-pointer border-none font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    댓글
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </form>
      ) : (
        <p className="text-sm text-yt-text-secondary mb-4 py-2">
          로그인 후 댓글을 작성할 수 있습니다.
        </p>
      )}

      {/* Comment list */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex gap-3 animate-pulse">
              <div className="w-8 h-8 rounded-full bg-yt-card" />
              <div className="flex-1">
                <div className="h-3 bg-yt-card rounded w-24 mb-2" />
                <div className="h-4 bg-yt-card rounded w-3/4" />
              </div>
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <p className="text-sm text-yt-text-secondary py-4">
          아직 댓글이 없습니다. 첫 번째 댓글을 남겨보세요!
        </p>
      ) : (
        <AnimatePresence>
          {comments.map((comment) => (
            <motion.div
              key={comment._id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
            >
              <CommentItem
                comment={comment}
                videoId={videoId}
                onReplyAdded={handleReplyAdded}
                onDelete={handleDelete}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      )}
    </div>
  );
};

export default CommentSection;

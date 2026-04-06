import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';

const SubscribeButton = ({ channelId, onSubscriptionChange }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  // Hide if it's the user's own channel
  if (user && user._id === channelId) return null;

  useEffect(() => {
    if (!user || !channelId) return;
    api
      .get(`/subscriptions/${channelId}/status`)
      .then((res) => setSubscribed(res.data.subscribed))
      .catch(() => {});
  }, [user, channelId]);

  const handleClick = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (loading) return;

    setLoading(true);
    try {
      const res = await api.post(`/subscriptions/${channelId}`);
      setSubscribed(res.data.subscribed);
      onSubscriptionChange?.(res.data.subscribed);
      toast.success(res.data.subscribed ? '구독했습니다.' : '구독을 취소했습니다.');
    } catch (err) {
      toast.error(err.response?.data?.message || '구독 처리에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.button
      onClick={handleClick}
      disabled={loading}
      whileTap={{ scale: 0.9 }}
      animate={{
        backgroundColor: subscribed ? '#3a3a3a' : '#ffffff',
        color: subscribed ? '#f1f1f1' : '#0f0f0f',
      }}
      transition={{ duration: 0.2 }}
      className="px-4 py-2 rounded-full text-sm font-medium cursor-pointer border-none disabled:opacity-70"
    >
      {subscribed ? '구독중' : '구독'}
    </motion.button>
  );
};

export default SubscribeButton;

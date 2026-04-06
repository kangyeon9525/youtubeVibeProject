import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || '로그인에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-yt-card rounded-2xl p-8"
      >
        <h1 className="text-2xl font-bold text-center mb-2">로그인</h1>
        <p className="text-yt-text-secondary text-center mb-8 text-sm">
          Youtube에 오신 것을 환영합니다
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg"
            >
              {error}
            </motion.div>
          )}

          <div>
            <label className="block text-sm text-yt-text-secondary mb-1.5">
              이메일
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-yt-input border border-yt-border rounded-lg px-4 py-2.5 text-yt-text outline-none focus:border-[#3ea6ff] transition-colors"
              placeholder="example@email.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-yt-text-secondary mb-1.5">
              비밀번호
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-yt-input border border-yt-border rounded-lg px-4 py-2.5 text-yt-text outline-none focus:border-[#3ea6ff] transition-colors"
              placeholder="비밀번호를 입력하세요"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-yt-red hover:bg-yt-red-hover disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            {loading ? '로그인 중...' : '로그인'}
          </button>
        </form>

        <p className="text-center text-sm text-yt-text-secondary mt-6">
          계정이 없으신가요?{' '}
          <Link to="/register" className="text-[#3ea6ff] hover:underline">
            회원가입
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default LoginPage;

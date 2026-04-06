import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';

const RegisterPage = () => {
  const [form, setForm] = useState({
    email: '',
    nickname: '',
    password: '',
    passwordConfirm: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const validate = () => {
    const newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(form.email)) {
      newErrors.email = '유효한 이메일을 입력해주세요.';
    }
    if (form.nickname.length < 2 || form.nickname.length > 20) {
      newErrors.nickname = '닉네임은 2~20자여야 합니다.';
    }
    if (form.password.length < 8) {
      newErrors.password = '비밀번호는 8자 이상이어야 합니다.';
    }
    if (form.password !== form.passwordConfirm) {
      newErrors.passwordConfirm = '비밀번호가 일치하지 않습니다.';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    setLoading(true);
    try {
      await register({
        email: form.email,
        nickname: form.nickname,
        password: form.password,
      });
      navigate('/');
    } catch (err) {
      setServerError(err.response?.data?.message || '회원가입에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const shakeAnimation = shake
    ? { x: [0, -10, 10, -10, 10, 0] }
    : {};

  return (
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0, ...shakeAnimation }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-yt-card rounded-2xl p-8"
      >
        <h1 className="text-2xl font-bold text-center mb-2">회원가입</h1>
        <p className="text-yt-text-secondary text-center mb-8 text-sm">
          Youtube 계정을 만드세요
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {serverError && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg"
            >
              {serverError}
            </motion.div>
          )}

          <div>
            <label className="block text-sm text-yt-text-secondary mb-1.5">
              이메일 <span className="text-yt-red">*</span>
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="w-full bg-yt-input border border-yt-border rounded-lg px-4 py-2.5 text-yt-text outline-none focus:border-[#3ea6ff] transition-colors"
              placeholder="example@email.com"
              required
            />
            {errors.email && (
              <p className="text-red-400 text-xs mt-1">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-sm text-yt-text-secondary mb-1.5">
              닉네임 <span className="text-yt-red">*</span>
            </label>
            <input
              type="text"
              name="nickname"
              value={form.nickname}
              onChange={handleChange}
              className="w-full bg-yt-input border border-yt-border rounded-lg px-4 py-2.5 text-yt-text outline-none focus:border-[#3ea6ff] transition-colors"
              placeholder="2~20자"
              required
            />
            {errors.nickname && (
              <p className="text-red-400 text-xs mt-1">{errors.nickname}</p>
            )}
          </div>

          <div>
            <label className="block text-sm text-yt-text-secondary mb-1.5">
              비밀번호 <span className="text-yt-red">*</span>
            </label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              className="w-full bg-yt-input border border-yt-border rounded-lg px-4 py-2.5 text-yt-text outline-none focus:border-[#3ea6ff] transition-colors"
              placeholder="8자 이상"
              required
            />
            {errors.password && (
              <p className="text-red-400 text-xs mt-1">{errors.password}</p>
            )}
          </div>

          <div>
            <label className="block text-sm text-yt-text-secondary mb-1.5">
              비밀번호 확인 <span className="text-yt-red">*</span>
            </label>
            <input
              type="password"
              name="passwordConfirm"
              value={form.passwordConfirm}
              onChange={handleChange}
              className="w-full bg-yt-input border border-yt-border rounded-lg px-4 py-2.5 text-yt-text outline-none focus:border-[#3ea6ff] transition-colors"
              placeholder="비밀번호를 다시 입력하세요"
              required
            />
            {errors.passwordConfirm && (
              <p className="text-red-400 text-xs mt-1">
                {errors.passwordConfirm}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-yt-red hover:bg-yt-red-hover disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            {loading ? '가입 중...' : '회원가입'}
          </button>
        </form>

        <p className="text-center text-sm text-yt-text-secondary mt-6">
          이미 계정이 있으신가요?{' '}
          <Link to="/login" className="text-[#3ea6ff] hover:underline">
            로그인
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default RegisterPage;

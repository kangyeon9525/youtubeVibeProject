import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';
import { uploadToCloudinary } from '../utils/cloudinary';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef(null);

  // Profile fields
  const [nickname, setNickname] = useState(user?.nickname || '');
  const [description, setDescription] = useState(user?.description || '');
  const [saving, setSaving] = useState(false);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  // Image upload
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      toast.error('JPG, PNG, WebP 형식만 가능합니다.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('이미지 크기는 5MB 이하여야 합니다.');
      return;
    }

    setUploadingImage(true);

    try {
      // Upload directly to Cloudinary
      const data = await uploadToCloudinary(file, 'image');
      // Save Cloudinary URL to profile
      const res = await api.put('/auth/profile', { profileImage: data.secure_url });
      updateUser(res.data);
      toast.success('프로필 이미지가 변경되었습니다.');
    } catch (err) {
      toast.error('이미지 업로드에 실패했습니다.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = async () => {
    setSaving(true);
    try {
      const res = await api.put('/auth/profile', { profileImage: '' });
      updateUser(res.data);
      toast.success('프로필 이미지가 제거되었습니다.');
    } catch (err) {
      toast.error('이미지 제거에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!nickname.trim()) {
      toast.error('닉네임을 입력해주세요.');
      return;
    }
    setSaving(true);
    try {
      const res = await api.put('/auth/profile', {
        nickname: nickname.trim(),
        description,
      });
      updateUser(res.data);
      toast.success('프로필이 저장되었습니다.');
    } catch (err) {
      toast.error(err.response?.data?.message || '프로필 저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      toast.error('비밀번호를 모두 입력해주세요.');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('새 비밀번호는 8자 이상이어야 합니다.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('새 비밀번호가 일치하지 않습니다.');
      return;
    }

    setSavingPassword(true);
    try {
      await api.put('/auth/profile', { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('비밀번호가 변경되었습니다.');
    } catch (err) {
      toast.error(err.response?.data?.message || '비밀번호 변경에 실패했습니다.');
    } finally {
      setSavingPassword(false);
    }
  };

  const joinDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })
    : '';

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-yt-text mb-8">프로필 설정</h1>

      {/* Profile Image Section */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-yt-card rounded-xl p-6 mb-6"
      >
        <h2 className="text-base font-medium text-yt-text mb-4">프로필 사진</h2>
        <div className="flex items-center gap-6">
          {/* Avatar */}
          <div className="relative group">
            <div className="w-24 h-24 rounded-full bg-yt-hover flex items-center justify-center overflow-hidden">
              {user?.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={user.nickname}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-3xl text-yt-text">
                  {user?.nickname?.[0]?.toUpperCase() || '?'}
                </span>
              )}
            </div>
            {uploadingImage && (
              <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingImage}
              className="px-4 py-2 bg-[#3ea6ff] text-yt-bg text-sm font-medium rounded-full cursor-pointer border-none hover:bg-[#65b8ff] transition-colors disabled:opacity-50"
            >
              사진 변경
            </button>
            {user?.profileImage && (
              <button
                onClick={handleRemoveImage}
                disabled={saving}
                className="px-4 py-2 text-yt-text-secondary text-sm rounded-full cursor-pointer border border-yt-border bg-transparent hover:bg-yt-hover transition-colors"
              >
                사진 제거
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />
            <p className="text-xs text-yt-text-secondary mt-1">
              JPG, PNG, WebP · 최대 5MB
            </p>
          </div>
        </div>
      </motion.section>

      {/* Basic Info Section */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="bg-yt-card rounded-xl p-6 mb-6"
      >
        <h2 className="text-base font-medium text-yt-text mb-4">기본 정보</h2>
        <form onSubmit={handleSaveProfile} className="space-y-4">
          {/* Email (read-only) */}
          <div>
            <label className="block text-sm text-yt-text-secondary mb-1.5">이메일</label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full bg-yt-input border border-yt-border rounded-lg px-4 py-2.5 text-yt-text-secondary text-sm cursor-not-allowed"
            />
            <p className="text-xs text-yt-text-secondary mt-1">이메일은 변경할 수 없습니다.</p>
          </div>

          {/* Nickname */}
          <div>
            <label className="block text-sm text-yt-text-secondary mb-1.5">닉네임</label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={20}
              className="w-full bg-yt-input border border-yt-border rounded-lg px-4 py-2.5 text-yt-text text-sm focus:outline-none focus:border-[#3ea6ff]"
            />
            <p className="text-xs text-yt-text-secondary mt-1 text-right">{nickname.length}/20</p>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm text-yt-text-secondary mb-1.5">소개</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={200}
              rows={3}
              className="w-full bg-yt-input border border-yt-border rounded-lg px-4 py-2.5 text-yt-text text-sm focus:outline-none focus:border-[#3ea6ff] resize-none"
              placeholder="채널에 대한 소개를 입력하세요"
            />
            <p className="text-xs text-yt-text-secondary mt-1 text-right">{description.length}/200</p>
          </div>

          {/* Join date */}
          <div>
            <label className="block text-sm text-yt-text-secondary mb-1.5">가입일</label>
            <p className="text-sm text-yt-text">{joinDate}</p>
          </div>

          {/* Subscribers */}
          <div>
            <label className="block text-sm text-yt-text-secondary mb-1.5">구독자</label>
            <p className="text-sm text-yt-text">{user?.subscribers || 0}명</p>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-[#3ea6ff] text-yt-bg text-sm font-medium rounded-full cursor-pointer border-none hover:bg-[#65b8ff] transition-colors disabled:opacity-50"
            >
              {saving ? '저장 중...' : '저장'}
            </button>
          </div>
        </form>
      </motion.section>

      {/* Password Section */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-yt-card rounded-xl p-6"
      >
        <h2 className="text-base font-medium text-yt-text mb-4">비밀번호 변경</h2>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-sm text-yt-text-secondary mb-1.5">현재 비밀번호</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full bg-yt-input border border-yt-border rounded-lg px-4 py-2.5 text-yt-text text-sm focus:outline-none focus:border-[#3ea6ff]"
              placeholder="현재 비밀번호"
            />
          </div>

          <div>
            <label className="block text-sm text-yt-text-secondary mb-1.5">새 비밀번호</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full bg-yt-input border border-yt-border rounded-lg px-4 py-2.5 text-yt-text text-sm focus:outline-none focus:border-[#3ea6ff]"
              placeholder="새 비밀번호 (8자 이상)"
            />
          </div>

          <div>
            <label className="block text-sm text-yt-text-secondary mb-1.5">새 비밀번호 확인</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-yt-input border border-yt-border rounded-lg px-4 py-2.5 text-yt-text text-sm focus:outline-none focus:border-[#3ea6ff]"
              placeholder="새 비밀번호 확인"
            />
            <AnimatePresence>
              {confirmPassword && newPassword !== confirmPassword && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-xs text-red-400 mt-1"
                >
                  비밀번호가 일치하지 않습니다.
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingPassword || !currentPassword || !newPassword || newPassword !== confirmPassword}
              className="px-6 py-2.5 bg-yt-card text-yt-text text-sm font-medium rounded-full cursor-pointer border border-yt-border hover:bg-yt-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {savingPassword ? '변경 중...' : '비밀번호 변경'}
            </button>
          </div>
        </form>
      </motion.section>
    </div>
  );
};

export default ProfilePage;

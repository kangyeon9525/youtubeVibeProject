import * as authService from '../services/authService.js';

export const register = async (req, res) => {
  try {
    const { email, nickname, password, profileImage } = req.body;

    if (!email || !nickname || !password) {
      return res.status(400).json({ message: '이메일, 닉네임, 비밀번호는 필수입니다.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: '비밀번호는 8자 이상이어야 합니다.' });
    }
    if (nickname.length < 2 || nickname.length > 20) {
      return res.status(400).json({ message: '닉네임은 2~20자여야 합니다.' });
    }

    const result = await authService.register({ email, nickname, password, profileImage });
    res.status(201).json(result);
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || '서버 오류가 발생했습니다.' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: '이메일과 비밀번호를 입력해주세요.' });
    }

    const result = await authService.login({ email, password });
    res.json(result);
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || '서버 오류가 발생했습니다.' });
  }
};

export const getUserById = async (req, res) => {
  try {
    const user = await authService.getUserById(req.params.id);
    res.json(user);
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || '사용자 조회에 실패했습니다.' });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await authService.getMe(req.user._id);
    res.json(user);
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || '서버 오류가 발생했습니다.' });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const user = await authService.updateProfile(req.user._id, req.body);
    res.json(user);
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || '프로필 수정에 실패했습니다.' });
  }
};

export const updateProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: '이미지를 선택해주세요.' });
    }
    // Cloudinary URL (multer-storage-cloudinary sets file.path)
    const profileImage = req.file.path;
    const user = await authService.updateProfile(req.user._id, { profileImage });
    res.json(user);
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || '프로필 이미지 변경에 실패했습니다.' });
  }
};

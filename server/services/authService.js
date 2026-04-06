import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

export const register = async ({ email, nickname, password, profileImage }) => {
  const existingEmail = await User.findOne({ email });
  if (existingEmail) {
    throw { status: 400, message: '이미 사용 중인 이메일입니다.' };
  }

  const existingNickname = await User.findOne({ nickname });
  if (existingNickname) {
    throw { status: 400, message: '이미 사용 중인 닉네임입니다.' };
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    email,
    nickname,
    password: hashedPassword,
    profileImage: profileImage || '',
  });

  const token = generateToken(user._id);
  return { user, token };
};

export const login = async ({ email, password }) => {
  const user = await User.findOne({ email });
  if (!user) {
    throw { status: 400, message: '이메일 또는 비밀번호가 올바르지 않습니다.' };
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw { status: 400, message: '이메일 또는 비밀번호가 올바르지 않습니다.' };
  }

  const token = generateToken(user._id);
  return { user, token };
};

export const getUserById = async (userId) => {
  const user = await User.findById(userId).select('nickname profileImage description subscribers createdAt');
  if (!user) throw { status: 404, message: '사용자를 찾을 수 없습니다.' };
  return user;
};

export const getMe = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw { status: 404, message: '사용자를 찾을 수 없습니다.' };
  }
  return user;
};

export const updateProfile = async (userId, updates) => {
  const user = await User.findById(userId);
  if (!user) {
    throw { status: 404, message: '사용자를 찾을 수 없습니다.' };
  }

  // Nickname change
  if (updates.nickname && updates.nickname !== user.nickname) {
    if (updates.nickname.length < 2 || updates.nickname.length > 20) {
      throw { status: 400, message: '닉네임은 2~20자여야 합니다.' };
    }
    const existing = await User.findOne({ nickname: updates.nickname });
    if (existing) {
      throw { status: 400, message: '이미 사용 중인 닉네임입니다.' };
    }
    user.nickname = updates.nickname;
  }

  // Description
  if (updates.description !== undefined) {
    user.description = updates.description.slice(0, 200);
  }

  // Profile image
  if (updates.profileImage !== undefined) {
    user.profileImage = updates.profileImage;
  }

  // Password change
  if (updates.newPassword) {
    if (!updates.currentPassword) {
      throw { status: 400, message: '현재 비밀번호를 입력해주세요.' };
    }
    const isMatch = await bcrypt.compare(updates.currentPassword, user.password);
    if (!isMatch) {
      throw { status: 400, message: '현재 비밀번호가 올바르지 않습니다.' };
    }
    if (updates.newPassword.length < 8) {
      throw { status: 400, message: '새 비밀번호는 8자 이상이어야 합니다.' };
    }
    user.password = await bcrypt.hash(updates.newPassword, 12);
  }

  await user.save();
  return user;
};

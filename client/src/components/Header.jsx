import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const Header = () => {
  const { user, logout } = useAuth();
  const { themeSetting, setTheme } = useTheme();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [themeSubOpen, setThemeSubOpen] = useState(false);
  const menuRef = useRef(null);

  // Close menu on outside click
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
        setThemeSubOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Close menu on route change
  useEffect(() => {
    setMenuOpen(false);
    setThemeSubOpen(false);
  }, [navigate]);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const themeLabels = {
    system: '기기 테마 사용',
    dark: '다크 모드',
    light: '라이트 모드',
  };

  return (
    <header className="sticky top-0 z-50 bg-yt-bg border-b border-yt-border px-4 py-2">
      <div className="max-w-[1400px] mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-1 no-underline">
          <div className="bg-yt-red rounded-lg w-8 h-6 flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
          <span className="text-yt-text text-xl font-bold tracking-tight">
            Youtube
          </span>
        </Link>

        {/* Right section */}
        <div className="flex items-center gap-2">
          {user ? (
            <>
              {/* Upload button */}
              <Link
                to="/upload"
                className="flex items-center justify-center w-9 h-9 rounded-full hover:bg-yt-hover transition-colors"
                title="영상 업로드"
              >
                <svg viewBox="0 0 24 24" className="w-6 h-6 fill-yt-text">
                  <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4zM14 13h-3v3H9v-3H6v-2h3V8h2v3h3v2z" />
                </svg>
              </Link>

              {/* Profile button + Dropdown */}
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => {
                    setMenuOpen(!menuOpen);
                    setThemeSubOpen(false);
                  }}
                  className="w-8 h-8 rounded-full bg-yt-hover flex items-center justify-center overflow-hidden cursor-pointer border-2 border-transparent hover:border-yt-text-secondary transition-colors"
                >
                  {user.profileImage ? (
                    <img
                      src={user.profileImage}
                      alt={user.nickname}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-sm text-yt-text">
                      {user.nickname[0].toUpperCase()}
                    </span>
                  )}
                </button>

                {/* Dropdown Menu */}
                <AnimatePresence>
                  {menuOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -4 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-11 w-72 bg-yt-card rounded-xl shadow-2xl border border-yt-border overflow-hidden z-50"
                    >
                      {/* User info header */}
                      <div className="flex items-center gap-3 p-4 border-b border-yt-border">
                        <div className="w-10 h-10 rounded-full bg-yt-hover flex items-center justify-center overflow-hidden flex-shrink-0">
                          {user.profileImage ? (
                            <img
                              src={user.profileImage}
                              alt={user.nickname}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-lg text-yt-text">
                              {user.nickname[0].toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-yt-text truncate">
                            {user.nickname}
                          </p>
                          <p className="text-xs text-yt-text-secondary truncate">
                            {user.email}
                          </p>
                        </div>
                      </div>

                      {/* Menu items */}
                      <div className="py-2">
                        {/* Theme setting - with submenu */}
                        {!themeSubOpen ? (
                          <>
                            {/* Profile settings */}
                            <MenuItem
                              icon={
                                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" />
                                </svg>
                              }
                              label="프로필 설정"
                              onClick={() => {
                                setMenuOpen(false);
                                navigate('/profile');
                              }}
                            />

                            {/* Video management */}
                            <MenuItem
                              icon={
                                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                                  <path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8 12.5v-9l6 4.5-6 4.5z" />
                                </svg>
                              }
                              label="동영상 관리"
                              onClick={() => {
                                setMenuOpen(false);
                                navigate('/studio');
                              }}
                            />

                            <div className="border-t border-yt-border my-1" />

                            {/* Theme */}
                            <MenuItem
                              icon={
                                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                                  <path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-1 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8zm-5.5 9c-.83 0-1.5-.67-1.5-1.5S5.67 9 6.5 9 8 9.67 8 10.5 7.33 12 6.5 12zm3-4C8.67 8 8 7.33 8 6.5S8.67 5 9.5 5s1.5.67 1.5 1.5S10.33 8 9.5 8zm5 0c-.83 0-1.5-.67-1.5-1.5S13.67 5 14.5 5s1.5.67 1.5 1.5S15.33 8 14.5 8zm3 4c-.83 0-1.5-.67-1.5-1.5S16.67 9 17.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" />
                                </svg>
                              }
                              label="디자인: 기기 테마"
                              suffix={
                                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                                  <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
                                </svg>
                              }
                              onClick={() => setThemeSubOpen(true)}
                            />

                            <div className="border-t border-yt-border my-1" />

                            {/* Logout */}
                            <MenuItem
                              icon={
                                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                                  <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z" />
                                </svg>
                              }
                              label="로그아웃"
                              onClick={handleLogout}
                            />
                          </>
                        ) : (
                          /* Theme submenu */
                          <>
                            {/* Back button */}
                            <button
                              onClick={() => setThemeSubOpen(false)}
                              className="flex items-center gap-3 w-full px-4 py-2.5 text-left hover:bg-yt-hover transition-colors cursor-pointer bg-transparent border-none text-yt-text border-b border-yt-border mb-1"
                            >
                              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                                <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                              </svg>
                              <span className="text-sm font-medium">디자인</span>
                            </button>

                            <p className="px-4 py-1.5 text-xs text-yt-text-secondary">
                              설정은 이 브라우저에만 적용됩니다
                            </p>

                            {['system', 'dark', 'light'].map((t) => (
                              <button
                                key={t}
                                onClick={() => {
                                  setTheme(t);
                                  setThemeSubOpen(false);
                                  setMenuOpen(false);
                                }}
                                className="flex items-center gap-3 w-full px-4 py-2.5 text-left hover:bg-yt-hover transition-colors cursor-pointer bg-transparent border-none text-yt-text"
                              >
                                <div className="w-5 h-5 flex items-center justify-center">
                                  {themeSetting === t ? (
                                    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                                      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                                    </svg>
                                  ) : (
                                    <span className="w-5" />
                                  )}
                                </div>
                                <span className="text-sm">{themeLabels[t]}</span>
                              </button>
                            ))}
                          </>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1.5 text-sm text-[#3ea6ff] border border-[#3ea6ff33] hover:bg-[#3ea6ff1a] px-3 py-1.5 rounded-full no-underline transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-[#3ea6ff]">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" />
              </svg>
              로그인
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

const MenuItem = ({ icon, label, suffix, onClick }) => (
  <button
    onClick={onClick}
    className="flex items-center gap-3 w-full px-4 py-2.5 text-left hover:bg-yt-hover transition-colors cursor-pointer bg-transparent border-none text-yt-text"
  >
    <span className="text-yt-text-secondary">{icon}</span>
    <span className="text-sm flex-1">{label}</span>
    {suffix && <span className="text-yt-text-secondary">{suffix}</span>}
  </button>
);

export default Header;

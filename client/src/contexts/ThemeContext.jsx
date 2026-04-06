import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext(null);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
};

const THEMES = {
  dark: {
    '--color-yt-bg': '#0f0f0f',
    '--color-yt-card': '#272727',
    '--color-yt-hover': '#3a3a3a',
    '--color-yt-text': '#f1f1f1',
    '--color-yt-text-secondary': '#aaaaaa',
    '--color-yt-border': '#3a3a3a',
    '--color-yt-input': '#121212',
    bodyBg: '#0f0f0f',
    bodyColor: '#f1f1f1',
  },
  light: {
    '--color-yt-bg': '#ffffff',
    '--color-yt-card': '#f2f2f2',
    '--color-yt-hover': '#e5e5e5',
    '--color-yt-text': '#0f0f0f',
    '--color-yt-text-secondary': '#606060',
    '--color-yt-border': '#d9d9d9',
    '--color-yt-input': '#ffffff',
    bodyBg: '#ffffff',
    bodyColor: '#0f0f0f',
  },
};

const getSystemTheme = () =>
  window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

export const ThemeProvider = ({ children }) => {
  const [themeSetting, setThemeSetting] = useState(() => {
    return localStorage.getItem('theme') || 'system';
  });

  const resolvedTheme =
    themeSetting === 'system' ? getSystemTheme() : themeSetting;

  // Apply CSS variables
  useEffect(() => {
    const vars = THEMES[resolvedTheme];
    const root = document.documentElement;
    Object.entries(vars).forEach(([key, value]) => {
      if (key.startsWith('--')) {
        root.style.setProperty(key, value);
      }
    });
    document.body.style.backgroundColor = vars.bodyBg;
    document.body.style.color = vars.bodyColor;
  }, [resolvedTheme]);

  // Listen for system theme changes
  useEffect(() => {
    if (themeSetting !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => setThemeSetting('system'); // re-trigger
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [themeSetting]);

  const setTheme = (value) => {
    setThemeSetting(value);
    localStorage.setItem('theme', value);
  };

  return (
    <ThemeContext.Provider value={{ themeSetting, resolvedTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

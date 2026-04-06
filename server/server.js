// 2026-04-06 Updated - Local development server (Vercel uses api/index.js)
import app, { connectDB } from './app.js';

connectDB()
  .then(() => {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`서버 실행 중: http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB 연결 실패:', err.message);
  });

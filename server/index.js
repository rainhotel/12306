import express from 'express';
import cors from 'cors';
import flightRoutes from './routes/flights.js';
import bookingRoutes from './routes/bookings.js';
import airportRoutes from './routes/airports.js';

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
app.use(cors());
app.use(express.json());

// 请求日志
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

// 路由
app.use('/api/airports', airportRoutes);
app.use('/api/flights', flightRoutes);
app.use('/api/bookings', bookingRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 处理
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found', message: `路由 ${req.url} 不存在` });
});

// 错误处理
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

app.listen(PORT, () => {
  console.log(`🚀 服务器运行在 http://localhost:${PORT}`);
  console.log(`📡 API 端点:`);
  console.log(`   - GET  /api/health`);
  console.log(`   - GET  /api/airports`);
  console.log(`   - GET  /api/flights`);
  console.log(`   - POST /api/flights/search`);
  console.log(`   - GET  /api/bookings`);
  console.log(`   - POST /api/bookings`);
});

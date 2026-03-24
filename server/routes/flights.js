import express from 'express';
import { flightsData } from '../models/data.js';

const router = express.Router();

// 获取所有航班（分页）
router.get('/', (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const start = (pageNum - 1) * limitNum;
  const end = start + limitNum;
  
  const today = new Date().toISOString().split('T')[0];
  const todayFlights = flightsData.filter(f => f.date >= today);
  
  res.json({
    success: true,
    data: todayFlights.slice(start, end),
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: todayFlights.length,
      totalPages: Math.ceil(todayFlights.length / limitNum),
    },
  });
});

// 搜索航班
router.post('/search', (req, res) => {
  const { departure, arrival, date, minPrice, maxPrice, sortBy = 'price' } = req.body;
  
  let results = flightsData.filter(flight => {
    const matchDep = !departure || flight.departure.code === departure;
    const matchArr = !arrival || flight.arrival.code === arrival;
    const matchDate = !date || flight.date === date;
    const matchMinPrice = !minPrice || flight.price >= minPrice;
    const matchMaxPrice = !maxPrice || flight.price <= maxPrice;
    return matchDep && matchArr && matchDate && matchMinPrice && matchMaxPrice;
  });
  
  // 排序
  results.sort((a, b) => {
    switch (sortBy) {
      case 'price':
        return a.price - b.price;
      case 'price_desc':
        return b.price - a.price;
      case 'time':
        return a.departure.time.localeCompare(b.departure.time);
      case 'duration':
        return a.duration.localeCompare(b.duration);
      default:
        return 0;
    }
  });
  
  res.json({
    success: true,
    data: results.slice(0, 50), // 限制返回50条
    total: results.length,
    searchParams: { departure, arrival, date, minPrice, maxPrice, sortBy },
  });
});

// 获取单个航班详情
router.get('/:id', (req, res) => {
  const flight = flightsData.find(f => f.id === req.params.id);
  if (!flight) {
    return res.status(404).json({
      success: false,
      error: 'Not Found',
      message: `航班 ${req.params.id} 不存在`,
    });
  }
  res.json({
    success: true,
    data: flight,
  });
});

// 获取热门航线
router.get('/popular/routes', (req, res) => {
  const routeCount = {};
  
  flightsData.forEach(flight => {
    const key = `${flight.departure.city}-${flight.arrival.city}`;
    if (!routeCount[key]) {
      routeCount[key] = {
        departure: flight.departure,
        arrival: flight.arrival,
        count: 0,
        minPrice: flight.price,
      };
    }
    routeCount[key].count++;
    routeCount[key].minPrice = Math.min(routeCount[key].minPrice, flight.price);
  });
  
  const popularRoutes = Object.values(routeCount)
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
  
  res.json({
    success: true,
    data: popularRoutes,
  });
});

export default router;

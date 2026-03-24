import express from 'express';
import { airports } from '../models/data.js';

const router = express.Router();

// 获取所有机场
router.get('/', (req, res) => {
  res.json({
    success: true,
    data: airports,
    total: airports.length,
  });
});

// 获取单个机场
router.get('/:code', (req, res) => {
  const airport = airports.find(a => a.code === req.params.code);
  if (!airport) {
    return res.status(404).json({
      success: false,
      error: 'Not Found',
      message: `机场代码 ${req.params.code} 不存在`,
    });
  }
  res.json({
    success: true,
    data: airport,
  });
});

export default router;

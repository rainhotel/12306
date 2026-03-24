import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { bookings, flightsData, BookingStatus } from '../models/data.js';

const router = express.Router();

// 获取所有订单
router.get('/', (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  
  let results = bookings;
  
  if (status) {
    results = results.filter(b => b.status === status);
  }
  
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const start = (pageNum - 1) * limitNum;
  const end = start + limitNum;
  
  // 按创建时间倒序
  results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  res.json({
    success: true,
    data: results.slice(start, end),
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: results.length,
      totalPages: Math.ceil(results.length / limitNum),
    },
  });
});

// 获取单个订单
router.get('/:id', (req, res) => {
  const booking = bookings.find(b => b.id === req.params.id);
  if (!booking) {
    return res.status(404).json({
      success: false,
      error: 'Not Found',
      message: `订单 ${req.params.id} 不存在`,
    });
  }
  res.json({
    success: true,
    data: booking,
  });
});

// 创建订单（预订航班）
router.post('/', (req, res) => {
  const { flightId, passengers, contactInfo } = req.body;
  
  // 验证航班存在
  const flight = flightsData.find(f => f.id === flightId);
  if (!flight) {
    return res.status(404).json({
      success: false,
      error: 'Not Found',
      message: '航班不存在',
    });
  }
  
  // 验证乘客信息
  if (!passengers || !Array.isArray(passengers) || passengers.length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Bad Request',
      message: '请提供乘客信息',
    });
  }
  
  // 验证每个乘客的必填字段
  for (const passenger of passengers) {
    if (!passenger.name || !passenger.idCard || !passenger.phone) {
      return res.status(400).json({
        success: false,
        error: 'Bad Request',
        message: '乘客信息不完整，请填写姓名、身份证号和手机号',
      });
    }
  }
  
  // 检查座位数
  if (flight.seats < passengers.length) {
    return res.status(400).json({
      success: false,
      error: 'Bad Request',
      message: `剩余座位不足，当前剩余 ${flight.seats} 个座位`,
    });
  }
  
  // 创建订单
  const booking = {
    id: uuidv4(),
    orderNo: `FL${Date.now()}${Math.floor(Math.random() * 1000)}`,
    flight: {
      id: flight.id,
      flightNumber: flight.flightNumber,
      airline: flight.airline,
      departure: flight.departure,
      arrival: flight.arrival,
      date: flight.date,
      duration: flight.duration,
    },
    passengers: passengers.map(p => ({
      name: p.name,
      idCard: p.idCard.replace(/(\d{6})\d{8}(\d{4})/, '$1********$2'), // 脱敏处理
      phone: p.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2'), // 脱敏处理
      seatNumber: null, // 值机时分配
    })),
    contactInfo: contactInfo || {
      name: passengers[0].name,
      phone: passengers[0].phone,
      email: passengers[0].email || '',
    },
    totalPrice: flight.price * passengers.length,
    status: BookingStatus.PENDING,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(), // 30分钟后过期
  };
  
  // 更新航班座位数
  flight.seats -= passengers.length;
  
  bookings.push(booking);
  
  res.status(201).json({
    success: true,
    data: booking,
    message: '预订成功，请在30分钟内完成支付',
  });
});

// 支付订单
router.post('/:id/pay', (req, res) => {
  const booking = bookings.find(b => b.id === req.params.id);
  
  if (!booking) {
    return res.status(404).json({
      success: false,
      error: 'Not Found',
      message: '订单不存在',
    });
  }
  
  if (booking.status !== BookingStatus.PENDING) {
    return res.status(400).json({
      success: false,
      error: 'Bad Request',
      message: '订单状态不允许支付',
    });
  }
  
  // 检查是否过期
  if (new Date() > new Date(booking.expiresAt)) {
    booking.status = BookingStatus.CANCELLED;
    return res.status(400).json({
      success: false,
      error: 'Bad Request',
      message: '订单已过期，请重新预订',
    });
  }
  
  // 模拟支付成功
  booking.status = BookingStatus.PAID;
  booking.paidAt = new Date().toISOString();
  booking.paymentMethod = req.body.paymentMethod || 'alipay';
  
  // 自动确认
  setTimeout(() => {
    if (booking.status === BookingStatus.PAID) {
      booking.status = BookingStatus.CONFIRMED;
      booking.confirmedAt = new Date().toISOString();
    }
  }, 1000);
  
  res.json({
    success: true,
    data: booking,
    message: '支付成功',
  });
});

// 取消订单
router.post('/:id/cancel', (req, res) => {
  const booking = bookings.find(b => b.id === req.params.id);
  
  if (!booking) {
    return res.status(404).json({
      success: false,
      error: 'Not Found',
      message: '订单不存在',
    });
  }
  
  if (booking.status === BookingStatus.CANCELLED || booking.status === BookingStatus.COMPLETED) {
    return res.status(400).json({
      success: false,
      error: 'Bad Request',
      message: '订单状态不允许取消',
    });
  }
  
  // 恢复座位
  const flight = flightsData.find(f => f.id === booking.flight.id);
  if (flight) {
    flight.seats += booking.passengers.length;
  }
  
  booking.status = BookingStatus.CANCELLED;
  booking.cancelledAt = new Date().toISOString();
  booking.cancelReason = req.body.reason || '用户取消';
  
  res.json({
    success: true,
    data: booking,
    message: '订单已取消',
  });
});

// 获取订单统计
router.get('/stats/summary', (req, res) => {
  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === BookingStatus.PENDING).length,
    paid: bookings.filter(b => b.status === BookingStatus.PAID).length,
    confirmed: bookings.filter(b => b.status === BookingStatus.CONFIRMED).length,
    cancelled: bookings.filter(b => b.status === BookingStatus.CANCELLED).length,
    completed: bookings.filter(b => b.status === BookingStatus.COMPLETED).length,
    totalRevenue: bookings
      .filter(b => b.status === BookingStatus.PAID || b.status === BookingStatus.CONFIRMED)
      .reduce((sum, b) => sum + b.totalPrice, 0),
  };
  
  res.json({
    success: true,
    data: stats,
  });
});

export default router;

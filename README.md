# ✈️ 飞机票预订系统

一个完整的飞机票预订系统，包含前端和后端。

## 项目结构

```
12306/
├── src/                    # 前端源码
│   ├── App.jsx            # 主应用组件
│   ├── main.jsx           # 入口文件
│   ├── index.css          # 样式文件
│   └── data/              # 数据文件
├── server/                 # 后端源码
│   ├── index.js           # 服务入口
│   ├── models/            # 数据模型
│   │   └── data.js        # 模拟数据
│   └── routes/            # API 路由
│       ├── airports.js    # 机场接口
│       ├── flights.js     # 航班接口
│       └── bookings.js    # 订单接口
├── package.json           # 前端依赖
├── vite.config.js         # Vite 配置
└── README.md              # 说明文档
```

## 快速开始

### 1. 安装依赖

```bash
# 安装前端依赖
npm install

# 安装后端依赖
cd server && npm install && cd ..
```

### 2. 启动服务

```bash
# 启动后端服务 (终端1)
cd server && npm start

# 启动前端开发服务器 (终端2)
npm run dev
```

### 3. 访问应用

- 前端: http://localhost:5173
- 后端 API: http://localhost:3001

## API 接口

### 机场

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/airports | 获取所有机场 |
| GET | /api/airports/:code | 获取单个机场 |

### 航班

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/flights | 获取航班列表 |
| POST | /api/flights/search | 搜索航班 |
| GET | /api/flights/:id | 获取航班详情 |
| GET | /api/flights/popular/routes | 获取热门航线 |

### 订单

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/bookings | 获取订单列表 |
| GET | /api/bookings/:id | 获取订单详情 |
| POST | /api/bookings | 创建订单 |
| POST | /api/bookings/:id/pay | 支付订单 |
| POST | /api/bookings/:id/cancel | 取消订单 |
| GET | /api/bookings/stats/summary | 订单统计 |

## 功能特性

### 前端
- 🎨 现代化 UI 设计
- 🔍 航班搜索与筛选
- 📝 在线预订
- 📋 订单管理
- 📱 响应式布局

### 后端
- 🚀 Express.js RESTful API
- 📦 内存数据存储（可扩展为数据库）
- ✅ 完整的订单流程
- 🔒 数据脱敏处理

## 技术栈

### 前端
- React 18
- Vite
- Lucide React (图标)

### 后端
- Node.js
- Express.js
- UUID (订单号生成)

## 扩展建议

1. **数据库**: 集成 MongoDB/MySQL 替代内存存储
2. **认证**: 添加用户登录/JWT 认证
3. **支付**: 对接真实支付网关
4. **缓存**: 添加 Redis 缓存热门航班
5. **日志**: 集成日志系统

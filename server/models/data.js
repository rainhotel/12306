import { v4 as uuidv4 } from 'uuid';

// 机场数据
export const airports = [
  { code: 'PEK', city: '北京', name: '首都国际机场' },
  { code: 'SHA', city: '上海', name: '虹桥国际机场' },
  { code: 'PVG', city: '上海', name: '浦东国际机场' },
  { code: 'CAN', city: '广州', name: '白云国际机场' },
  { code: 'SZX', city: '深圳', name: '宝安国际机场' },
  { code: 'CTU', city: '成都', name: '双流国际机场' },
  { code: 'HGH', city: '杭州', name: '萧山国际机场' },
  { code: 'XIY', city: '西安', name: '咸阳国际机场' },
  { code: 'CKG', city: '重庆', name: '江北国际机场' },
  { code: 'KMG', city: '昆明', name: '长水国际机场' },
  { code: 'WUH', city: '武汉', name: '天河国际机场' },
  { code: 'NKG', city: '南京', name: '禄口国际机场' },
  { code: 'TAO', city: '青岛', name: '胶东国际机场' },
  { code: 'CSX', city: '长沙', name: '黄花国际机场' },
  { code: 'XMN', city: '厦门', name: '高崎国际机场' },
];

// 航空公司数据
export const airlines = [
  { code: 'CA', name: '中国国航', logo: 'CA' },
  { code: 'MU', name: '东方航空', logo: 'MU' },
  { code: 'CZ', name: '南方航空', logo: 'CZ' },
  { code: 'HU', name: '海南航空', logo: 'HU' },
  { code: '3U', name: '四川航空', logo: '3U' },
  { code: 'ZH', name: '深圳航空', logo: 'ZH' },
  { code: 'MF', name: '厦门航空', logo: 'MF' },
  { code: 'FM', name: '上海航空', logo: 'FM' },
  { code: 'SC', name: '山东航空', logo: 'SC' },
  { code: 'EU', name: '成都航空', logo: 'EU' },
];

// 航班号前缀
const flightPrefixes = ['CA', 'MU', 'CZ', 'HU', '3U', 'ZH', 'MF', 'FM', 'SC', 'EU'];

// 生成航班号
const generateFlightNumber = () => {
  const prefix = flightPrefixes[Math.floor(Math.random() * flightPrefixes.length)];
  const number = 1000 + Math.floor(Math.random() * 9000);
  return `${prefix}${number}`;
};

// 计算飞行时长
const calculateDuration = (depTime, arrTime) => {
  const [depH, depM] = depTime.split(':').map(Number);
  const [arrH, arrM] = arrTime.split(':').map(Number);
  let totalMinutes = (arrH * 60 + arrM) - (depH * 60 + depM);
  if (totalMinutes < 0) totalMinutes += 24 * 60;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}小时${minutes}分钟`;
};

// 生成航班数据
const generateFlights = () => {
  const flights = [];
  const today = new Date().toISOString().split('T')[0];
  
  // 生成未来7天的航班
  for (let day = 0; day < 7; day++) {
    const date = new Date();
    date.setDate(date.getDate() + day);
    const dateStr = date.toISOString().split('T')[0];
    
    airports.forEach((dep, i) => {
      airports.forEach((arr, j) => {
        if (i !== j) {
          // 每天每条航线生成2-4个航班
          const flightsPerDay = 2 + Math.floor(Math.random() * 3);
          
          for (let f = 0; f < flightsPerDay; f++) {
            const baseHour = 6 + Math.floor(Math.random() * 14);
            const baseMinute = Math.floor(Math.random() * 60);
            const duration = 1 + Math.floor(Math.random() * 3);
            const arrHour = baseHour + duration;
            const arrMinute = baseMinute + Math.floor(Math.random() * 30);
            
            const depTime = `${String(baseHour).padStart(2, '0')}:${String(baseMinute).padStart(2, '0')}`;
            const arrTime = `${String(arrHour % 24).padStart(2, '0')}:${String(arrMinute % 60).padStart(2, '0')}`;
            
            // 根据距离计算基础价格
            const basePrice = 300 + Math.abs(i - j) * 100 + Math.floor(Math.random() * 500);
            const price = Math.round(basePrice / 10) * 10;
            
            const seats = 5 + Math.floor(Math.random() * 50);
            const airline = airlines[Math.floor(Math.random() * airlines.length)];
            
            flights.push({
              id: uuidv4(),
              flightNumber: generateFlightNumber(),
              airline: airline,
              departure: {
                code: dep.code,
                city: dep.city,
                airport: dep.name,
                time: depTime,
              },
              arrival: {
                code: arr.code,
                city: arr.city,
                airport: arr.name,
                time: arrTime,
              },
              duration: calculateDuration(depTime, arrTime),
              price: price,
              originalPrice: price + Math.floor(Math.random() * 200),
              seats: seats,
              date: dateStr,
              aircraft: ['波音737', '空客A320', '波音787', '空客A350'][Math.floor(Math.random() * 4)],
              meal: Math.random() > 0.3,
              wifi: Math.random() > 0.5,
            });
          }
        }
      });
    });
  }
  
  return flights;
};

// 初始化航班数据
export const flightsData = generateFlights();

// 订单存储（内存存储，生产环境应使用数据库）
export const bookings = [];

// 订单状态
export const BookingStatus = {
  PENDING: 'pending',      // 待支付
  PAID: 'paid',           // 已支付
  CONFIRMED: 'confirmed', // 已确认
  CANCELLED: 'cancelled', // 已取消
  COMPLETED: 'completed', // 已完成
};

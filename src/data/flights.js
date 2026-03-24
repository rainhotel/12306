// 模拟航班数据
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
];

export const airlines = [
  { code: 'CA', name: '中国国航' },
  { code: 'MU', name: '东方航空' },
  { code: 'CZ', name: '南方航空' },
  { code: 'HU', name: '海南航空' },
  { code: '3U', name: '四川航空' },
  { code: 'ZH', name: '深圳航空' },
  { code: 'MF', name: '厦门航空' },
  { code: 'FM', name: '上海航空' },
];

// 生成随机航班
const generateFlights = () => {
  const flights = [];
  const flightNumbers = ['CA1234', 'MU5678', 'CZ9012', 'HU3456', '3U7890', 'ZH2345', 'MF6789', 'FM0123'];
  
  airports.forEach((dep, i) => {
    airports.forEach((arr, j) => {
      if (i !== j) {
        const baseHour = 6 + Math.floor(Math.random() * 14);
        const baseMinute = Math.floor(Math.random() * 60);
        const duration = 1 + Math.floor(Math.random() * 3);
        const arrHour = baseHour + duration;
        const arrMinute = baseMinute + Math.floor(Math.random() * 30);
        
        const price = 300 + Math.floor(Math.random() * 1500);
        const seats = 5 + Math.floor(Math.random() * 50);
        
        flights.push({
          id: `${dep.code}-${arr.code}-${Date.now()}-${Math.random()}`,
          flightNumber: flightNumbers[Math.floor(Math.random() * flightNumbers.length)],
          airline: airlines[Math.floor(Math.random() * airlines.length)],
          departure: {
            code: dep.code,
            city: dep.city,
            airport: dep.name,
            time: `${String(baseHour).padStart(2, '0')}:${String(baseMinute).padStart(2, '0')}`,
          },
          arrival: {
            code: arr.code,
            city: arr.city,
            airport: arr.name,
            time: `${String(arrHour % 24).padStart(2, '0')}:${String(arrMinute % 60).padStart(2, '0')}`,
          },
          duration: `${duration}小时${Math.floor(Math.random() * 60)}分钟`,
          price: price,
          seats: seats,
          date: new Date().toISOString().split('T')[0],
        });
      }
    });
  });
  
  return flights;
};

export const flightsData = generateFlights();

// 搜索航班
export const searchFlights = (departure, arrival, date) => {
  return flightsData.filter(flight => {
    const matchDep = !departure || flight.departure.code === departure;
    const matchArr = !arrival || flight.arrival.code === arrival;
    return matchDep && matchArr;
  }).slice(0, 10); // 限制返回10条结果
};

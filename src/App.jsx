import { useState, useEffect } from 'react';
import { Plane, Search, Check, Loader2 } from 'lucide-react';

const API_BASE = 'http://localhost:3001/api';

// 航班卡片组件
const FlightCard = ({ flight, onBook }) => {
  return (
    <div className="flight-card">
      <div className="flight-info departure">
        <div className="flight-time">{flight.departure.time}</div>
        <div className="flight-city">{flight.departure.city}</div>
        <div className="flight-airport">{flight.departure.airport}</div>
      </div>
      
      <div className="flight-duration">
        <div className="duration-line">
          <Plane size={16} />
        </div>
        <div className="duration-time">{flight.duration}</div>
        <div className="flight-number">{flight.flightNumber}</div>
      </div>
      
      <div className="flight-info arrival">
        <div className="flight-time">{flight.arrival.time}</div>
        <div className="flight-city">{flight.arrival.city}</div>
        <div className="flight-airport">{flight.arrival.airport}</div>
      </div>
      
      <div className="flight-price-section">
        <div className="price">
          ¥{flight.price}
          <span>/人</span>
        </div>
        <button className="book-btn" onClick={() => onBook(flight)}>
          预订
        </button>
        <div className="seats-left">剩余{flight.seats}座</div>
      </div>
    </div>
  );
};

// 预订弹窗组件
const BookingModal = ({ flight, onClose, onConfirm, loading }) => {
  const [passenger, setPassenger] = useState({
    name: '',
    idCard: '',
    phone: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (passenger.name && passenger.idCard && passenger.phone) {
      onConfirm(flight, [passenger]);
      setSubmitted(true);
    }
  };

  if (submitted && !loading) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          <div className="success-message">
            <div className="success-icon">
              <Check />
            </div>
            <h3>预订成功！</h3>
            <p>您的航班 {flight.flightNumber} 已预订成功</p>
            <p>出发：{flight.departure.city} → 到达：{flight.arrival.city}</p>
            <p style={{ marginTop: '10px', color: '#ff6b6b', fontWeight: 'bold' }}>
              总价：¥{flight.price}
            </p>
            <button 
              className="confirm-btn" 
              style={{ marginTop: '20px', width: '100%' }}
              onClick={onClose}
            >
              确定
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2>预订航班</h2>
        <div style={{ 
          background: '#f5f5f5', 
          padding: '15px', 
          borderRadius: '10px', 
          marginBottom: '20px' 
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span>{flight.departure.city} → {flight.arrival.city}</span>
            <span style={{ fontWeight: 'bold', color: '#ff6b6b' }}>¥{flight.price}</span>
          </div>
          <div style={{ fontSize: '0.9rem', color: '#666' }}>
            {flight.flightNumber} | {flight.departure.time} - {flight.arrival.time}
          </div>
        </div>
        
        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>乘客姓名</label>
            <input
              type="text"
              placeholder="请输入姓名"
              value={passenger.name}
              onChange={e => setPassenger({ ...passenger, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>身份证号</label>
            <input
              type="text"
              placeholder="请输入身份证号"
              value={passenger.idCard}
              onChange={e => setPassenger({ ...passenger, idCard: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>联系电话</label>
            <input
              type="tel"
              placeholder="请输入手机号"
              value={passenger.phone}
              onChange={e => setPassenger({ ...passenger, phone: e.target.value })}
              required
            />
          </div>
          <div className="modal-actions">
            <button type="button" className="cancel-btn" onClick={onClose} disabled={loading}>
              取消
            </button>
            <button type="submit" className="confirm-btn" disabled={loading}>
              {loading ? '处理中...' : '确认预订'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// 我的订单组件
const MyBookings = ({ bookings, loading }) => {
  if (loading) {
    return (
      <div className="my-bookings">
        <h2>我的订单</h2>
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <Loader2 className="spin" size={24} />
          <p>加载中...</p>
        </div>
      </div>
    );
  }

  if (!bookings || bookings.length === 0) {
    return null;
  }

  const statusMap = {
    pending: { text: '待支付', class: 'pending' },
    paid: { text: '已支付', class: 'confirmed' },
    confirmed: { text: '已确认', class: 'confirmed' },
    cancelled: { text: '已取消', class: 'pending' },
    completed: { text: '已完成', class: 'confirmed' },
  };

  return (
    <div className="my-bookings">
      <h2>我的订单</h2>
      <div className="booking-list">
        {bookings.map((booking) => (
          <div key={booking.id} className="booking-card">
            <div className="booking-info">
              <div className="booking-route">
                {booking.flight.departure.city} → {booking.flight.arrival.city}
              </div>
              <div className="booking-date">
                {booking.flight.flightNumber} | {booking.flight.departure.time} - {booking.flight.arrival.time}
              </div>
              <div className="booking-passenger">
                订单号：{booking.orderNo} | ¥{booking.totalPrice}
              </div>
            </div>
            <span className={`booking-status ${statusMap[booking.status]?.class || ''}`}>
              {statusMap[booking.status]?.text || booking.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// 主应用组件
function App() {
  const [airports, setAirports] = useState([]);
  const [searchParams, setSearchParams] = useState({
    departure: '',
    arrival: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [flights, setFlights] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState(null);

  // 加载机场数据
  useEffect(() => {
    const fetchAirports = async () => {
      try {
        const response = await fetch(`${API_BASE}/airports`);
        const data = await response.json();
        if (data.success) {
          setAirports(data.data);
        }
      } catch (err) {
        console.error('加载机场数据失败:', err);
        // 使用本地数据作为后备
        setAirports([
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
        ]);
      }
    };
    fetchAirports();
  }, []);

  // 加载订单
  const fetchBookings = async () => {
    try {
      const response = await fetch(`${API_BASE}/bookings`);
      const data = await response.json();
      if (data.success) {
        setBookings(data.data);
      }
    } catch (err) {
      console.error('加载订单失败:', err);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    setSearchLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE}/flights/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          departure: searchParams.departure,
          arrival: searchParams.arrival,
          date: searchParams.date,
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setFlights(data.data);
      } else {
        setError(data.message || '搜索失败');
        setFlights([]);
      }
    } catch (err) {
      console.error('搜索航班失败:', err);
      setError('无法连接到服务器，请确保后端服务已启动');
      setFlights([]);
    } finally {
      setSearchLoading(false);
      setHasSearched(true);
    }
  };

  const handleBook = (flight) => {
    setSelectedFlight(flight);
  };

  const handleConfirmBooking = async (flight, passengers) => {
    setLoading(true);
    
    try {
      const response = await fetch(`${API_BASE}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          flightId: flight.id,
          passengers: passengers,
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        // 刷新订单列表
        fetchBookings();
        // 更新航班座位数
        setFlights(prev => prev.map(f => 
          f.id === flight.id ? { ...f, seats: f.seats - passengers.length } : f
        ));
      } else {
        alert(data.message || '预订失败');
      }
    } catch (err) {
      console.error('预订失败:', err);
      alert('预订失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <header className="header">
        <h1>✈️ 飞机票预订系统</h1>
        <p>便捷出行，从这里开始</p>
      </header>

      <div className="search-panel">
        <div className="search-tabs">
          <button className="tab active">
            <Plane size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            单程
          </button>
          <button className="tab">
            往返
          </button>
        </div>

        <form className="search-form" onSubmit={handleSearch}>
          <div className="form-group">
            <label>出发城市</label>
            <select
              value={searchParams.departure}
              onChange={e => setSearchParams({ ...searchParams, departure: e.target.value })}
            >
              <option value="">选择出发城市</option>
              {airports.map(airport => (
                <option key={airport.code} value={airport.code}>
                  {airport.city} - {airport.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>到达城市</label>
            <select
              value={searchParams.arrival}
              onChange={e => setSearchParams({ ...searchParams, arrival: e.target.value })}
            >
              <option value="">选择到达城市</option>
              {airports.map(airport => (
                <option key={airport.code} value={airport.code}>
                  {airport.city} - {airport.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>出发日期</label>
            <input
              type="date"
              value={searchParams.date}
              onChange={e => setSearchParams({ ...searchParams, date: e.target.value })}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          <button type="submit" className="search-btn" disabled={searchLoading}>
            {searchLoading ? (
              <Loader2 size={18} style={{ marginRight: '8px', animation: 'spin 1s linear infinite' }} />
            ) : (
              <Search size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            )}
            {searchLoading ? '搜索中...' : '搜索航班'}
          </button>
        </form>
      </div>

      {error && (
        <div style={{ 
          background: '#fff3cd', 
          color: '#856404', 
          padding: '15px 20px', 
          borderRadius: '10px', 
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          ⚠️ {error}
        </div>
      )}

      {hasSearched && (
        <div className="flight-list">
          {flights.length > 0 ? (
            flights.map(flight => (
              <FlightCard
                key={flight.id}
                flight={flight}
                onBook={handleBook}
              />
            ))
          ) : (
            <div className="no-flights">
              <Plane />
              <p>未找到符合条件的航班</p>
              <p style={{ fontSize: '0.9rem', marginTop: '10px' }}>请尝试其他出发地或目的地</p>
            </div>
          )}
        </div>
      )}

      <MyBookings bookings={bookings} />

      {selectedFlight && (
        <BookingModal
          flight={selectedFlight}
          onClose={() => setSelectedFlight(null)}
          onConfirm={handleConfirmBooking}
          loading={loading}
        />
      )}
    </div>
  );
}

export default App;

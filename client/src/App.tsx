import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Home from './pages/Home';
import Login from './features/auth/Login';
import Signup from './features/auth/Signup';
import HostDashboard from './features/host/HostDashboard';
import CaravanForm from './features/caravans/CaravanForm';
import CaravanList from './features/caravans/CaravanList';
import CaravanDetail from './features/caravans/CaravanDetail';
import MyTrips from './features/bookings/MyTrips';
import MyPage from './features/users/MyPage';
import NoticeDetail from './pages/NoticeDetail';
import AdminDashboard from './features/admin/AdminDashboard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/host/dashboard" element={<HostDashboard />} />
          <Route path="/host/caravans/new" element={<CaravanForm />} />
          <Route path="/host/caravans/:id/edit" element={<CaravanForm />} />
          <Route path="/caravans" element={<CaravanList />} />
          <Route path="/caravans/:id" element={<CaravanDetail />} />
          <Route path="/trips" element={<MyTrips />} />
          <Route path="/mypage" element={<MyPage />} />
          <Route path="/notices/:id" element={<NoticeDetail />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

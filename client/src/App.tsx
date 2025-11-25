import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import HostDashboard from './pages/HostDashboard';
import CaravanForm from './pages/CaravanForm';
import CaravanList from './pages/CaravanList';
import CaravanDetail from './pages/CaravanDetail';
import MyTrips from './pages/MyTrips';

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
          <Route path="/caravans" element={<CaravanList />} />
          <Route path="/caravans/:id" element={<CaravanDetail />} />
          <Route path="/trips" element={<MyTrips />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

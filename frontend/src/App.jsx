import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ChatBot from './components/ChatBot';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Caretakers from './pages/Caretakers';
import CaretakerDetail from './pages/CaretakerDetail';
import Institutes from './pages/Institutes';
import Dashboard from './pages/Dashboard';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="container" style={{ paddingTop: 40 }}>Loading...</div>;
  return user ? children : <Navigate to="/login" />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/caretakers" element={<Caretakers />} />
          <Route path="/caretakers/:id" element={<CaretakerDetail />} />
          <Route path="/institutes" element={<Institutes />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        </Routes>
        <ChatBot />
        <footer className="footer">
          © 2026 CareScout — Smart Daycare, SchoolScout & Caretaker Platform (Lahore)
        </footer>
      </BrowserRouter>
    </AuthProvider>
  );
}

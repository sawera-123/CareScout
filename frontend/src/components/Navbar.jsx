import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <div className="brand-badge"><ShieldCheck size={20} /></div>
          Care<span>Scout</span>
        </Link>
        <nav className="nav-links">
          <Link to="/caretakers" className={pathname.startsWith('/caretakers') ? 'active' : ''}>Find Caretakers</Link>
          <Link to="/institutes" className={pathname.startsWith('/institutes') ? 'active' : ''}>Schools & Daycares</Link>
          <a href="/#how-it-works">How It Works</a>
          {user ? (
            <>
              <Link to="/dashboard" className="btn btn-outline">Dashboard ({user.role})</Link>
              <button onClick={() => { logout(); navigate('/'); }} className="btn btn-primary">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline">Login</Link>
              <Link to="/register" className="btn btn-primary">Register Free</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

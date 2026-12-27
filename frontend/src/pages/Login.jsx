import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="container" style={{ maxWidth: 440, paddingTop: 48 }}>
      <div className="card">
        <h2 style={{ marginBottom: 6 }}>Welcome Back</h2>
        <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 16 }}>Log in to your CareScout dashboard.</p>
        {error && <div className="error-box" style={{ marginBottom: 12 }}>{error}</div>}
        <form onSubmit={handleSubmit} className="form-stack">
          <div><label>Email</label><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div style={{ position: 'relative' }}>
            <label>Password</label>
            <input type={showPass ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              style={{ position: 'absolute', right: 10, top: 32, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}
            >
              {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <button type="submit" className="btn btn-primary">Login</button>
        </form>
        <p style={{ marginTop: 14, fontSize: 14 }}>New to CareScout? <Link to="/register">Create account</Link></p>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '', email: '', phone: '', address: '', city: 'Lahore', area: '',
    role: 'customer', password: '', confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match');
    try {
      setSubmitting(true);
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Ensure backend is running on port 5000.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 500, paddingTop: 40 }}>
      <div className="card">
        <h2 style={{ marginBottom: 6 }}>Create CareScout Account</h2>
        <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 16 }}>
          Join as a Parent, Caretaker, or School/Daycare Institute.
        </p>
        {error && <div className="error-box" style={{ marginBottom: 12 }}>{error}</div>}
        <form onSubmit={handleSubmit} className="form-stack">
          <div><label>Full Name / Institute Name</label><input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></div>
          <div><label>Email</label><input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div><label>Phone Number</label><input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div><label>Address in Lahore</label><input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <div>
            <label>Account Type</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="customer">Customer / Parent</option>
              <option value="caretaker">Caretaker</option>
              <option value="institute">School / Daycare Institute</option>
            </select>
          </div>
          <div><label>Password</label><input type="password" minLength={6} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
          <div><label>Confirm Password</label><input type="password" minLength={6} required value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} /></div>
          <button type="submit" disabled={submitting} className="btn btn-primary">
            {submitting ? 'Creating Account...' : 'Sign Up Free'}
          </button>
        </form>
        <p style={{ marginTop: 14, fontSize: 14 }}>Already registered? <Link to="/login">Log in</Link></p>
      </div>
    </div>
  );
}

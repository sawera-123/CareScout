import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldCheck, Star, MapPin, Sparkles } from 'lucide-react';
import api from '../services/api';

const FALLBACK_AVATAR = 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80';

export default function Caretakers() {
  const location = useLocation();
  const initialQ = new URLSearchParams(location.search).get('q') || '';
  const [caretakers, setCaretakers] = useState([]);
  const [q, setQ] = useState(initialQ);
  const [smartMode, setSmartMode] = useState(false);

  const load = async () => {
    setSmartMode(false);
    const { data } = await api.get(`/caretakers${q ? `?q=${encodeURIComponent(q)}` : ''}`);
    setCaretakers(data.caretakers || []);
  };

  const handleSmartSearch = async () => {
    if (!q.trim()) return load();
    setSmartMode(true);
    const { data } = await api.post('/community/smart-search', { query: q });
    setCaretakers(data.results || []);
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="container" style={{ paddingTop: 32 }}>
      <h1 style={{ fontSize: 32, marginBottom: 6 }}>Verified Caretakers in Lahore ({caretakers.length})</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 20 }}>
        Book individual services or complete care packages with transparent pricing.
      </p>
      <div style={{ display: 'flex', gap: 10, marginBottom: 24, maxWidth: 680, flexWrap: 'wrap' }}>
        <input
          style={{ flex: 1, minWidth: 240 }}
          placeholder="Search by name, area, or try 'cooking and childcare in DHA'..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button className="btn btn-primary" onClick={load}>Search</button>
        <button className="btn btn-outline" onClick={handleSmartSearch}>
          <Sparkles size={15} /> Smart Match
        </button>
      </div>
      {smartMode && (
        <p style={{ fontSize: 13, color: 'var(--blue-dark)', marginBottom: 14 }}>
          Showing AI Smart Match results.
        </p>
      )}
      <div className="grid-3">
        {caretakers.map((c) => (
          <div className="card card-media" key={c._id}>
            <img
              src={c.photoUrl || c.user?.profilePicture || FALLBACK_AVATAR}
              alt={c.user?.fullName}
              style={{ height: 220 }}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = FALLBACK_AVATAR;
              }}
            />
            <div className="card-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>{c.user?.fullName}</h3>
                <span className="badge badge-verified">
                  <ShieldCheck size={12} /> Verified
                </span>
              </div>
              <p style={{ color: 'var(--muted)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                <MapPin size={13} /> {c.area}, {c.city} &nbsp;•&nbsp;{' '}
                <Star size={13} fill="#f59e0b" color="#f59e0b" /> {c.averageRating} ({c.totalReviews})
              </p>
              <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 8 }}>{c.bio}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                {c.services?.slice(0, 3).map((s) => (
                  <span className="badge" key={s._id}>{s.name}</span>
                ))}
              </div>
              <Link to={`/caretakers/${c._id}`} className="btn btn-primary" style={{ marginTop: 'auto', paddingTop: 10 }}>
                View Profile & Book
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
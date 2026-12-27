import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShieldCheck, School, Calculator, Star, CheckCircle2, Users } from 'lucide-react';

export default function Home() {
  const [tab, setTab] = useState('caretakers');
  const [area, setArea] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const target = tab === 'caretakers' ? '/caretakers' : '/institutes';
    navigate(`${target}${area ? `?q=${encodeURIComponent(area)}` : ''}`);
  };

  return (
    <div>
      <section className="hero-wrap">
        <div className="container hero-grid">
          <div>
            <div className="hero-pill">
              <Star size={14} fill="#fff" /> Voted #1 Family & Childcare Platform in Lahore
            </div>
            <h1>Trusted Caretakers, Daycares & Schools for Your Little Ones</h1>
            <p>
              Instantly discover, compare, and book verified childcare professionals, household helpers,
              and 30+ top early-education schools across Lahore with transparent pricing.
            </p>
            <form onSubmit={handleSearch} className="search-box">
              <div className="search-tabs">
                <button
                  type="button"
                  className={`search-tab ${tab === 'caretakers' ? 'active' : ''}`}
                  onClick={() => setTab('caretakers')}
                >
                  Find Caretakers
                </button>
                <button
                  type="button"
                  className={`search-tab ${tab === 'institutes' ? 'active' : ''}`}
                  onClick={() => setTab('institutes')}
                >
                  Schools & Daycares
                </button>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <input
                  placeholder="Select Area in Lahore (e.g., DHA, Gulberg, Johar Town)..."
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                />
                <button type="submit" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>
                  <Search size={16} /> Search Providers
                </button>
              </div>
            </form>
            <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 14, marginBottom: 0 }}>
              Trusted by 12,000+ Lahore Parents • 100% Verified • AI Smart Search Chatbot Included
            </p>
          </div>
          <div>
            <img
              className="hero-img"
              src="https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=900&q=80"
              alt="Smiling teacher and child learning together"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src =
                  'https://images.unsplash.com/photo-1588072432836-e10032774350?auto=format&fit=crop&w=900&q=80';
              }}
            />
          </div>
        </div>
      </section>

      <section className="container" style={{ marginTop: 32 }}>
        <div className="grid-4">
          <div className="card" style={{ textAlign: 'center' }}>
            <h2 style={{ color: 'var(--blue)' }}>30+</h2>
            <p style={{ color: 'var(--muted)' }}>Lahore Schools & Daycares</p>
          </div>
          <div className="card" style={{ textAlign: 'center' }}>
            <h2 style={{ color: 'var(--blue)' }}>20+</h2>
            <p style={{ color: 'var(--muted)' }}>Verified Caretakers</p>
          </div>
          <div className="card" style={{ textAlign: 'center' }}>
            <h2 style={{ color: 'var(--blue)' }}>15%</h2>
            <p style={{ color: 'var(--muted)' }}>Transparent Commission</p>
          </div>
          <div className="card" style={{ textAlign: 'center' }}>
            <h2 style={{ color: 'var(--blue)' }}>Free</h2>
            <p style={{ color: 'var(--muted)' }}>Public School Search</p>
          </div>
        </div>
      </section>

      <section className="container" style={{ marginTop: 48 }}>
        <h2 style={{ textAlign: 'center', fontSize: 30, marginBottom: 8 }}>Everything Your Family Needs</h2>
        <p style={{ textAlign: 'center', color: 'var(--muted)', marginBottom: 28 }}>
          Connecting Lahore parents with vetted caretakers, schools, and daycares.
        </p>
        <div className="grid-3">
          <div className="card card-media">
            <img
              src="https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=600&q=80"
              alt="Verified childcare"
            />
            <div className="card-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <ShieldCheck size={20} color="#2563eb" />
                <h3>Verified Childcare & Caretakers</h3>
              </div>
              <p style={{ color: 'var(--muted)', fontSize: 14 }}>
                Vetted nannies, babysitters, and household helpers with CNIC & document verification by platform admins.
              </p>
              <Link to="/caretakers" className="btn btn-outline" style={{ marginTop: 'auto', paddingTop: 10 }}>
                Browse 20 Caretakers
              </Link>
            </div>
          </div>

          <div className="card card-media">
            <img
              src="https://images.unsplash.com/photo-1588072432836-e10032774350?auto=format&fit=crop&w=600&q=80"
              alt="Free Daycare Search"
            />
            <div className="card-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <School size={20} color="#2563eb" />
                <h3>Free Daycare & School Scout</h3>
              </div>
              <p style={{ color: 'var(--muted)', fontSize: 14 }}>
                Compare 30+ Lahore preschools and daycares by monthly fees, CCTV facilities, Montessori, and reviews.
              </p>
              <Link to="/institutes" className="btn btn-outline" style={{ marginTop: 'auto', paddingTop: 10 }}>
                Explore 30 Schools
              </Link>
            </div>
          </div>

          <div className="card card-media">
            <img
              src="https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=600&q=80"
              alt="Transparent Pricing"
            />
            <div className="card-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <Calculator size={20} color="#2563eb" />
                <h3>Transparent Package Pricing</h3>
              </div>
              <p style={{ color: 'var(--muted)', fontSize: 14 }}>
                Pay only for what you select. Clear breakdown of hourly, daily, weekly, or monthly rates before booking.
              </p>
              <Link to="/register" className="btn btn-primary" style={{ marginTop: 'auto', paddingTop: 10 }}>
                Create Free Account
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="container" style={{ marginTop: 64 }}>
        <div className="card" style={{ background: 'var(--sidebar)', color: '#fff', padding: 36, textAlign: 'center' }}>
          <h2 style={{ marginBottom: 10 }}>How CareScout Works</h2>
          <p style={{ color: '#bfdbfe', maxWidth: 680, margin: '0 auto 24px' }}>
            1. Search 30+ Lahore schools & 20+ verified caretakers for free &nbsp;•&nbsp;
            2. Ask our floating AI Chatbot about fees & facilities &nbsp;•&nbsp;
            3. Compare & book with live 15% commission snapshot &nbsp;•&nbsp;
            4. Manage everything in your interactive dashboard.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-primary">
              <CheckCircle2 size={16} /> Get Started Free
            </Link>
            <Link to="/institutes" className="btn btn-outline">
              <Users size={16} /> Compare Lahore Schools
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Star, ArrowLeft, Package } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const FALLBACK_AVATAR = 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80';

export default function CaretakerDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [caretaker, setCaretaker] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [selectedServiceIds, setSelectedServiceIds] = useState([]);
  const [duration, setDuration] = useState('daily');
  const [bookingDate, setBookingDate] = useState('2026-12-30');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('13:00');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    api.get(`/caretakers/${id}`).then(({ data }) => {
      setCaretaker(data.caretaker);
      if (data.caretaker?.services?.length) {
        setSelectedServiceIds(data.caretaker.services.slice(0, 2).map((s) => s._id));
      }
    });
    api.get(`/community/reviews/caretaker/${id}`).then(({ data }) => setReviews(data.reviews || []));
  }, [id]);

  const toggleService = (sid) => {
    setSelectedServiceIds((prev) => (prev.includes(sid) ? prev.filter((x) => x !== sid) : [...prev, sid]));
  };

  if (!caretaker) return <div className="container" style={{ paddingTop: 32 }}>Loading profile...</div>;

  const chosenServices = caretaker.services.filter((s) => selectedServiceIds.includes(s._id));
  const baseEstimate = chosenServices.reduce(
    (sum, s) => sum + (s.pricing?.[duration]?.enabled ? s.pricing[duration].price : 0),
    0
  );
  const commissionEst = Math.round(baseEstimate * 0.15);

  const handleBook = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    if (!user) return navigate('/login');
    try {
      const { data } = await api.post('/bookings', {
        caretakerId: id,
        bookingType: selectedServiceIds.length > 1 ? 'multiple' : 'individual',
        serviceIds: selectedServiceIds,
        duration,
        bookingDate,
        startTime,
        endTime,
        paymentMethod,
      });
      setMsg(
        `Confirmed! Base: Rs. ${data.booking.baseAmount} + Commission (${data.booking.commissionPercentUsed}%): Rs. ${data.booking.commissionAmount} = Total: Rs. ${data.booking.finalAmount} PKR`
      );
    } catch (error) {
      setErr(error.response?.data?.message || 'Booking failed');
    }
  };

  return (
    <div className="container" style={{ paddingTop: 28 }}>
      <h1 style={{ fontSize: 28, marginBottom: 4 }}>Caretaker Detail - {caretaker.user?.fullName}</h1>
      <Link to="/caretakers" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 20, fontSize: 14 }}>
        <ArrowLeft size={15} /> Back to Search
      </Link>

      <div style={{ display: 'grid', gridTemplateColumns: '1.45fr 0.85fr', gap: 24, alignItems: 'start' }}>
        <div className="form-stack">
          <div className="card" style={{ display: 'flex', gap: 22, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ textAlign: 'center' }}>
              <img
                className="avatar-lg"
                src={caretaker.photoUrl || caretaker.user?.profilePicture || FALLBACK_AVATAR}
                alt={caretaker.user?.fullName}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = FALLBACK_AVATAR;
                }}
              />
              <div style={{ marginTop: -14 }}>
                <span className="badge badge-verified"><ShieldCheck size={12} /> Verified Provider</span>
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 220 }}>
              <h2 style={{ fontSize: 26 }}>{caretaker.user?.fullName}</h2>
              <p style={{ color: 'var(--navy)', fontWeight: 500, fontSize: 14, marginTop: 2 }}>
                Senior Childcare & Household Caretaker • {caretaker.area}, {caretaker.city}
              </p>
              <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 6 }}>
                <Star size={13} fill="#f59e0b" color="#f59e0b" /> <strong>{caretaker.averageRating}</strong> ({caretaker.totalReviews} reviews) • {caretaker.totalExperienceYears}+ Years Experience • 100% Background Checked • CNIC Verified
              </p>
              <p style={{ marginTop: 10, fontSize: 14, color: 'var(--muted)' }}>{caretaker.bio}</p>
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: 12 }}>Services & Dynamic Rates</h3>
            <table>
              <thead>
                <tr><th>Service</th><th>Rates</th></tr>
              </thead>
              <tbody>
                {caretaker.services?.map((s) => (
                  <tr key={s._id}>
                    <td>
                      <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', cursor: 'pointer', fontWeight: 400, marginBottom: 0 }}>
                        <input
                          type="checkbox"
                          style={{ width: 'auto', marginTop: 4 }}
                          checked={selectedServiceIds.includes(s._id)}
                          onChange={() => toggleService(s._id)}
                        />
                        <div>
                          <strong>{s.name}</strong>
                          <div style={{ fontSize: 12, color: 'var(--muted)' }}>{s.description}</div>
                        </div>
                      </label>
                    </td>
                    <td style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {['hourly', 'daily', 'weekly', 'monthly']
                        .filter((d) => s.pricing?.[d]?.enabled)
                        .map((d) => `Rs. ${s.pricing[d].price.toLocaleString()}/${d === 'hourly' ? 'hr' : d === 'daily' ? 'day' : d === 'weekly' ? 'wk' : 'mo'}`)
                        .join('  ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {caretaker.packages?.length > 0 && (
              <div style={{ marginTop: 22 }}>
                <h3 style={{ marginBottom: 10 }}>Complete Care Packages</h3>
                {caretaker.packages.map((p) => (
                  <div
                    key={p._id}
                    style={{
                      padding: 14,
                      border: '1px solid var(--border)',
                      borderRadius: 10,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 8,
                    }}
                  >
                    <div>
                      <strong><Package size={14} style={{ verticalAlign: 'middle' }} /> {p.name}</strong>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{p.description}</div>
                    </div>
                    <strong style={{ fontSize: 13, color: 'var(--blue-dark)' }}>
                      Rs. {p.pricing?.daily?.price?.toLocaleString()}/day &nbsp; Rs. {p.pricing?.weekly?.price?.toLocaleString()}/wk
                    </strong>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card" style={{ position: 'sticky', top: 88 }}>
          <h3 style={{ marginBottom: 14 }}>Book {caretaker.user?.fullName}</h3>
          {msg && <div className="success-box" style={{ marginBottom: 12 }}>{msg}</div>}
          {err && <div className="error-box" style={{ marginBottom: 12 }}>{err}</div>}
          <form onSubmit={handleBook} className="form-stack">
            <div>
              <label>Select Duration</label>
              <select value={duration} onChange={(e) => setDuration(e.target.value)}>
                <option value="hourly">Hourly Care</option>
                <option value="daily">Daily Care</option>
                <option value="weekly">Weekly Care</option>
                <option value="monthly">Monthly Care</option>
              </select>
            </div>
            <div>
              <label>Date</label>
              <input type="date" required value={bookingDate} onChange={(e) => setBookingDate(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <div style={{ flex: 1 }}>
                <label>Start Time</label>
                <input type="time" required value={startTime} onChange={(e) => setStartTime(e.target.value)} />
              </div>
              <div style={{ flex: 1 }}>
                <label>End Time</label>
                <input type="time" required value={endTime} onChange={(e) => setEndTime(e.target.value)} />
              </div>
            </div>
            <div style={{ background: 'var(--blue-soft)', padding: 14, borderRadius: 10, fontSize: 13 }}>
              <strong style={{ display: 'block', marginBottom: 6 }}>Selected Services</strong>
              {chosenServices.map((s) => (
                <div key={s._id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                  <span>{s.name}</span>
                  <span>Rs. {(s.pricing?.[duration]?.price || 0).toLocaleString()}</span>
                </div>
              ))}
              <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '8px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Subtotal (Base Price):</span><strong>Rs. {baseEstimate.toLocaleString()}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 3 }}>
                <span>Platform Commission (15%):</span><span>Rs. {commissionEst.toLocaleString()}</span>
              </div>
              <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '8px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, color: 'var(--blue-dark)' }}>
                <strong>Total Payable:</strong><strong>Rs. {(baseEstimate + commissionEst).toLocaleString()} PKR</strong>
              </div>
            </div>
            <div>
              <label>Payment Method</label>
              <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                <option value="cash">Cash on Service / Sandbox Payment</option>
                <option value="jazzcash_sandbox">JazzCash (Sandbox Mode)</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ padding: 12 }}>
              Confirm & Request Booking
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
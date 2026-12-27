import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard, Calendar, ShieldCheck, Users, DollarSign, Bell,
  Upload, FileText, X, AlertCircle, Building2, PlusCircle, Search, School,
  UserCheck, Star, Wallet, Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const BACKEND_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');
const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function Dashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [bookings, setBookings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [overview, setOverview] = useState(null);
  const [verifications, setVerifications] = useState({ caretakers: [], institutes: [] });
  const [allUsers, setAllUsers] = useState([]);
  const [commissionInput, setCommissionInput] = useState(15);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  // Quick pricing calculator (Customer)
  const [calcBase, setCalcBase] = useState(2000);

  // Caretaker state
  const [myCaretaker, setMyCaretaker] = useState(null);
  const [ctReviews, setCtReviews] = useState([]);
  const [ctProfileForm, setCtProfileForm] = useState({
    bio: '',
    area: '',
    totalExperienceYears: 0,
    skillsText: '',
    categories: ['childcare'],
    availabilityDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    startTime: '09:00',
    endTime: '18:00',
    availabilityType: 'full-day',
  });
  const [cnicNumber, setCnicNumber] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [docType, setDocType] = useState('cnic_front');
  const [docFile, setDocFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [newSvc, setNewSvc] = useState({
    name: '',
    category: 'childcare',
    hourlyPrice: 400,
    dailyPrice: 1500,
    weeklyPrice: 8000,
    monthlyPrice: 25000,
  });

  // Institute state
  const [instForm, setInstForm] = useState({
    instituteName: '', instituteType: 'daycare', area: '', address: '',
    minFee: 15000, maxFee: 25000, openingHours: '8:00 AM - 3:00 PM',
    description: '', facilitiesText: 'CCTV Surveillance, Indoor Play Area, First Aid', admissionOpen: true,
  });

  // Complaints
  const [compForm, setCompForm] = useState({ subject: '', description: '' });

  // Admin preview modal
  const [previewCaretaker, setPreviewCaretaker] = useState(null);

  const loadData = async () => {
    if (!user) return;
    setError('');
    try {
      const [notifRes, compRes] = await Promise.all([
        api.get('/community/notifications'),
        api.get('/community/complaints'),
      ]);
      setNotifications(notifRes.data.notifications || []);
      setComplaints(compRes.data.complaints || []);

      if (user.role === 'admin') {
        const [ov, vr, us] = await Promise.all([
          api.get('/admin/overview'),
          api.get('/admin/verifications'),
          api.get('/admin/users'),
        ]);
        setOverview(ov.data.stats);
        setCommissionInput(ov.data.stats.globalCommissionPercent);
        setVerifications(vr.data);
        setAllUsers(us.data.users || []);
      } else if (user.role === 'customer') {
        const { data } = await api.get('/bookings/my');
        setBookings(data.bookings || []);
      } else if (user.role === 'caretaker') {
        const [bk, ct] = await Promise.all([
          api.get('/bookings/my'),
          api.get('/caretakers/me/profile'),
        ]);
        const caretaker = ct.data.caretaker;
        setBookings(bk.data.bookings || []);
        setMyCaretaker(caretaker);
        setCnicNumber(caretaker?.cnicNumber || '');
        setConsentGiven(Boolean(caretaker?.consentGiven));
        setCtProfileForm({
          bio: caretaker?.bio || '',
          area: caretaker?.area || '',
          totalExperienceYears: caretaker?.totalExperienceYears || 0,
          skillsText: (caretaker?.skills || []).join(', '),
          categories: caretaker?.categories?.length ? caretaker.categories : ['childcare'],
          availabilityDays: caretaker?.availability?.days?.length
            ? caretaker.availability.days
            : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
          startTime: caretaker?.availability?.startTime || '09:00',
          endTime: caretaker?.availability?.endTime || '18:00',
          availabilityType: caretaker?.availability?.type || 'full-day',
        });
        if (caretaker?._id) {
          const revRes = await api.get(`/community/reviews/caretaker/${caretaker._id}`);
          setCtReviews(revRes.data.reviews || []);
        }
      } else if (user.role === 'institute') {
        const { data } = await api.get('/institutes/me/profile');
        const inst = data.institute;
        if (inst) {
          setInstForm({
            instituteName: inst.instituteName || '',
            instituteType: inst.instituteType || 'daycare',
            area: inst.area || '',
            address: inst.address || '',
            minFee: inst.minFee || 0,
            maxFee: inst.maxFee || 0,
            openingHours: inst.openingHours || '8:00 AM - 3:00 PM',
            description: inst.description || '',
            facilitiesText: (inst.facilities || []).join(', '),
            admissionOpen: inst.admissionOpen !== false,
          });
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard data');
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const updateCommission = async () => {
    setNotice(''); setError('');
    try {
      const { data } = await api.put('/admin/commission', { globalCommissionPercent: Number(commissionInput) });
      setNotice(data.message);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update commission');
    }
  };

  const handleVerifyCaretaker = async (id, status) => {
    try {
      await api.patch(`/admin/caretakers/${id}/verify`, { status, remarks: `Reviewed by admin: ${status}` });
      setNotice(`Caretaker marked as ${status}.`);
      setPreviewCaretaker(null);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Verification update failed');
    }
  };

  const handleVerifyInstitute = async (id, status) => {
    try {
      await api.patch(`/admin/institutes/${id}/verify`, { status, remarks: `Reviewed by admin: ${status}` });
      setNotice(`Institute marked as ${status}.`);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Institute verification failed');
    }
  };

  const handleBookingStatus = async (id, status) => {
    try {
      await api.patch(`/bookings/${id}/status`, { status });
      setNotice(`Booking updated to ${status}.`);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update booking');
    }
  };

  const handleToggleUser = async (id) => {
    try {
      await api.patch(`/admin/users/${id}/toggle`);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to toggle user');
    }
  };

  const handleSaveCaretakerProfile = async (e) => {
    e.preventDefault();
    setNotice(''); setError('');
    try {
      await api.put('/caretakers/me/onboarding', {
        bio: ctProfileForm.bio,
        area: ctProfileForm.area,
        totalExperienceYears: Number(ctProfileForm.totalExperienceYears),
        skills: ctProfileForm.skillsText.split(',').map((s) => s.trim()).filter(Boolean),
        categories: ctProfileForm.categories,
        availability: {
          days: ctProfileForm.availabilityDays,
          startTime: ctProfileForm.startTime,
          endTime: ctProfileForm.endTime,
          type: ctProfileForm.availabilityType,
        },
      });
      setNotice('Profile & availability saved successfully!');
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile');
    }
  };

  const toggleDay = (day) => {
    setCtProfileForm((prev) => ({
      ...prev,
      availabilityDays: prev.availabilityDays.includes(day)
        ? prev.availabilityDays.filter((d) => d !== day)
        : [...prev.availabilityDays, day],
    }));
  };

  const handleSaveCnicInfo = async (e) => {
    e.preventDefault();
    setNotice(''); setError('');
    try {
      await api.put('/caretakers/me/onboarding', { cnicNumber, consentGiven });
      setNotice('CNIC details & consent saved successfully.');
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save verification info');
    }
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    setNotice(''); setError('');
    try {
      const updated = [
        ...(myCaretaker?.services || []),
        {
          name: newSvc.name,
          category: newSvc.category,
          description: `${newSvc.category} service`,
          pricing: {
            hourly: { enabled: Number(newSvc.hourlyPrice) > 0, price: Number(newSvc.hourlyPrice) },
            daily: { enabled: Number(newSvc.dailyPrice) > 0, price: Number(newSvc.dailyPrice) },
            weekly: { enabled: Number(newSvc.weeklyPrice) > 0, price: Number(newSvc.weeklyPrice) },
            monthly: { enabled: Number(newSvc.monthlyPrice) > 0, price: Number(newSvc.monthlyPrice) },
          },
          isActive: true,
        },
      ];
      await api.put('/caretakers/me/onboarding', { services: updated });
      setNotice(`Service "${newSvc.name}" added!`);
      setNewSvc({ name: '', category: 'childcare', hourlyPrice: 400, dailyPrice: 1500, weeklyPrice: 8000, monthlyPrice: 25000 });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add service');
    }
  };

  const handleRemoveService = async (serviceId) => {
    try {
      const updated = (myCaretaker?.services || []).filter((s) => s._id !== serviceId);
      await api.put('/caretakers/me/onboarding', { services: updated });
      setNotice('Service removed.');
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove service');
    }
  };

  const handleUploadDocument = async (e) => {
    e.preventDefault();
    if (!docFile) return setError('Please choose a file first.');
    setNotice(''); setError('');
    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('docType', docType);
      formData.append('file', docFile);
      await api.post('/caretakers/me/documents', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setNotice(`Uploaded ${docType} successfully! Pending admin review.`);
      setDocFile(null);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Document upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveInstitute = async (e) => {
    e.preventDefault();
    setNotice(''); setError('');
    try {
      await api.put('/institutes/me/profile', {
        ...instForm,
        minFee: Number(instForm.minFee),
        maxFee: Number(instForm.maxFee),
        facilities: instForm.facilitiesText.split(',').map((s) => s.trim()).filter(Boolean),
      });
      setNotice('Institute profile saved to MongoDB Atlas!');
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save institute profile');
    }
  };

  const handleSubmitComplaint = async (e) => {
    e.preventDefault();
    setNotice(''); setError('');
    try {
      await api.post('/community/complaints', compForm);
      setNotice('Complaint submitted to admin.');
      setCompForm({ subject: '', description: '' });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit complaint');
    }
  };

  if (!user) return null;

  // Customer calculations
  const totalSpent = bookings.reduce((s, b) => s + (b.finalAmount || 0), 0);
  const calcComm = Math.round(calcBase * 0.15);

  // Caretaker calculations
  const activeBookings = bookings.filter((b) => ['Accepted', 'Confirmed', 'In Progress', 'Completed'].includes(b.status));
  const pendingBookings = bookings.filter((b) => b.status === 'Pending');
  const completedBookings = bookings.filter((b) => b.status === 'Completed');
  const totalEarnings = activeBookings.reduce((sum, b) => sum + (b.caretakerEarnings || 0), 0);
  const completedEarnings = completedBookings.reduce((sum, b) => sum + (b.caretakerEarnings || 0), 0);

  return (
    <div className="dash-layout">
      <aside className="dash-sidebar">
        <button className={`dash-nav-btn ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
          <LayoutDashboard size={17} /> Dashboard
        </button>

        {user.role === 'customer' && (
          <>
            <Link to="/caretakers" className="dash-nav-btn"><Search size={17} /> Find Caretakers</Link>
            <Link to="/institutes" className="dash-nav-btn"><School size={17} /> Schools & Daycares</Link>
            <button className={`dash-nav-btn ${activeTab === 'bookings' ? 'active' : ''}`} onClick={() => setActiveTab('bookings')}>
              <Calendar size={17} /> My Bookings
            </button>
          </>
        )}

        {user.role === 'caretaker' && (
          <>
            <button className={`dash-nav-btn ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
              <UserCheck size={17} /> Profile & Availability
            </button>
            <button className={`dash-nav-btn ${activeTab === 'verification' ? 'active' : ''}`} onClick={() => setActiveTab('verification')}>
              <Upload size={17} /> Verification & Docs
            </button>
            <button className={`dash-nav-btn ${activeTab === 'services' ? 'active' : ''}`} onClick={() => setActiveTab('services')}>
              <PlusCircle size={17} /> Services & Rates
            </button>
            <button className={`dash-nav-btn ${activeTab === 'bookings' ? 'active' : ''}`} onClick={() => setActiveTab('bookings')}>
              <Calendar size={17} /> My Bookings ({bookings.length})
            </button>
            <button className={`dash-nav-btn ${activeTab === 'earnings' ? 'active' : ''}`} onClick={() => setActiveTab('earnings')}>
              <Wallet size={17} /> Earnings & Income
            </button>
            <button className={`dash-nav-btn ${activeTab === 'reviews' ? 'active' : ''}`} onClick={() => setActiveTab('reviews')}>
              <Star size={17} /> Reviews ({ctReviews.length})
            </button>
          </>
        )}

        {user.role === 'institute' && (
          <button className={`dash-nav-btn ${activeTab === 'institute' ? 'active' : ''}`} onClick={() => setActiveTab('institute')}>
            <Building2 size={17} /> Institute Profile
          </button>
        )}

        {user.role === 'admin' && (
          <>
            <button className={`dash-nav-btn ${activeTab === 'verifications' ? 'active' : ''}`} onClick={() => setActiveTab('verifications')}>
              <ShieldCheck size={17} /> Verifications
            </button>
            <button className={`dash-nav-btn ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>
              <Users size={17} /> Users
            </button>
            <button className={`dash-nav-btn ${activeTab === 'commission' ? 'active' : ''}`} onClick={() => setActiveTab('commission')}>
              <DollarSign size={17} /> Commission
            </button>
          </>
        )}

        <button className={`dash-nav-btn ${activeTab === 'complaints' ? 'active' : ''}`} onClick={() => setActiveTab('complaints')}>
          <AlertCircle size={17} /> Complaints ({complaints.length})
        </button>
        <button className={`dash-nav-btn ${activeTab === 'notifications' ? 'active' : ''}`} onClick={() => setActiveTab('notifications')}>
          <Bell size={17} /> Notifications ({notifications.length})
        </button>

        <div style={{ marginTop: 'auto', paddingTop: 18, borderTop: '1px solid rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <img
            className="avatar"
            src={user.profilePicture || myCaretaker?.photoUrl || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80'}
            alt={user.fullName}
          />
          <div>
            <div style={{ fontWeight: 700, fontSize: 13, color: '#fff' }}>{user.fullName}</div>
            <div style={{ fontSize: 11, color: '#93c5fd', textTransform: 'capitalize' }}>{user.role} Account • Lahore</div>
          </div>
        </div>
      </aside>

      <main className="dash-main">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
          <div>
            <h2>Good morning, {user.fullName}!</h2>
            <p style={{ color: 'var(--muted)', fontSize: 14 }}>
              Manage your {user.role} profile, bookings & updates • Real-time MongoDB Atlas
            </p>
          </div>
          <span className={`badge ${user.role === 'caretaker' && myCaretaker?.verificationStatus === 'Approved' ? 'badge-success' : 'badge-info'}`} style={{ padding: '6px 14px' }}>
            {user.role === 'caretaker'
              ? `Verification: ${myCaretaker?.verificationStatus || 'Pending'}`
              : `Verified ${user.role}`}
          </span>
        </div>

        {notice && <div className="success-box" style={{ marginBottom: 16 }}>{notice}</div>}
        {error && <div className="error-box" style={{ marginBottom: 16 }}>{error}</div>}

        {/* ================= CUSTOMER DASHBOARD ================= */}
        {user.role === 'customer' && (activeTab === 'overview' || activeTab === 'bookings') && (
          <>
            <div className="grid-4">
              <div className="card"><p style={{ color: 'var(--muted)', fontSize: 13 }}>Total Bookings</p><h2>{bookings.length}</h2></div>
              <div className="card"><p style={{ color: 'var(--muted)', fontSize: 13 }}>Active / Confirmed</p><h2>{bookings.filter((b) => ['Confirmed', 'In Progress', 'Pending'].includes(b.status)).length} Scheduled</h2></div>
              <div className="card"><p style={{ color: 'var(--muted)', fontSize: 13 }}>Total Spent (PKR)</p><h2>Rs. {totalSpent.toLocaleString()}</h2></div>
              <div className="card"><p style={{ color: 'var(--muted)', fontSize: 13 }}>Average Rating Given</p><h2>4.9 ★</h2></div>
            </div>

            <div className="dash-grid">
              <div className="card">
                <h3 style={{ marginBottom: 14 }}>Active Bookings & Caretakers</h3>
                {bookings.length === 0 ? <p style={{ color: 'var(--muted)' }}>No bookings yet. Click Find Caretakers to book your first service.</p> : (
                  <div className="form-stack">
                    {bookings.map((b) => (
                      <div key={b._id} style={{ border: '1px solid var(--border)', borderRadius: 12, padding: 16 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                            <img
                              src={b.caretaker?.photoUrl || b.caretaker?.user?.profilePicture || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80'}
                              alt="Caretaker"
                              style={{ width: 56, height: 56, borderRadius: 12, objectFit: 'cover' }}
                            />
                            <div>
                              <strong>{b.caretaker?.user?.fullName || 'Verified Caretaker'}</strong>
                              <div style={{ fontSize: 12, color: 'var(--muted)' }}>{b.caretaker?.area || 'Lahore'} • {b.bookingDate} ({b.startTime}–{b.endTime})</div>
                            </div>
                          </div>
                          <span className={`badge ${b.status === 'Confirmed' ? 'badge-info' : 'badge-pending'}`}>{b.status}</span>
                        </div>
                        <div style={{ background: 'var(--blue-soft)', padding: '8px 12px', borderRadius: 8, fontSize: 13, marginTop: 12 }}>
                          Base: Rs. {b.baseAmount.toLocaleString()} + Commission ({b.commissionPercentUsed}%): Rs. {b.commissionAmount.toLocaleString()} = <strong>Total: Rs. {b.finalAmount.toLocaleString()} PKR</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="form-stack">
                <div className="card">
                  <h3 style={{ marginBottom: 12 }}>Pricing Calculator</h3>
                  <label>Base Service Rate (PKR)</label>
                  <select value={calcBase} onChange={(e) => setCalcBase(Number(e.target.value))}>
                    <option value={1500}>House Cleaning — Rs. 1,500/day</option>
                    <option value={2000}>Childcare & Cleaning — Rs. 2,000/day</option>
                    <option value={3500}>Full-Day Package — Rs. 3,500/day</option>
                  </select>
                  <div style={{ fontSize: 13, marginTop: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Base</span><strong>Rs. {calcBase.toLocaleString()}</strong></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}><span>Commission (15%)</span><span>Rs. {calcComm.toLocaleString()}</span></div>
                    <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '8px 0' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, color: 'var(--blue-dark)' }}>
                      <strong>Total</strong><strong>Rs. {(calcBase + calcComm).toLocaleString()} PKR</strong>
                    </div>
                  </div>
                  <Link to="/caretakers" className="btn btn-primary" style={{ width: '100%', marginTop: 14 }}>Quick Book Caretaker</Link>
                </div>

                <div className="card">
                  <h3 style={{ marginBottom: 10 }}>Recent Notifications</h3>
                  {notifications.slice(0, 4).map((n) => (
                    <div key={n._id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                      <strong>{n.title}</strong>
                      <div style={{ color: 'var(--muted)', fontSize: 12 }}>{n.description}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {/* ================= CARETAKER: OVERVIEW ================= */}
        {user.role === 'caretaker' && activeTab === 'overview' && (
          <div className="form-stack">
            <div className="grid-4">
              <div className="card"><p style={{ color: 'var(--muted)', fontSize: 13 }}>Total Bookings</p><h2>{bookings.length}</h2></div>
              <div className="card"><p style={{ color: 'var(--muted)', fontSize: 13 }}>Pending Requests</p><h2>{pendingBookings.length}</h2></div>
              <div className="card"><p style={{ color: 'var(--muted)', fontSize: 13 }}>Completed Jobs</p><h2>{completedBookings.length}</h2></div>
              <div className="card"><p style={{ color: 'var(--muted)', fontSize: 13 }}>Total Earnings (PKR)</p><h2 style={{ color: 'var(--success)' }}>Rs. {totalEarnings.toLocaleString()}</h2></div>
            </div>

            <div className="dash-grid">
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <h3>Recent Booking Requests</h3>
                  <button className="btn btn-outline" onClick={() => setActiveTab('bookings')}>View All</button>
                </div>
                {bookings.length === 0 ? <p style={{ color: 'var(--muted)' }}>No incoming bookings yet.</p> : (
                  bookings.slice(0, 4).map((b) => (
                    <div key={b._id} style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 12, marginBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                      <div>
                        <strong>{b.customer?.fullName || 'Parent'}</strong>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>{b.bookingDate} ({b.startTime}–{b.endTime}) • {b.duration}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <strong>Rs. {(b.caretakerEarnings || 0).toLocaleString()}</strong>
                        <span className={`badge ${b.status === 'Pending' ? 'badge-pending' : 'badge-success'}`}>{b.status}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="card">
                <h3 style={{ marginBottom: 10 }}>Profile Snapshot</h3>
                <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 8 }}>
                  <strong>Area:</strong> {myCaretaker?.area || 'Not set'}<br />
                  <strong>Experience:</strong> {myCaretaker?.totalExperienceYears || 0} years<br />
                  <strong>Services:</strong> {myCaretaker?.services?.length || 0} active<br />
                  <strong>Documents:</strong> {myCaretaker?.documents?.length || 0} uploaded<br />
                  <strong>Rating:</strong> {myCaretaker?.averageRating || 0} ★ ({myCaretaker?.totalReviews || 0} reviews)
                </p>
                <div style={{ display: 'grid', gap: 8 }}>
                  <button className="btn btn-outline" onClick={() => setActiveTab('profile')}>Edit Profile & Availability</button>
                  <button className="btn btn-primary" onClick={() => setActiveTab('verification')}>Manage CNIC & Docs</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= CARETAKER: PROFILE & AVAILABILITY ================= */}
        {user.role === 'caretaker' && activeTab === 'profile' && (
          <div className="card" style={{ maxWidth: 720 }}>
            <h3 style={{ marginBottom: 14 }}>Profile & Availability Settings</h3>
            <form onSubmit={handleSaveCaretakerProfile} className="form-stack">
              <div className="grid-2">
                <div>
                  <label>Lahore Area</label>
                  <input required value={ctProfileForm.area} onChange={(e) => setCtProfileForm({ ...ctProfileForm, area: e.target.value })} placeholder="e.g. Model Town, DHA Phase 5" />
                </div>
                <div>
                  <label>Total Experience (Years)</label>
                  <input type="number" min={0} max={40} value={ctProfileForm.totalExperienceYears} onChange={(e) => setCtProfileForm({ ...ctProfileForm, totalExperienceYears: e.target.value })} />
                </div>
              </div>
              <div>
                <label>About / Bio</label>
                <textarea rows={3} value={ctProfileForm.bio} onChange={(e) => setCtProfileForm({ ...ctProfileForm, bio: e.target.value })} placeholder="Describe your childcare and household experience..." />
              </div>
              <div>
                <label>Skills (comma-separated)</label>
                <input value={ctProfileForm.skillsText} onChange={(e) => setCtProfileForm({ ...ctProfileForm, skillsText: e.target.value })} placeholder="Child Supervision, Meal Prep, House Cleaning" />
              </div>
              <div>
                <label>Working Days</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                  {WEEK_DAYS.map((day) => {
                    const active = ctProfileForm.availabilityDays.includes(day);
                    return (
                      <button
                        type="button"
                        key={day}
                        onClick={() => toggleDay(day)}
                        className={`btn ${active ? 'btn-primary' : 'btn-outline'}`}
                        style={{ padding: '6px 12px', fontSize: 13 }}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="grid-3">
                <div>
                  <label>Availability Type</label>
                  <select value={ctProfileForm.availabilityType} onChange={(e) => setCtProfileForm({ ...ctProfileForm, availabilityType: e.target.value })}>
                    <option value="full-day">Full Day</option>
                    <option value="part-time">Part Time</option>
                    <option value="flexible">Flexible</option>
                  </select>
                </div>
                <div>
                  <label>Start Time</label>
                  <input type="time" value={ctProfileForm.startTime} onChange={(e) => setCtProfileForm({ ...ctProfileForm, startTime: e.target.value })} />
                </div>
                <div>
                  <label>End Time</label>
                  <input type="time" value={ctProfileForm.endTime} onChange={(e) => setCtProfileForm({ ...ctProfileForm, endTime: e.target.value })} />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" style={{ alignSelf: 'start' }}>Save Profile & Availability</button>
            </form>
          </div>
        )}

        {/* ================= CARETAKER: VERIFICATION & DOCS ================= */}
        {user.role === 'caretaker' && activeTab === 'verification' && (
          <div className="form-stack">
            <div className="grid-2">
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <h3>Verification Details</h3>
                  <span className={`badge ${myCaretaker?.verificationStatus === 'Approved' ? 'badge-success' : 'badge-pending'}`}>{myCaretaker?.verificationStatus || 'Pending'}</span>
                </div>
                <form onSubmit={handleSaveCnicInfo} className="form-stack">
                  <div><label>CNIC Number</label><input required placeholder="35202-XXXXXXX-X" value={cnicNumber} onChange={(e) => setCnicNumber(e.target.value)} /></div>
                  <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 400 }}>
                    <input type="checkbox" style={{ width: 'auto' }} checked={consentGiven} onChange={(e) => setConsentGiven(e.target.checked)} />
                    I consent to CareScout admin reviewing my documents.
                  </label>
                  <button type="submit" className="btn btn-primary">Save Details</button>
                </form>
              </div>
              <div className="card">
                <h3 style={{ marginBottom: 12 }}>Upload Documents (CNIC / Certificates)</h3>
                <form onSubmit={handleUploadDocument} className="form-stack">
                  <div>
                    <label>Document Type</label>
                    <select value={docType} onChange={(e) => setDocType(e.target.value)}>
                      <option value="cnic_front">CNIC Front</option>
                      <option value="cnic_back">CNIC Back</option>
                      <option value="certificate">Certificate</option>
                      <option value="experience">Experience Letter</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div><label>Choose File (JPG, PNG, WEBP, PDF)</label><input type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" onChange={(e) => setDocFile(e.target.files?.[0] || null)} /></div>
                  <button type="submit" disabled={uploading} className="btn btn-primary"><Upload size={15} /> {uploading ? 'Uploading...' : 'Upload Document'}</button>
                </form>
              </div>
            </div>

            <div className="card">
              <h3 style={{ marginBottom: 12 }}>Uploaded Documents ({myCaretaker?.documents?.length || 0})</h3>
              {!myCaretaker?.documents?.length ? (
                <p style={{ color: 'var(--muted)' }}>No documents uploaded yet.</p>
              ) : (
                <table>
                  <thead><tr><th>Type</th><th>File Name</th><th>Uploaded</th><th>View</th></tr></thead>
                  <tbody>
                    {myCaretaker.documents.map((d, i) => (
                      <tr key={i}>
                        <td style={{ textTransform: 'uppercase' }}><strong>{d.docType}</strong></td>
                        <td>{d.filename}</td>
                        <td>{d.uploadedAt ? new Date(d.uploadedAt).toLocaleDateString() : '—'}</td>
                        <td><a className="btn btn-outline" href={`${BACKEND_BASE}${d.url}`} target="_blank" rel="noreferrer">Open</a></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* ================= CARETAKER: SERVICES & RATES ================= */}
        {user.role === 'caretaker' && activeTab === 'services' && (
          <div className="form-stack">
            <div className="card">
              <h3 style={{ marginBottom: 12 }}>Add New Service & Rates</h3>
              <form onSubmit={handleAddService} className="form-stack">
                <div className="grid-2">
                  <div><label>Service Name</label><input required value={newSvc.name} onChange={(e) => setNewSvc({ ...newSvc, name: e.target.value })} placeholder="e.g. Laundry & Ironing" /></div>
                  <div>
                    <label>Category</label>
                    <select value={newSvc.category} onChange={(e) => setNewSvc({ ...newSvc, category: e.target.value })}>
                      <option value="childcare">Childcare</option>
                      <option value="household">Household</option>
                    </select>
                  </div>
                </div>
                <div className="grid-4">
                  <div><label>Hourly (PKR)</label><input type="number" value={newSvc.hourlyPrice} onChange={(e) => setNewSvc({ ...newSvc, hourlyPrice: e.target.value })} /></div>
                  <div><label>Daily (PKR)</label><input type="number" value={newSvc.dailyPrice} onChange={(e) => setNewSvc({ ...newSvc, dailyPrice: e.target.value })} /></div>
                  <div><label>Weekly (PKR)</label><input type="number" value={newSvc.weeklyPrice} onChange={(e) => setNewSvc({ ...newSvc, weeklyPrice: e.target.value })} /></div>
                  <div><label>Monthly (PKR)</label><input type="number" value={newSvc.monthlyPrice} onChange={(e) => setNewSvc({ ...newSvc, monthlyPrice: e.target.value })} /></div>
                </div>
                <button type="submit" className="btn btn-primary" style={{ alignSelf: 'start' }}>Add Service</button>
              </form>
            </div>

            <div className="card">
              <h3 style={{ marginBottom: 12 }}>My Active Services ({myCaretaker?.services?.length || 0})</h3>
              {!myCaretaker?.services?.length ? <p style={{ color: 'var(--muted)' }}>No services added yet.</p> : (
                <table>
                  <thead><tr><th>Service</th><th>Category</th><th>Hourly</th><th>Daily</th><th>Weekly</th><th>Monthly</th><th>Action</th></tr></thead>
                  <tbody>
                    {myCaretaker.services.map((s) => (
                      <tr key={s._id}>
                        <td><strong>{s.name}</strong></td>
                        <td style={{ textTransform: 'capitalize' }}>{s.category}</td>
                        <td>{s.pricing?.hourly?.enabled ? `Rs. ${s.pricing.hourly.price}` : '—'}</td>
                        <td>{s.pricing?.daily?.enabled ? `Rs. ${s.pricing.daily.price}` : '—'}</td>
                        <td>{s.pricing?.weekly?.enabled ? `Rs. ${s.pricing.weekly.price}` : '—'}</td>
                        <td>{s.pricing?.monthly?.enabled ? `Rs. ${s.pricing.monthly.price}` : '—'}</td>
                        <td><button className="btn btn-danger" style={{ padding: '6px 10px' }} onClick={() => handleRemoveService(s._id)}><Trash2 size={14} /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* ================= CARETAKER: BOOKINGS ================= */}
        {user.role === 'caretaker' && activeTab === 'bookings' && (
          <div className="card">
            <h3 style={{ marginBottom: 14 }}>All Incoming Bookings ({bookings.length})</h3>
            {bookings.length === 0 ? <p style={{ color: 'var(--muted)' }}>No bookings yet.</p> : (
              <table>
                <thead><tr><th>Parent</th><th>Date & Time</th><th>Duration</th><th>Your Earnings</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b._id}>
                      <td><strong>{b.customer?.fullName || 'Parent'}</strong></td>
                      <td>{b.bookingDate} ({b.startTime}–{b.endTime})</td>
                      <td style={{ textTransform: 'capitalize' }}>{b.duration}</td>
                      <td><strong>Rs. {(b.caretakerEarnings || 0).toLocaleString()}</strong></td>
                      <td><span className={`badge ${b.status === 'Pending' ? 'badge-pending' : 'badge-success'}`}>{b.status}</span></td>
                      <td style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {b.status === 'Pending' && (
                          <>
                            <button className="btn btn-success" onClick={() => handleBookingStatus(b._id, 'Accepted')}>Accept</button>
                            <button className="btn btn-danger" onClick={() => handleBookingStatus(b._id, 'Rejected')}>Reject</button>
                          </>
                        )}
                        {['Accepted', 'Confirmed'].includes(b.status) && (
                          <button className="btn btn-primary" onClick={() => handleBookingStatus(b._id, 'Completed')}>Mark Completed</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* ================= CARETAKER: EARNINGS & INCOME ================= */}
        {user.role === 'caretaker' && activeTab === 'earnings' && (
          <div className="form-stack">
            <div className="grid-3">
              <div className="card"><p style={{ color: 'var(--muted)', fontSize: 13 }}>Total Projected Earnings</p><h2 style={{ color: 'var(--blue-dark)' }}>Rs. {totalEarnings.toLocaleString()}</h2></div>
              <div className="card"><p style={{ color: 'var(--muted)', fontSize: 13 }}>Completed Payouts</p><h2 style={{ color: 'var(--success)' }}>Rs. {completedEarnings.toLocaleString()}</h2></div>
              <div className="card"><p style={{ color: 'var(--muted)', fontSize: 13 }}>Active / Upcoming</p><h2>Rs. {(totalEarnings - completedEarnings).toLocaleString()}</h2></div>
            </div>
            <div className="card">
              <h3 style={{ marginBottom: 12 }}>Booking-Wise Income Breakdown</h3>
              {activeBookings.length === 0 ? <p style={{ color: 'var(--muted)' }}>No accepted or completed bookings yet.</p> : (
                <table>
                  <thead><tr><th>Date</th><th>Customer</th><th>Base / Net Earnings</th><th>Payment</th><th>Status</th></tr></thead>
                  <tbody>
                    {activeBookings.map((b) => (
                      <tr key={b._id}>
                        <td>{b.bookingDate}</td>
                        <td>{b.customer?.fullName || 'Parent'}</td>
                        <td><strong style={{ color: 'var(--success)' }}>Rs. {(b.caretakerEarnings || 0).toLocaleString()}</strong></td>
                        <td>{b.paymentStatus}</td>
                        <td><span className="badge badge-success">{b.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* ================= CARETAKER: REVIEWS ================= */}
        {user.role === 'caretaker' && activeTab === 'reviews' && (
          <div className="card">
            <h3 style={{ marginBottom: 12 }}>Verified Parent Reviews ({ctReviews.length}) — Avg {myCaretaker?.averageRating || 0} ★</h3>
            {ctReviews.length === 0 ? <p style={{ color: 'var(--muted)' }}>No reviews yet.</p> : (
              ctReviews.map((r) => (
                <div key={r._id} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                  <strong>{r.reviewer?.fullName || 'Parent'}</strong> &nbsp;•&nbsp; <span style={{ color: '#d97706' }}>{'★'.repeat(r.rating)}</span>
                  <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>{r.comment}</p>
                </div>
              ))
            )}
          </div>
        )}

        {/* ================= ADMIN OVERVIEW & COMMISSION ================= */}
        {user.role === 'admin' && (activeTab === 'overview' || activeTab === 'commission') && overview && (
          <div className="form-stack">
            {activeTab === 'overview' && (
              <div className="grid-4">
                <div className="card"><h2>{overview.totalUsers}</h2><p style={{ color: 'var(--muted)' }}>Total Users</p></div>
                <div className="card"><h2>{overview.pendingApplications}</h2><p style={{ color: 'var(--muted)' }}>Pending Verifications</p></div>
                <div className="card"><h2>{overview.totalBookings}</h2><p style={{ color: 'var(--muted)' }}>Total Bookings</p></div>
                <div className="card"><h2>Rs. {overview.commissionRevenue}</h2><p style={{ color: 'var(--muted)' }}>Commission Revenue</p></div>
              </div>
            )}
            <div className="card" style={{ maxWidth: 460 }}>
              <h3>Platform Settings — Global Commission (%)</h3>
              <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                <input type="number" min={0} max={50} value={commissionInput} onChange={(e) => setCommissionInput(e.target.value)} />
                <button className="btn btn-primary" onClick={updateCommission}>Save</button>
              </div>
            </div>
          </div>
        )}

        {/* ================= ADMIN VERIFICATIONS ================= */}
        {user.role === 'admin' && (activeTab === 'overview' || activeTab === 'verifications') && (
          <div className="form-stack" style={{ marginTop: 20 }}>
            <div className="card">
              <h3 style={{ marginBottom: 12 }}>Caretaker Verification Queue ({verifications.caretakers.length})</h3>
              <table>
                <thead><tr><th>Caretaker</th><th>Area</th><th>CNIC</th><th>Docs</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {verifications.caretakers.map((c) => (
                    <tr key={c._id}>
                      <td><strong>{c.user?.fullName}</strong></td>
                      <td>{c.area || c.city}</td>
                      <td>{c.cnicNumber || 'Not added'}</td>
                      <td>{c.documents?.length || 0} file(s)</td>
                      <td><span className={`badge ${c.verificationStatus === 'Approved' ? 'badge-success' : 'badge-pending'}`}>{c.verificationStatus}</span></td>
                      <td style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <button className="btn btn-outline" onClick={() => setPreviewCaretaker(c)}><FileText size={14} /> View Docs</button>
                        <button className="btn btn-success" onClick={() => handleVerifyCaretaker(c._id, 'Approved')}>Approve</button>
                        <button className="btn btn-danger" onClick={() => handleVerifyCaretaker(c._id, 'Rejected')}>Reject</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="card">
              <h3 style={{ marginBottom: 12 }}>Institute Verification Queue ({verifications.institutes.length})</h3>
              <table>
                <thead><tr><th>Institute</th><th>Area</th><th>Fees</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {verifications.institutes.map((inst) => (
                    <tr key={inst._id}>
                      <td><strong>{inst.instituteName}</strong></td>
                      <td>{inst.area}</td>
                      <td>Rs. {inst.minFee}–{inst.maxFee}</td>
                      <td><span className={`badge ${inst.verificationStatus === 'Approved' ? 'badge-success' : 'badge-pending'}`}>{inst.verificationStatus}</span></td>
                      <td style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-success" onClick={() => handleVerifyInstitute(inst._id, 'Approved')}>Approve</button>
                        <button className="btn btn-danger" onClick={() => handleVerifyInstitute(inst._id, 'Rejected')}>Reject</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= ADMIN USERS ================= */}
        {user.role === 'admin' && activeTab === 'users' && (
          <div className="card">
            <h3 style={{ marginBottom: 12 }}>All Registered Users ({allUsers.length})</h3>
            <table>
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {allUsers.map((u) => (
                  <tr key={u._id}>
                    <td><strong>{u.fullName}</strong></td>
                    <td>{u.email}</td>
                    <td style={{ textTransform: 'capitalize' }}>{u.role}</td>
                    <td><span className={`badge ${u.isActive ? 'badge-success' : 'badge-pending'}`}>{u.isActive ? 'Active' : 'Suspended'}</span></td>
                    <td>{u.role !== 'admin' && <button className="btn btn-outline" onClick={() => handleToggleUser(u._id)}>{u.isActive ? 'Suspend' : 'Activate'}</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ================= INSTITUTE PROFILE EDITOR ================= */}
        {user.role === 'institute' && (activeTab === 'overview' || activeTab === 'institute') && (
          <div className="card" style={{ maxWidth: 680 }}>
            <h3 style={{ marginBottom: 14 }}>Edit School / Daycare Profile</h3>
            <form onSubmit={handleSaveInstitute} className="form-stack">
              <div><label>Institute Name</label><input required value={instForm.instituteName} onChange={(e) => setInstForm({ ...instForm, instituteName: e.target.value })} /></div>
              <div className="grid-2">
                <div>
                  <label>Type</label>
                  <select value={instForm.instituteType} onChange={(e) => setInstForm({ ...instForm, instituteType: e.target.value })}>
                    <option value="daycare">Daycare</option>
                    <option value="school">School</option>
                    <option value="both">Both</option>
                  </select>
                </div>
                <div><label>Area (Lahore)</label><input value={instForm.area} onChange={(e) => setInstForm({ ...instForm, area: e.target.value })} /></div>
              </div>
              <div className="grid-2">
                <div><label>Min Monthly Fee (PKR)</label><input type="number" value={instForm.minFee} onChange={(e) => setInstForm({ ...instForm, minFee: e.target.value })} /></div>
                <div><label>Max Monthly Fee (PKR)</label><input type="number" value={instForm.maxFee} onChange={(e) => setInstForm({ ...instForm, maxFee: e.target.value })} /></div>
              </div>
              <div><label>Facilities (comma-separated)</label><input value={instForm.facilitiesText} onChange={(e) => setInstForm({ ...instForm, facilitiesText: e.target.value })} /></div>
              <div><label>Description</label><textarea rows={3} value={instForm.description} onChange={(e) => setInstForm({ ...instForm, description: e.target.value })} /></div>
              <button type="submit" className="btn btn-primary">Save Institute Profile</button>
            </form>
          </div>
        )}

        {/* ================= COMPLAINTS ================= */}
        {activeTab === 'complaints' && (
          <div className="grid-2">
            {user.role !== 'admin' && (
              <div className="card">
                <h3 style={{ marginBottom: 12 }}>Submit a Complaint</h3>
                <form onSubmit={handleSubmitComplaint} className="form-stack">
                  <div><label>Subject</label><input required value={compForm.subject} onChange={(e) => setCompForm({ ...compForm, subject: e.target.value })} /></div>
                  <div><label>Description</label><textarea rows={3} required value={compForm.description} onChange={(e) => setCompForm({ ...compForm, description: e.target.value })} /></div>
                  <button type="submit" className="btn btn-primary">Submit</button>
                </form>
              </div>
            )}
            <div className="card">
              <h3 style={{ marginBottom: 12 }}>Complaints Log</h3>
              {complaints.length === 0 ? <p style={{ color: 'var(--muted)' }}>No complaints filed.</p> : (
                complaints.map((c) => (
                  <div key={c._id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                    <strong>{c.subject}</strong> <span className="badge badge-pending">{c.status}</span>
                    <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>{c.description}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ================= NOTIFICATIONS ================= */}
        {activeTab === 'notifications' && (
          <div className="card">
            <h3 style={{ marginBottom: 12 }}>Notifications</h3>
            {notifications.length === 0 ? <p style={{ color: 'var(--muted)' }}>No notifications yet.</p> : (
              <div className="form-stack">
                {notifications.map((n) => (
                  <div key={n._id} style={{ padding: 12, border: '1px solid var(--border)', borderRadius: 10, background: n.isRead ? '#fff' : 'var(--blue-soft)' }}>
                    <strong>{n.title}</strong>
                    <p style={{ fontSize: 13, color: 'var(--muted)' }}>{n.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* ADMIN DOCUMENT PREVIEW MODAL */}
      {previewCaretaker && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 37, 68, 0.55)', display: 'grid', placeItems: 'center', zIndex: 50, padding: 20 }}>
          <div className="card" style={{ width: '100%', maxWidth: 640, maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3>Documents — {previewCaretaker.user?.fullName}</h3>
              <button className="btn btn-outline" onClick={() => setPreviewCaretaker(null)}><X size={16} /></button>
            </div>
            <p style={{ fontSize: 14, marginBottom: 10 }}>
              <strong>CNIC:</strong> {previewCaretaker.cnicNumber || 'Not provided'} &nbsp;•&nbsp; <strong>Consent:</strong> {previewCaretaker.consentGiven ? 'Yes' : 'No'}
            </p>
            {previewCaretaker.documents?.length === 0 ? (
              <p style={{ color: 'var(--muted)', marginBottom: 16 }}>No documents uploaded yet.</p>
            ) : (
              <div className="form-stack" style={{ marginBottom: 16 }}>
                {previewCaretaker.documents.map((d, i) => {
                  const fullUrl = `${BACKEND_BASE}${d.url}`;
                  const isPdf = d.filename?.toLowerCase().endsWith('.pdf');
                  return (
                    <div key={i} style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 10 }}>
                      <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 6 }}>{d.docType.toUpperCase()} — {d.filename}</div>
                      {isPdf ? <a href={fullUrl} target="_blank" rel="noreferrer" className="btn btn-outline">Open PDF</a> : (
                        <img src={fullUrl} alt={d.docType} style={{ width: '100%', maxHeight: 260, objectFit: 'contain', borderRadius: 8 }} />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-danger" onClick={() => handleVerifyCaretaker(previewCaretaker._id, 'Rejected')}>Reject</button>
              <button className="btn btn-success" onClick={() => handleVerifyCaretaker(previewCaretaker._id, 'Approved')}>Approve</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
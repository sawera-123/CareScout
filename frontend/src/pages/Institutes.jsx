import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ShieldCheck, Star, Search, ArrowLeftRight } from 'lucide-react';
import api from '../services/api';

const AREAS = ['DHA', 'Gulberg', 'Johar Town', 'Model Town', 'Cantt', 'Allama Iqbal Town', 'Sabzazar', 'Bahria Town'];
const FACILITIES = ['CCTV Surveillance', 'Indoor Play Area', 'Montessori Curriculum', 'Meals Included', 'Air Conditioned', 'Transport Service', 'First Aid'];
const FALLBACK_IMG = 'https://images.unsplash.com/photo-1588072432836-e10032774350?auto=format&fit=crop&w=700&q=80';

export default function Institutes() {
  const location = useLocation();
  const initialQ = new URLSearchParams(location.search).get('q') || '';
  const [institutes, setInstitutes] = useState([]);
  const [q, setQ] = useState(initialQ);
  const [selectedArea, setSelectedArea] = useState('');
  const [maxFee, setMaxFee] = useState(55000);
  const [selectedFacs, setSelectedFacs] = useState([]);
  const [verifiedOnly, setVerifiedOnly] = useState(true);
  const [sort, setSort] = useState('');
  const [compareIds, setCompareIds] = useState([]);
  const [showCompare, setShowCompare] = useState(false);

  const load = async () => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (selectedArea) params.set('area', selectedArea);
    if (maxFee < 55000) params.set('maxFee', maxFee);
    if (selectedFacs.length > 0) params.set('facility', selectedFacs.join(','));
    if (verifiedOnly) params.set('verifiedOnly', 'true');
    if (sort) params.set('sort', sort);
    const { data } = await api.get(`/institutes?${params.toString()}`);
    setInstitutes(data.institutes || []);
  };

  useEffect(() => {
    load();
  }, [selectedArea, maxFee, selectedFacs, verifiedOnly, sort]);

  const toggleFac = (f) => {
    setSelectedFacs((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]));
  };

  const toggleCompare = (id) => {
    setCompareIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev));
  };

  const compared = institutes.filter((i) => compareIds.includes(i._id));

  return (
    <div className="container" style={{ paddingTop: 32 }}>
      <div style={{ textAlign: 'center', marginBottom: 26 }}>
        <h1 style={{ fontSize: 34, marginBottom: 6 }}>Find & Compare Daycares & Schools in Lahore</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 18 }}>
          Browse {institutes.length}+ verified preschools, nurseries, and early learning centers in Lahore with transparent fee structures.
        </p>
        <div style={{ maxWidth: 580, margin: '0 auto', display: 'flex', gap: 10 }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--muted)' }} />
            <input
              style={{ paddingLeft: 36 }}
              placeholder="Search by institute name, area, or curriculum..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={load}>Search</button>
        </div>
      </div>

      {showCompare && compared.length > 0 && (
        <div className="card" style={{ marginBottom: 24, borderColor: 'var(--blue)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3>Side-by-Side Comparison ({compared.length}/3)</h3>
            <button className="btn btn-outline" onClick={() => setShowCompare(false)}>Close</button>
          </div>
          <table>
            <thead>
              <tr><th>Institute</th><th>Area</th><th>Type</th><th>Monthly Fee</th><th>Rating</th><th>Facilities</th></tr>
            </thead>
            <tbody>
              {compared.map((c) => (
                <tr key={c._id}>
                  <td><strong>{c.instituteName}</strong></td>
                  <td>{c.area}</td>
                  <td style={{ textTransform: 'capitalize' }}>{c.instituteType}</td>
                  <td>Rs. {c.minFee.toLocaleString()}–{c.maxFee.toLocaleString()}</td>
                  <td>★ {c.averageRating}</td>
                  <td>{c.facilities.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="schools-layout">
        <aside className="filter-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>Filters</h3>
            <button
              onClick={() => { setSelectedArea(''); setMaxFee(55000); setSelectedFacs([]); setQ(''); }}
              style={{ background: 'none', border: 'none', color: 'var(--blue)', fontSize: 12, cursor: 'pointer', fontWeight: 600 }}
            >
              Reset
            </button>
          </div>

          <div className="filter-group">
            <h4>Area</h4>
            <label className="filter-check">
              <span><input type="radio" name="area" checked={selectedArea === ''} onChange={() => setSelectedArea('')} /> All Lahore</span>
            </label>
            {AREAS.map((a) => (
              <label key={a} className="filter-check">
                <span><input type="radio" name="area" checked={selectedArea === a} onChange={() => setSelectedArea(a)} /> {a}</span>
              </label>
            ))}
          </div>

          <div className="filter-group">
            <h4>Fee Range (PKR/month)</h4>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--muted)', marginBottom: 6 }}>
              <span>Rs. 8,500</span><strong>Up to Rs. {Number(maxFee).toLocaleString()}</strong>
            </div>
            <input type="range" min={10000} max={55000} step={2500} value={maxFee} onChange={(e) => setMaxFee(Number(e.target.value))} />
          </div>

          <div className="filter-group">
            <h4>Facilities</h4>
            {FACILITIES.map((f) => (
              <label key={f} className="filter-check">
                <span><input type="checkbox" checked={selectedFacs.includes(f)} onChange={() => toggleFac(f)} /> {f}</span>
              </label>
            ))}
          </div>

          <div className="filter-group">
            <h4>Status</h4>
            <label className="filter-check">
              <span><input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} /> Verified Institutes Only</span>
            </label>
          </div>
        </aside>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
            <span style={{ fontSize: 14, color: 'var(--muted)' }}><strong>{institutes.length}</strong> results found in Lahore</span>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <select style={{ width: 'auto' }} value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="">Sort by: Recommended</option>
                <option value="fee_low">Fee: Low to High</option>
                <option value="fee_high">Fee: High to Low</option>
              </select>
              <button className="btn btn-primary" onClick={() => setShowCompare(true)} disabled={compareIds.length === 0}>
                <ArrowLeftRight size={15} /> Compare Selected ({compareIds.length}/3)
              </button>
            </div>
          </div>

          <div className="grid-2">
            {institutes.map((i) => (
              <div className="card card-media" key={i._id}>
                <div style={{ position: 'relative' }}>
                  <img
                    src={i.imageUrl || FALLBACK_IMG}
                    alt={i.instituteName}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = FALLBACK_IMG;
                    }}
                  />
                  <span className="badge badge-verified" style={{ position: 'absolute', top: 12, left: 12 }}>
                    <ShieldCheck size={12} /> {i.verificationStatus}
                  </span>
                </div>
                <div className="card-body">
                  <h3 style={{ fontSize: 17 }}>{i.instituteName}</h3>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                    <span style={{ fontSize: 13, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Star size={13} fill="#f59e0b" color="#f59e0b" /> <strong>{i.averageRating}</strong> ({i.totalReviews} reviews)
                    </span>
                    <strong style={{ color: 'var(--navy)', fontSize: 14 }}>Rs. {i.minFee.toLocaleString()} / month</strong>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                    {i.facilities?.slice(0, 4).map((f) => <span className="badge" key={f} style={{ fontSize: 11 }}>{f}</span>)}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: 14 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 500, cursor: 'pointer', marginBottom: 0 }}>
                      <input type="checkbox" style={{ width: 'auto' }} checked={compareIds.includes(i._id)} onChange={() => toggleCompare(i._id)} />
                      Compare
                    </label>
                    <button
                      className="btn btn-primary"
                      style={{ padding: '7px 14px', fontSize: 13 }}
                      onClick={() => {
                        if (!compareIds.includes(i._id)) toggleCompare(i._id);
                        setShowCompare(true);
                      }}
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
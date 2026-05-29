import { useState, useEffect } from 'react';
import { ShieldPlus, Crown, Users, UserCheck, Code2, ChevronRight } from 'lucide-react';
import api from '../api';

// Hierarchy metadata (visual only)
const ROLE_META = {
  CEO:  { level: 1, color: '#fbbf24', bg: '#fffbeb', icon: Crown,     label: 'Full Access',        can: 'All roles' },
  HR:   { level: 2, color: '#818cf8', bg: '#eef2ff', icon: Users,     label: 'HR Access',          can: 'TL & ASE' },
  TL:   { level: 3, color: '#34d399', bg: '#ecfdf5', icon: UserCheck, label: 'Team Lead Access',   can: 'ASE only' },
  ASE:  { level: 4, color: '#94a3b8', bg: '#f8fafc', icon: Code2,     label: 'Individual Contributor', can: 'None' },
};

const getLevelBadge = (role) => {
  const meta = ROLE_META[role.name?.toUpperCase()] ?? null;
  if (!meta) return { color: '#6366f1', bg: '#eef2ff', label: `Level ${role.level ?? '?'}`, can: '—' };
  return meta;
};

const HierarchyTree = () => (
  <div style={{
    background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
    borderRadius: '16px',
    padding: '1.5rem 2rem',
    marginBottom: '1.5rem',
    color: '#fff',
  }}>
    <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '1.2rem', opacity: 0.9, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
      Access Hierarchy
    </h3>
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
      {[
        { name: 'CEO', color: '#fbbf24', desc: 'All users' },
        { name: 'HR',  color: '#818cf8', desc: 'TL & ASE' },
        { name: 'TL',  color: '#34d399', desc: 'ASE only' },
        { name: 'ASE', color: '#94a3b8', desc: 'No access' },
      ].map((r, i, arr) => (
        <div key={r.name} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ textAlign: 'center' }}>
            <span style={{
              display: 'inline-block',
              background: r.color + '22',
              border: `2px solid ${r.color}`,
              color: r.color,
              borderRadius: '8px',
              padding: '0.3rem 0.9rem',
              fontWeight: 700,
              fontSize: '0.9rem',
            }}>{r.name}</span>
            <div style={{ fontSize: '0.7rem', opacity: 0.6, marginTop: '0.2rem', color: '#cbd5e1' }}>{r.desc}</div>
          </div>
          {i < arr.length - 1 && <ChevronRight size={20} style={{ color: '#94a3b8', flexShrink: 0, marginBottom: '1rem' }} />}
        </div>
      ))}
    </div>
  </div>
);

const RolesList = () => {
  const [roles, setRoles]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData]   = useState({ name: '', level: 99, description: '' });

  useEffect(() => { fetchRoles(); }, []);

  const fetchRoles = async () => {
    try {
      setLoading(true);
      const res = await api.get('/roles');
      setRoles(res.data);
    } catch (err) {
      console.error('Error fetching roles:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSeedRoles = async () => {
    setSeeding(true);
    setSeedMsg('');
    try {
      const res = await api.post('/roles/seed');
      const seeded = res.data.seeded;
      setSeedMsg(seeded.length > 0
        ? `✅ Created: ${seeded.join(', ')}`
        : '✅ All hierarchy roles already exist');
      fetchRoles();
    } catch {
      setSeedMsg('❌ Failed to seed roles');
    } finally {
      setSeeding(false);
      setTimeout(() => setSeedMsg(''), 4000);
    }
  };

  const handleCreateRole = async (e) => {
    e.preventDefault();
    try {
      await api.post('/roles/', formData);
      setShowModal(false);
      setFormData({ name: '', level: 99, description: '' });
      fetchRoles();
    } catch (err) {
      alert(err.response?.data?.detail || 'Error creating role');
    }
  };

  const hierarchyRoles = ['CEO', 'HR', 'TL', 'ASE'];
  const hasAllHierarchy = hierarchyRoles.every(h => roles.some(r => r.name?.toUpperCase() === h));

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Roles Management</h1>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          {!hasAllHierarchy && (
            <button
              className="btn btn-secondary"
              onClick={handleSeedRoles}
              disabled={seeding}
              style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: '#fff', border: 'none' }}
            >
              {seeding ? '⏳ Seeding…' : '⚡ Seed Hierarchy Roles'}
            </button>
          )}
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <ShieldPlus size={18} />
            <span>Add Role</span>
          </button>
        </div>
      </div>

      {seedMsg && (
        <div style={{
          background: seedMsg.startsWith('✅') ? '#ecfdf5' : '#fef2f2',
          border: `1px solid ${seedMsg.startsWith('✅') ? '#6ee7b7' : '#fca5a5'}`,
          borderRadius: '10px', padding: '0.75rem 1.25rem', marginBottom: '1rem',
          color: seedMsg.startsWith('✅') ? '#065f46' : '#991b1b', fontWeight: 500,
        }}>{seedMsg}</div>
      )}

      <HierarchyTree />

      <div className="card">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}><span className="loader"></span></div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Role Name</th>
                  <th>Level</th>
                  <th>Can Access</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {roles.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                      No roles found. Click "Seed Hierarchy Roles" to add CEO, HR, TL & ASE.
                    </td>
                  </tr>
                ) : (
                  roles.map(role => {
                    const meta = getLevelBadge(role);
                    return (
                      <tr key={role.id}>
                        <td style={{ width: '80px' }}>#{role.id}</td>
                        <td style={{ fontWeight: 600 }}>
                          <span style={{
                            display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                            background: meta.bg, color: meta.color,
                            padding: '0.3rem 0.75rem', borderRadius: '20px',
                            fontWeight: 700, fontSize: '0.85rem',
                          }}>
                            {role.name}
                          </span>
                        </td>
                        <td>
                          <span style={{
                            background: '#f1f5f9', color: '#475569',
                            padding: '0.2rem 0.6rem', borderRadius: '6px',
                            fontSize: '0.8rem', fontWeight: 600,
                          }}>
                            {role.level === 99 ? 'Custom' : `L${role.level}`}
                          </span>
                        </td>
                        <td>
                          <span style={{
                            background: meta.bg, color: meta.color,
                            padding: '0.2rem 0.75rem', borderRadius: '20px',
                            fontSize: '0.8rem', fontWeight: 500,
                          }}>
                            {meta.can}
                          </span>
                        </td>
                        <td style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                          {role.description || '—'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div className="card" style={{ width: '100%', maxWidth: '480px', margin: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 600 }}>Create Custom Role</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.5rem' }}>&times;</button>
            </div>
            <form onSubmit={handleCreateRole}>
              <div className="form-group">
                <label className="form-label">Role Name</label>
                <input required type="text" className="form-input" value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. Manager" />
              </div>
              <div className="form-group">
                <label className="form-label">Hierarchy Level</label>
                <select className="form-input" value={formData.level}
                  onChange={e => setFormData({ ...formData, level: parseInt(e.target.value) })}>
                  <option value={1}>1 – CEO (Full access)</option>
                  <option value={2}>2 – HR (Access TL & ASE)</option>
                  <option value={3}>3 – TL (Access ASE)</option>
                  <option value={4}>4 – ASE (No sub-access)</option>
                  <option value={99}>Custom (no hierarchy)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Description (optional)</label>
                <input type="text" className="form-input" value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })} placeholder="Short description…" />
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Role</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RolesList;

import { useState, useEffect } from 'react';
import { UserPlus, Search, Edit2, Eye, Crown, Users, UserCheck, Code2, RefreshCw, Trash2, ShieldAlert } from 'lucide-react';
import api from '../api';

const ROLE_ICONS = { CEO: Crown, HR: Users, TL: UserCheck, ASE: Code2 };
const ROLE_COLORS = {
  CEO: { color: '#fbbf24', bg: '#fffbeb' },
  HR:  { color: '#818cf8', bg: '#eef2ff' },
  TL:  { color: '#34d399', bg: '#ecfdf5' },
  ASE: { color: '#94a3b8', bg: '#f8fafc' },
};

const getRoleStyle = (roleName) => {
  const key = roleName?.toUpperCase();
  return ROLE_COLORS[key] ?? { color: '#6366f1', bg: '#eef2ff' };
};

const UsersList = ({ user }) => {
  const [users, setUsers]           = useState([]);
  const [roles, setRoles]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');

  // Create user modal
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData]   = useState({ 
    username: '', email: '', password: '', role_id: 1, 
    full_name: '', phone_number: '', department: '', employee_id: '' 
  });

  // Edit modal
  const [editModal, setEditModal] = useState(false);
  const [editData, setEditData]   = useState(null);

  // Delete modal
  const [deleteModal, setDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [usersRes, rolesRes] = await Promise.all([
        api.get('/users'),
        api.get('/roles'),
      ]);
      setUsers(usersRes.data);
      setRoles(rolesRes.data);
      
      const currentRoleObj = rolesRes.data.find(r => r.name === user.role);
      const creatableRoles = rolesRes.data.filter(r => currentRoleObj && r.level > currentRoleObj.level);
      if (creatableRoles.length > 0) {
        setFormData(prev => ({ ...prev, role_id: creatableRoles[0].id }));
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/users');
      setUsers(res.data);
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  const getRoleName = (roleId) => {
    const role = roles.find(r => r.id === roleId);
    return role ? role.name : 'Unknown';
  };

  const getRoleLevel = (roleId) => {
    const role = roles.find(r => r.id === roleId);
    return role ? role.level : 99;
  };

  const currentRoleObj = roles.find(r => r.name === user.role);
  const currentRoleLevel = currentRoleObj ? currentRoleObj.level : 99;
  
  // ASE cannot create users
  const canCreate = user.role !== 'ASE';
  
  const creatableRoles = roles.filter(r => r.level > currentRoleLevel);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users/', formData);
      setShowModal(false);
      setFormData({ 
        username: '', email: '', password: '', role_id: creatableRoles[0]?.id || 1,
        full_name: '', phone_number: '', department: '', employee_id: ''
      });
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.detail || 'Error creating user');
    }
  };

  const handleEditUser = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/users/${editData.id}`, editData);
      setEditModal(false);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.detail || 'Error updating user');
    }
  };

  const handleDeleteUser = async () => {
    try {
      await api.delete(`/users/${userToDelete.id}`);
      setDeleteModal(false);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.detail || 'Error deleting user');
    }
  };

  const filteredUsers = users.filter(u =>
    (u.username?.toLowerCase() || '').includes(search.toLowerCase()) ||
    (u.email?.toLowerCase() || '').includes(search.toLowerCase()) ||
    (u.full_name?.toLowerCase() || '').includes(search.toLowerCase()) ||
    (u.department?.toLowerCase() || '').includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Users Management</h1>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-secondary" onClick={fetchUsers} title="Refresh">
            <RefreshCw size={16} />
          </button>
          {canCreate && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <UserPlus size={18} />
              <span>Add User</span>
            </button>
          )}
        </div>
      </div>

      <div className="card">
        <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem' }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
            <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            <input
              type="text"
              className="form-input"
              placeholder="Search by name, email, department..."
              style={{ paddingLeft: '2.5rem' }}
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}><span className="loader"></span></div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Employee Info</th>
                  <th>Contact</th>
                  <th>Department</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>
                      No users found
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map(u => {
                    const roleName = getRoleName(u.role_id);
                    const style = getRoleStyle(roleName);
                    const canEdit = user.role !== 'ASE' && currentRoleLevel < getRoleLevel(u.role_id);
                    const canDelete = user.role !== 'ASE' && currentRoleLevel < getRoleLevel(u.role_id) && u.id !== user.id;

                    return (
                      <tr key={u.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--primary-color)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                              {(u.full_name || u.username).charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div style={{ fontWeight: 600 }}>{u.full_name || u.username}</div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>ID: {u.employee_id || 'N/A'}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ fontSize: '0.875rem' }}>{u.email}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{u.phone_number || 'No phone'}</div>
                        </td>
                        <td>{u.department || 'N/A'}</td>
                        <td>
                          <span style={{
                            background: style.bg, color: style.color,
                            padding: '0.25rem 0.75rem', borderRadius: '20px',
                            fontWeight: 700, fontSize: '0.8rem',
                          }}>
                            {roleName}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${u.is_active ? 'badge-active' : ''}`}>
                            {u.is_active ? 'Active' : 'Blocked'}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            {canEdit && (
                              <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }} onClick={() => { setEditData({ ...u }); setEditModal(true); }}>
                                <Edit2 size={16} />
                              </button>
                            )}
                            {canDelete && (
                              <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', color: 'var(--danger-color)', borderColor: 'rgba(239, 68, 68, 0.2)' }} onClick={() => { setUserToDelete(u); setDeleteModal(true); }}>
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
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

      {/* ── Create User Modal ── */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div className="card" style={{ width: '100%', maxWidth: '600px', margin: '1rem', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Create New User</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.5rem' }}>&times;</button>
            </div>
            <form onSubmit={handleCreateUser}>
              <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Full Name</label>
                  <input required type="text" className="form-input" value={formData.full_name} onChange={e => setFormData({ ...formData, full_name: e.target.value })} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Username</label>
                  <input required type="text" className="form-input" value={formData.username} onChange={e => setFormData({ ...formData, username: e.target.value })} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Email</label>
                  <input required type="email" className="form-input" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Password</label>
                  <input required type="password" className="form-input" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Phone Number</label>
                  <input type="text" className="form-input" value={formData.phone_number} onChange={e => setFormData({ ...formData, phone_number: e.target.value })} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Employee ID</label>
                  <input type="text" className="form-input" value={formData.employee_id} onChange={e => setFormData({ ...formData, employee_id: e.target.value })} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Department</label>
                  <input type="text" className="form-input" value={formData.department} onChange={e => setFormData({ ...formData, department: e.target.value })} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Role</label>
                  <select className="form-input" value={formData.role_id} onChange={e => setFormData({ ...formData, role_id: parseInt(e.target.value) })}>
                    {creatableRoles.map(role => (
                      <option key={role.id} value={role.id}>{role.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create User</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Edit User Modal ── */}
      {editModal && editData && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div className="card" style={{ width: '100%', maxWidth: '600px', margin: '1rem', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Edit User</h2>
              <button onClick={() => setEditModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.5rem' }}>&times;</button>
            </div>
            <form onSubmit={handleEditUser}>
              <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Full Name</label>
                  <input required type="text" className="form-input" value={editData.full_name || ''} onChange={e => setEditData({ ...editData, full_name: e.target.value })} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Username</label>
                  <input required type="text" className="form-input" value={editData.username} onChange={e => setEditData({ ...editData, username: e.target.value })} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Email</label>
                  <input required type="email" className="form-input" value={editData.email} onChange={e => setEditData({ ...editData, email: e.target.value })} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Reset Password</label>
                  <input type="password" placeholder="Leave blank to keep current" className="form-input" onChange={e => setEditData({ ...editData, password: e.target.value })} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Phone Number</label>
                  <input type="text" className="form-input" value={editData.phone_number || ''} onChange={e => setEditData({ ...editData, phone_number: e.target.value })} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Employee ID</label>
                  <input type="text" className="form-input" value={editData.employee_id || ''} onChange={e => setEditData({ ...editData, employee_id: e.target.value })} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Department</label>
                  <input type="text" className="form-input" value={editData.department || ''} onChange={e => setEditData({ ...editData, department: e.target.value })} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Role</label>
                  <select className="form-input" value={editData.role_id} onChange={e => setEditData({ ...editData, role_id: parseInt(e.target.value) })}>
                    {creatableRoles.map(role => (
                      <option key={role.id} value={role.id}>{role.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0, gridColumn: '1 / -1' }}>
                  <label className="form-label">Status</label>
                  <select className="form-input" value={editData.is_active ? 'true' : 'false'} onChange={e => setEditData({ ...editData, is_active: e.target.value === 'true' })}>
                    <option value="true">Active</option>
                    <option value="false">Blocked</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setEditModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation Modal ── */}
      {deleteModal && userToDelete && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div className="card" style={{ width: '100%', maxWidth: '400px', margin: '1rem', textAlign: 'center' }}>
            <ShieldAlert size={48} style={{ color: 'var(--danger-color)', margin: '0 auto 1rem auto' }} />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>Delete User?</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Are you sure you want to delete <strong>{userToDelete.full_name || userToDelete.username}</strong>? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setDeleteModal(false)}>Cancel</button>
              <button type="button" className="btn btn-primary" style={{ backgroundColor: 'var(--danger-color)' }} onClick={handleDeleteUser}>Delete User</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersList;

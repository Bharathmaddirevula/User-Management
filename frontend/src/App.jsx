import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { Users, Shield, Activity, Home, Menu, Settings, DollarSign, Calendar, Briefcase, FileText, ChevronDown, Lock, Bell, Clock, CalendarCheck, BarChart2, User, Users2, Scan } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import UsersList from './pages/UsersList';
import RolesList from './pages/RolesList';
import ActivityLogs from './pages/ActivityLogs';
import FeaturesConfig from './pages/FeaturesConfig';
import SalaryPayroll from './pages/SalaryPayroll';
import Meetings from './pages/Meetings';
import Projects from './pages/Projects';
import Reports from './pages/Reports';
import Login from './pages/Login';
import Signup from './pages/Signup';
import OCRVerification from './pages/OCRVerification';
import api from './api';

// Generic placeholder for new requested features
const PlaceholderPage = ({ title, description }) => (
  <div className="animate-fade-in" style={{ padding: '2rem', textAlign: 'center', marginTop: '4rem' }}>
    <h1 style={{ fontSize: '2rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>{title}</h1>
    <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>{description}</p>
    <div style={{ marginTop: '2rem', padding: '3rem', backgroundColor: 'var(--bg-secondary)', borderRadius: '12px', border: '1px dashed var(--border-color)' }}>
      <p style={{ color: 'var(--text-secondary)' }}>This module is currently under construction.</p>
    </div>
  </div>
);

// Reusable component to block access if feature is disabled
const ProtectedFeature = ({ children, featureKey, features }) => {
  // If no featureKey is required, or the feature is enabled, allow access
  const isEnabled = featureKey === null || features.some(f => f.key === featureKey && f.enabled);

  if (!isEnabled) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center' }}>
        <Lock size={64} style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }} />
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--danger-color)' }}>Access Restricted</h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
          This feature has been disabled by the CEO.
        </p>
      </div>
    );
  }

  return children;
};

const SIDEBAR_MENUS = {
  CEO: [
    { path: '/', name: 'Dashboard', icon: Home, featureKey: 'dashboard' },
    { path: '/users', name: 'Users', icon: Users, featureKey: 'employee_management' },
    { path: '/roles', name: 'Roles', icon: Shield, featureKey: 'security' },
    { path: '/salary', name: 'Payroll', icon: DollarSign, featureKey: 'salary' },
    { path: '/meetings', name: 'Meetings', icon: Calendar, featureKey: 'meetings' },
    { path: '/projects', name: 'Projects', icon: Briefcase, featureKey: 'projects' },
    { path: '/reports', name: 'Reports', icon: FileText, featureKey: 'reports' },
    { path: '/ocr', name: 'OCR Verification', icon: Scan, featureKey: null },
    { path: '/logs', name: 'Security', icon: Activity, featureKey: 'security' },
    { path: '/settings', name: 'Settings', icon: Settings, featureKey: null },
  ],
  HR: [
    { path: '/', name: 'Dashboard', icon: Home, featureKey: 'dashboard' },
    { path: '/users', name: 'Employees', icon: Users, featureKey: 'employee_management' },
    { path: '/attendance', name: 'Attendance', icon: Clock, featureKey: 'dashboard' },
    { path: '/leave', name: 'Leave Approval', icon: CalendarCheck, featureKey: 'dashboard' },
    { path: '/interviews', name: 'Interviews', icon: Users2, featureKey: 'employee_management' },
    { path: '/reports', name: 'Reports', icon: FileText, featureKey: 'reports' },
    { path: '/meetings', name: 'Meetings', icon: Calendar, featureKey: 'meetings' },
  ],
  TL: [
    { path: '/', name: 'Dashboard', icon: Home, featureKey: 'dashboard' },
    { path: '/users', name: 'Team Members', icon: Users, featureKey: 'employee_management' },
    { path: '/projects', name: 'Sprint Board', icon: Briefcase, featureKey: 'projects' },
    { path: '/meetings', name: 'Team Meetings', icon: Calendar, featureKey: 'meetings' },
    { path: '/performance', name: 'Team Performance', icon: BarChart2, featureKey: 'reports' },
    { path: '/notifications', name: 'Notifications', icon: Bell, featureKey: null },
  ],
  ASE: [
    { path: '/', name: 'Dashboard', icon: Home, featureKey: 'dashboard' },
    { path: '/projects', name: 'Assigned Tasks', icon: Briefcase, featureKey: 'projects' },
    { path: '/attendance', name: 'Attendance', icon: Clock, featureKey: 'dashboard' },
    { path: '/leave', name: 'Apply Leave', icon: CalendarCheck, featureKey: 'dashboard' },
    { path: '/meetings', name: 'Meetings', icon: Calendar, featureKey: 'meetings' },
    { path: '/notifications', name: 'Notifications', icon: Bell, featureKey: null },
    { path: '/profile', name: 'Edit Profile', icon: User, featureKey: null },
  ]
};

const Sidebar = ({ features, user }) => {
  const location = useLocation();
  const allNavItems = SIDEBAR_MENUS[user?.role] || SIDEBAR_MENUS.ASE;

  const enabledFeatureKeys = new Set(features.filter(f => f.enabled).map(f => f.key));

  const visibleNavItems = allNavItems.filter(
    item => item.featureKey === null || enabledFeatureKeys.has(item.featureKey)
  );

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <Shield size={28} />
        <span>User Management</span>
      </div>
      <nav className="sidebar-nav">
        {visibleNavItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
          >
            <item.icon size={20} />
            <span>{item.name}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
};

const Topbar = ({ user, onLogout, features, toggleFeature }) => {
  const [showFeatures, setShowFeatures] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const dropdownRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowFeatures(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfile(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  }, [darkMode]);

  return (
    <header className="topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button className="btn btn-secondary" style={{ padding: '0.5rem', border: 'none' }}>
          <Menu size={24} />
        </button>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        
        {user.role === 'CEO' && (
          <div className="features-dropdown-container" ref={dropdownRef} style={{ position: 'relative' }}>
            <button 
              className="btn btn-secondary" 
              onClick={() => setShowFeatures(!showFeatures)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <Settings size={18} /> CEO Controls <ChevronDown size={16} />
            </button>
            
            {showFeatures && (
              <div className="features-dropdown">
                <div className="dropdown-header">Toggle Features</div>
                <div className="dropdown-body">
                  {features.map(f => (
                    <div key={f.id} className="dropdown-item" onClick={(e) => e.stopPropagation()}>
                      <span>{f.name}</span>
                      <label className="toggle-switch small" onClick={(e) => e.stopPropagation()}>
                        <input 
                          type="checkbox" 
                          checked={f.enabled} 
                          onChange={() => toggleFeature(f.id, f.enabled)} 
                        />
                        <span className="toggle-slider"></span>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        
        <button className="btn btn-secondary" style={{ padding: '0.5rem', border: 'none', borderRadius: '50%' }} onClick={() => setDarkMode(!darkMode)} title="Toggle Dark Mode">
          <Activity size={20} />
        </button>

        <button className="btn btn-secondary" style={{ padding: '0.5rem', border: 'none', borderRadius: '50%' }} title="Notifications">
          <Bell size={20} />
        </button>

        <div className="profile-dropdown-container" ref={profileRef} style={{ position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }} onClick={() => setShowProfile(!showProfile)}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{user.username}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{user.role}</div>
            </div>
            <div 
              style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--primary-color)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}
            >
              {user.username.charAt(0)}
            </div>
          </div>
          
          {showProfile && (
            <div className="features-dropdown" style={{ right: 0, width: '200px' }}>
              <div className="dropdown-item" style={{ cursor: 'pointer' }}>Profile Settings</div>
              <div className="dropdown-item" style={{ cursor: 'pointer' }} onClick={onLogout}>Logout</div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

const Layout = ({ children, features, user, onLogout, toggleFeature }) => {
  return (
    <div className="app-container">
      <Sidebar features={features} user={user} />
      <main className="main-content">
        <Topbar user={user} onLogout={onLogout} features={features} toggleFeature={toggleFeature} />
        <div className="page-container">
          {children}
        </div>
      </main>
    </div>
  );
};

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'signup'
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeatures();
  }, []);

  const fetchFeatures = async () => {
    try {
      const response = await api.get('/features/');
      setFeatures(response.data);
    } catch (error) {
      console.error('Failed to load features', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFeature = async (id, currentStatus) => {
    // Optimistic update for instant UI feedback
    setFeatures(prev => prev.map(f => 
      f.id === id ? { ...f, enabled: !currentStatus } : f
    ));

    try {
      await api.put(`/features/${id}`, { enabled: !currentStatus });
    } catch (error) {
      console.error('Error updating feature:', error);
      // Revert on failure
      setFeatures(prev => prev.map(f => 
        f.id === id ? { ...f, enabled: currentStatus } : f
      ));
    }
  };

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading application...</div>;
  }

  if (!currentUser) {
    if (authMode === 'login') {
      return <Login onLogin={setCurrentUser} onSwitchToSignup={() => setAuthMode('signup')} />;
    } else {
      return <Signup onSignupSuccess={setCurrentUser} onSwitchToLogin={() => setAuthMode('login')} />;
    }
  }

  return (
    <BrowserRouter>
      <Layout features={features} user={currentUser} onLogout={() => setCurrentUser(null)} toggleFeature={toggleFeature}>
        <Routes>
          <Route path="/" element={<ProtectedFeature featureKey="dashboard" features={features}><Dashboard user={currentUser} /></ProtectedFeature>} />
          <Route path="/users" element={<ProtectedFeature featureKey="employee_management" features={features}><UsersList user={currentUser} /></ProtectedFeature>} />
          <Route path="/roles" element={<ProtectedFeature featureKey="security" features={features}><RolesList user={currentUser} /></ProtectedFeature>} />
          <Route path="/logs" element={<ProtectedFeature featureKey="security" features={features}><ActivityLogs user={currentUser} /></ProtectedFeature>} />
          <Route path="/salary" element={<ProtectedFeature featureKey="salary" features={features}><SalaryPayroll user={currentUser} /></ProtectedFeature>} />
          <Route path="/meetings" element={<ProtectedFeature featureKey="meetings" features={features}><Meetings user={currentUser} /></ProtectedFeature>} />
          <Route path="/projects" element={<ProtectedFeature featureKey="projects" features={features}><Projects user={currentUser} /></ProtectedFeature>} />
          <Route path="/reports" element={<ProtectedFeature featureKey="reports" features={features}><Reports user={currentUser} /></ProtectedFeature>} />
          <Route path="/ocr" element={
            currentUser.role === 'CEO' 
              ? <OCRVerification user={currentUser} /> 
              : <Navigate to="/" />
          } />
          
          {/* New Feature Routes mapped to placeholders */}
          <Route path="/attendance" element={<ProtectedFeature featureKey="dashboard" features={features}><PlaceholderPage title="Attendance Management" description="Check-in, check-out, and track attendance records." /></ProtectedFeature>} />
          <Route path="/leave" element={<ProtectedFeature featureKey="dashboard" features={features}><PlaceholderPage title="Leave Management" description="Apply for leaves and manage approvals." /></ProtectedFeature>} />
          <Route path="/interviews" element={<ProtectedFeature featureKey="employee_management" features={features}><PlaceholderPage title="Schedule Interviews" description="Manage upcoming candidate interviews." /></ProtectedFeature>} />
          <Route path="/performance" element={<ProtectedFeature featureKey="reports" features={features}><PlaceholderPage title="Team Performance" description="Track and review team metrics." /></ProtectedFeature>} />
          <Route path="/notifications" element={<PlaceholderPage title="Notifications" description="View your latest alerts and messages." />} />
          <Route path="/profile" element={<PlaceholderPage title="Edit Profile" description="Update your personal information." />} />

          {/* Only CEO should access the full settings page */}
          <Route path="/settings" element={
            currentUser.role === 'CEO' 
              ? <FeaturesConfig features={features} setFeatures={setFeatures} /> 
              : <Navigate to="/" />
          } />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;

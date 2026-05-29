import { useState, useEffect } from 'react';
import { Users, Shield, Activity } from 'lucide-react';
import api from '../api';

const StatCard = ({ title, value, icon: Icon, color }) => (
  <div className="card animate-fade-in" style={{ borderLeft: `4px solid ${color}` }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <p style={{ color: 'var(--text-secondary)', fontWeight: 500, marginBottom: '0.5rem' }}>{title}</p>
        <h3 style={{ fontSize: '2rem', fontWeight: 700, margin: 0 }}>{value}</h3>
      </div>
      <div style={{ padding: '0.75rem', backgroundColor: `${color}20`, borderRadius: '0.5rem', color }}>
        <Icon size={24} />
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState({ users: 0, roles: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [usersRes, rolesRes] = await Promise.all([
          api.get('/users'),
          api.get('/roles')
        ]);
        setStats({
          users: usersRes.data.length,
          roles: rolesRes.data.length,
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard Overview</h1>
      </div>
      
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}><span className="loader"></span></div>
      ) : (
        <div className="grid grid-cols-3">
          <StatCard title="Total Users" value={stats.users} icon={Users} color="var(--primary-color)" />
          <StatCard title="Total Roles" value={stats.roles} icon={Shield} color="var(--success-color)" />
          <StatCard title="Active Sessions" value="-" icon={Activity} color="var(--danger-color)" />
        </div>
      )}

      <div className="card animate-fade-in" style={{ marginTop: '2rem' }}>
        <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Welcome to User Management</h3>
        <p style={{ color: 'var(--text-secondary)' }}>
          Manage your users, assign roles, and track activities from this centralized dashboard.
          Navigate through the sidebar to explore different modules.
        </p>
      </div>
    </div>
  );
};

export default Dashboard;

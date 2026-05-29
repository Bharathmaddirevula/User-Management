import React, { useState, useEffect } from 'react';
import { Settings, CheckCircle, XCircle } from 'lucide-react';
import api from '../api';

const FeaturesConfig = ({ features, setFeatures }) => {
  const [activeTab, setActiveTab] = useState('CEO');

  const toggleFeature = async (id, currentStatus) => {
    // Optimistic update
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

  const roleGroups = {
    CEO: ['dashboard', 'security', 'reports'],
    HR: ['employee_management', 'salary', 'meetings'],
    TL: ['projects'],
    ASE: [] // Add ASE features later
  };

  // No loading state needed here as it's handled by App

  // Filter features based on active tab
  const activeFeatures = features.filter(f => roleGroups[activeTab]?.includes(f.key));

  return (
    <div className="settings-container animate-fade-in">
      <div className="settings-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Settings size={28} /> Feature Controls
          </h1>
          <p className="subtitle">Manage role-specific features and modules across the application.</p>
        </div>
      </div>

      <div className="tabs-container">
        {Object.keys(roleGroups).map((role) => (
          <button
            key={role}
            className={`tab-button ${activeTab === role ? 'active' : ''}`}
            onClick={() => setActiveTab(role)}
          >
            {role} Features
          </button>
        ))}
      </div>

      <div className="features-grid">
        {activeFeatures.length === 0 ? (
          <div className="empty-state">No specific features assigned to this role yet.</div>
        ) : (
          activeFeatures.map((feature) => (
            <div key={feature.id} className="feature-card">
              <div className="feature-info">
                <h3>{feature.name}</h3>
                <span className="feature-key">{feature.key}</span>
              </div>
              <div className="feature-action">
                <label className="toggle-switch">
                  <input 
                    type="checkbox" 
                    checked={feature.enabled} 
                    onChange={() => toggleFeature(feature.id, feature.enabled)} 
                  />
                  <span className="toggle-slider"></span>
                </label>
                <span className={`status-label ${feature.enabled ? 'enabled' : 'disabled'}`}>
                  {feature.enabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default FeaturesConfig;

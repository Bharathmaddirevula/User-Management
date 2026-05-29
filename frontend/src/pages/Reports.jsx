import React from 'react';
import { FileText, Download, Filter, BarChart2, PieChart, Activity, Users, DollarSign } from 'lucide-react';

const Reports = () => {
  const reportCategories = [
    { id: 1, title: 'Employee Performance', icon: Users, description: 'KPIs, attendance, and evaluation metrics.', color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.1)' },
    { id: 2, title: 'Financial Summary', icon: DollarSign, description: 'Payroll expenses, tax deductions, and bonuses.', color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)' },
    { id: 3, title: 'Project Analytics', icon: Activity, description: 'Completion rates, delays, and resource allocation.', color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.1)' },
    { id: 4, title: 'System Access Logs', icon: FileText, description: 'Login history, role changes, and security events.', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)' },
  ];

  const recentReports = [
    { id: 1, name: 'Q3 Financial Overview.pdf', date: 'Oct 20, 2026', size: '2.4 MB', type: 'PDF' },
    { id: 2, name: 'September Employee Attendance.xlsx', date: 'Oct 02, 2026', size: '1.1 MB', type: 'Excel' },
    { id: 3, name: 'Project Milestone Status.pdf', date: 'Sep 28, 2026', size: '3.8 MB', type: 'PDF' },
    { id: 4, name: 'Security Audit Log - Last 30 Days.csv', date: 'Sep 25, 2026', size: '450 KB', type: 'CSV' },
  ];

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports & Analytics</h1>
          <p className="subtitle">Generate, view, and download comprehensive business reports.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-secondary">
            <Filter size={18} />
            Filter
          </button>
          <button className="btn btn-primary">
            <BarChart2 size={18} />
            Custom Report
          </button>
        </div>
      </div>

      <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem' }}>Report Categories</h2>
      <div className="grid grid-cols-4" style={{ marginBottom: '2.5rem' }}>
        {reportCategories.map(category => (
          <div key={category.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', cursor: 'pointer', transition: 'all 0.2s' }} className="card feature-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ padding: '0.75rem', backgroundColor: category.bg, borderRadius: '0.5rem', color: category.color }}>
                <category.icon size={24} />
              </div>
              <button className="btn btn-secondary" style={{ padding: '0.25rem', border: 'none', color: 'var(--text-secondary)' }}>
                <PieChart size={18} />
              </button>
            </div>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '0.25rem' }}>{category.title}</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                {category.description}
              </p>
            </div>
            <button className="btn btn-secondary" style={{ width: '100%', marginTop: 'auto', padding: '0.5rem' }}>
              Generate
            </button>
          </div>
        ))}
      </div>

      <div className="card table-container">
        <div style={{ padding: '0 0 1rem 0', borderBottom: '1px solid var(--border-color)', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600' }}>Recently Generated</h2>
          <button className="btn btn-secondary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem', border: 'none' }}>View All</button>
        </div>
        <table>
          <thead>
            <tr>
              <th>File Name</th>
              <th>Format</th>
              <th>Generated Date</th>
              <th>Size</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {recentReports.map((report) => (
              <tr key={report.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <FileText size={18} style={{ color: 'var(--text-secondary)' }} />
                    <span style={{ fontWeight: '500' }}>{report.name}</span>
                  </div>
                </td>
                <td>
                  <span className="badge" style={{ 
                    backgroundColor: report.type === 'PDF' ? 'rgba(239, 68, 68, 0.1)' : 
                                     report.type === 'Excel' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(99, 102, 241, 0.1)',
                    color: report.type === 'PDF' ? 'var(--danger-color)' : 
                           report.type === 'Excel' ? 'var(--success-color)' : 'var(--primary-color)'
                  }}>
                    {report.type}
                  </span>
                </td>
                <td style={{ color: 'var(--text-secondary)' }}>{report.date}</td>
                <td style={{ color: 'var(--text-secondary)' }}>{report.size}</td>
                <td style={{ textAlign: 'right' }}>
                  <button className="btn btn-secondary" style={{ padding: '0.375rem 0.75rem', fontSize: '0.875rem' }}>
                    <Download size={16} />
                    Download
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Reports;

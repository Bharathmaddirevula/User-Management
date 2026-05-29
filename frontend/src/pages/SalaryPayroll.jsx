import React from 'react';
import { DollarSign, Download, FileText, TrendingUp, Users, CheckCircle } from 'lucide-react';

const SalaryPayroll = () => {
  const payrollData = [
    { id: 1, employee: 'Alice Johnson', role: 'Senior Developer', salary: '$8,500', bonus: '$500', tax: '$1,800', net: '$7,200', status: 'Paid' },
    { id: 2, employee: 'Bob Smith', role: 'UI Designer', salary: '$6,200', bonus: '$200', tax: '$1,200', net: '$5,200', status: 'Paid' },
    { id: 3, employee: 'Charlie Davis', role: 'Project Manager', salary: '$7,800', bonus: '$1,000', tax: '$1,900', net: '$6,900', status: 'Pending' },
    { id: 4, employee: 'Diana Evans', role: 'QA Engineer', salary: '$5,500', bonus: '$0', tax: '$1,000', net: '$4,500', status: 'Pending' },
  ];

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Salary & Payroll</h1>
          <p className="subtitle">Manage employee compensation, generate payslips, and track payroll expenses.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-secondary">
            <Download size={18} />
            Export CSV
          </button>
          <button className="btn btn-primary">
            <DollarSign size={18} />
            Run Payroll
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3" style={{ marginBottom: '2rem' }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Total Payroll (Oct)</span>
            <div style={{ padding: '0.5rem', backgroundColor: 'rgba(99, 102, 241, 0.1)', borderRadius: '0.5rem', color: 'var(--primary-color)' }}>
              <DollarSign size={20} />
            </div>
          </div>
          <div>
            <div style={{ fontSize: '2rem', fontWeight: '700' }}>$124,500</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', fontSize: '0.875rem', color: 'var(--success-color)' }}>
              <TrendingUp size={16} />
              <span>+2.4% from last month</span>
            </div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Employees Paid</span>
            <div style={{ padding: '0.5rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', borderRadius: '0.5rem', color: 'var(--success-color)' }}>
              <Users size={20} />
            </div>
          </div>
          <div>
            <div style={{ fontSize: '2rem', fontWeight: '700' }}>42 / 45</div>
            <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              3 payments pending approval
            </div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Upcoming Taxes</span>
            <div style={{ padding: '0.5rem', backgroundColor: 'rgba(245, 158, 11, 0.1)', borderRadius: '0.5rem', color: '#d97706' }}>
              <FileText size={20} />
            </div>
          </div>
          <div>
            <div style={{ fontSize: '2rem', fontWeight: '700' }}>$32,450</div>
            <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Due by Oct 31, 2026
            </div>
          </div>
        </div>
      </div>

      <div className="card table-container">
        <div style={{ padding: '0 0 1rem 0', borderBottom: '1px solid var(--border-color)', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600' }}>Recent Payroll Records</h2>
        </div>
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Base Salary</th>
              <th>Bonus</th>
              <th>Taxes</th>
              <th>Net Pay</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {payrollData.map((record) => (
              <tr key={record.id}>
                <td>
                  <div style={{ fontWeight: '500' }}>{record.employee}</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{record.role}</div>
                </td>
                <td style={{ fontWeight: '500' }}>{record.salary}</td>
                <td style={{ color: 'var(--success-color)' }}>{record.bonus}</td>
                <td style={{ color: 'var(--danger-color)' }}>{record.tax}</td>
                <td style={{ fontWeight: '600' }}>{record.net}</td>
                <td>
                  <span className={`badge ${record.status === 'Paid' ? 'badge-active' : ''}`} style={{
                    backgroundColor: record.status === 'Pending' ? 'rgba(245, 158, 11, 0.1)' : '',
                    color: record.status === 'Pending' ? '#d97706' : ''
                  }}>
                    {record.status === 'Paid' ? <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><CheckCircle size={14}/> Paid</span> : 'Pending'}
                  </span>
                </td>
                <td>
                  <button className="btn btn-secondary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}>
                    View Slip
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

export default SalaryPayroll;

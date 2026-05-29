import React from 'react';
import { Briefcase, MoreVertical, Plus, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

const Projects = () => {
  const projects = [
    { id: 1, name: 'Website Redesign', status: 'In Progress', progress: 75, team: 4, dueDate: 'Oct 24, 2026', type: 'Design' },
    { id: 2, name: 'Mobile App Beta', status: 'Review', progress: 90, team: 6, dueDate: 'Nov 02, 2026', type: 'Development' },
    { id: 3, name: 'Q4 Marketing Campaign', status: 'Planning', progress: 20, team: 3, dueDate: 'Dec 15, 2026', type: 'Marketing' },
    { id: 4, name: 'Database Migration', status: 'Delayed', progress: 45, team: 5, dueDate: 'Oct 10, 2026', type: 'Infrastructure' },
  ];

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Project Management</h1>
          <p className="subtitle">Track and manage all company projects and milestones.</p>
        </div>
        <button className="btn btn-primary">
          <Plus size={18} />
          New Project
        </button>
      </div>

      <div className="grid grid-cols-4" style={{ marginBottom: '2rem' }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', backgroundColor: 'rgba(99, 102, 241, 0.1)', borderRadius: '0.5rem', color: 'var(--primary-color)' }}>
            <Briefcase size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>24</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Total Projects</div>
          </div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', borderRadius: '0.5rem', color: 'var(--success-color)' }}>
            <Clock size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>12</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>In Progress</div>
          </div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: '0.5rem', color: 'var(--danger-color)' }}>
            <AlertCircle size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>3</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Delayed</div>
          </div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', backgroundColor: 'rgba(59, 130, 246, 0.1)', borderRadius: '0.5rem', color: '#3b82f6' }}>
            <CheckCircle2 size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>9</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Completed</div>
          </div>
        </div>
      </div>

      <div className="card table-container">
        <div style={{ padding: '0 0 1rem 0', borderBottom: '1px solid var(--border-color)', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600' }}>Active Projects</h2>
        </div>
        <table>
          <thead>
            <tr>
              <th>Project Name</th>
              <th>Status</th>
              <th>Progress</th>
              <th>Team Size</th>
              <th>Due Date</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {projects.map((project) => (
              <tr key={project.id}>
                <td>
                  <div style={{ fontWeight: '500' }}>{project.name}</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{project.type}</div>
                </td>
                <td>
                  <span className={`badge ${project.status === 'In Progress' ? 'badge-active' : ''}`} style={{
                    backgroundColor: project.status === 'Delayed' ? 'rgba(239, 68, 68, 0.1)' : 
                                     project.status === 'Review' ? 'rgba(245, 158, 11, 0.1)' : 
                                     project.status === 'Planning' ? 'rgba(148, 163, 184, 0.1)' : '',
                    color: project.status === 'Delayed' ? 'var(--danger-color)' : 
                           project.status === 'Review' ? '#d97706' : 
                           project.status === 'Planning' ? 'var(--text-secondary)' : ''
                  }}>
                    {project.status}
                  </span>
                </td>
                <td style={{ width: '250px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ flex: 1, height: '8px', backgroundColor: 'var(--surface-hover)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ 
                        width: `${project.progress}%`, 
                        height: '100%', 
                        backgroundColor: project.status === 'Delayed' ? 'var(--danger-color)' : 'var(--primary-color)',
                        borderRadius: '4px' 
                      }}></div>
                    </div>
                    <span style={{ fontSize: '0.875rem', fontWeight: '500', width: '35px' }}>{project.progress}%</span>
                  </div>
                </td>
                <td>{project.team} Members</td>
                <td style={{ color: project.status === 'Delayed' ? 'var(--danger-color)' : 'inherit' }}>{project.dueDate}</td>
                <td>
                  <button className="btn btn-secondary" style={{ padding: '0.25rem', border: 'none' }}>
                    <MoreVertical size={18} />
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

export default Projects;

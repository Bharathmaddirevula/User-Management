import React from 'react';
import { Calendar, Clock, Plus, Video, Users, MoreHorizontal, MapPin } from 'lucide-react';

const Meetings = () => {
  const meetings = [
    { id: 1, title: 'Weekly Team Sync', date: 'Today', time: '10:00 AM - 11:00 AM', type: 'Virtual', host: 'John Doe', attendees: 8, status: 'Upcoming' },
    { id: 2, title: 'Client Presentation: Acme Corp', date: 'Today', time: '02:00 PM - 03:30 PM', type: 'In-Person', location: 'Conference Room A', host: 'Alice Smith', attendees: 4, status: 'Upcoming' },
    { id: 3, title: 'Product Roadmap Review', date: 'Tomorrow', time: '11:00 AM - 12:30 PM', type: 'Virtual', host: 'CEO', attendees: 12, status: 'Scheduled' },
    { id: 4, title: '1-on-1 Performance Review', date: 'Oct 25, 2026', time: '04:00 PM - 04:45 PM', type: 'Virtual', host: 'HR Manager', attendees: 2, status: 'Scheduled' },
  ];

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Meetings & Schedule</h1>
          <p className="subtitle">Manage your calendar, schedule events, and join virtual meetings.</p>
        </div>
        <button className="btn btn-primary">
          <Plus size={18} />
          Schedule Meeting
        </button>
      </div>

      <div className="grid grid-cols-3" style={{ marginBottom: '2rem' }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', backgroundColor: 'rgba(99, 102, 241, 0.1)', borderRadius: '0.5rem', color: 'var(--primary-color)' }}>
            <Calendar size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>4</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Meetings Today</div>
          </div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', borderRadius: '0.5rem', color: 'var(--success-color)' }}>
            <Clock size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>12.5 hrs</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>In Meetings this Week</div>
          </div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', backgroundColor: 'rgba(245, 158, 11, 0.1)', borderRadius: '0.5rem', color: '#d97706' }}>
            <Users size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>26</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Unique Attendees</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div style={{ padding: '0 0 1.5rem 0', borderBottom: '1px solid var(--border-color)', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600' }}>Upcoming Schedule</h2>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-secondary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}>Day</button>
            <button className="btn btn-primary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}>Week</button>
            <button className="btn btn-secondary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}>Month</button>
          </div>
        </div>

        <div className="grid grid-cols-1" style={{ gap: '1rem' }}>
          {meetings.map((meeting) => (
            <div key={meeting.id} style={{ display: 'flex', padding: '1.5rem', border: '1px solid var(--border-color)', borderRadius: '0.75rem', alignItems: 'center', transition: 'all 0.2s' }} className="feature-card hover-lift">
              <div style={{ width: '150px', borderRight: '1px solid var(--border-color)', paddingRight: '1.5rem' }}>
                <div style={{ fontWeight: '600', color: meeting.date === 'Today' ? 'var(--primary-color)' : 'var(--text-primary)' }}>{meeting.date}</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{meeting.time}</div>
              </div>
              
              <div style={{ flex: 1, paddingLeft: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', margin: 0 }}>{meeting.title}</h3>
                  <span className="badge" style={{ backgroundColor: 'var(--surface-hover)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{meeting.type}</span>
                </div>
                
                <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                    <Users size={16} />
                    <span>{meeting.attendees} Attendees</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                    {meeting.type === 'Virtual' ? <Video size={16} /> : <MapPin size={16} />}
                    <span>{meeting.type === 'Virtual' ? 'Zoom Meeting' : meeting.location}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                    <span style={{ fontWeight: '500' }}>Host:</span> {meeting.host}
                  </div>
                </div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', paddingLeft: '1.5rem' }}>
                {meeting.type === 'Virtual' ? (
                  <button className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
                    Join Video
                  </button>
                ) : (
                  <button className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
                    Details
                  </button>
                )}
                <button className="btn btn-secondary" style={{ padding: '0.5rem', border: 'none' }}>
                  <MoreHorizontal size={20} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Meetings;

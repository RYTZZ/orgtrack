import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { StatCard } from '../components/StatCard';
import { fetchMembers } from '../services/membersService';
import { fetchEvents } from '../services/eventsService';
import { fetchAnnouncements } from '../services/announcementsService';
import { Committee, Member, OrgEvent } from '../types';

const COMMITTEES: Committee[] = ['Executive', 'Technical', 'Events', 'Creatives'];

export function DashboardPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [events, setEvents] = useState<OrgEvent[]>([]);
  const [announcementCount, setAnnouncementCount] = useState<number>(0);

  useEffect(() => {
    fetchMembers().then(setMembers).catch(() => setMembers([]));
    fetchEvents().then(setEvents).catch(() => setEvents([]));
    fetchAnnouncements()
      .then((list) => setAnnouncementCount(list.length))
      .catch(() => setAnnouncementCount(0));
  }, []);

  const totalMembers = members.length;

  return (
    <section>
      <div className="view-header">
        <div>
          <h2>Organization Dashboard</h2>
          <p>Live overview powered by React and Firebase Cloud Firestore.</p>
        </div>
        <Link to="/register" className="btn btn-primary" style={{ textDecoration: 'none' }}>
          + Register Member
        </Link>
      </div>

      <div className="stats-grid">
        <StatCard label="Registered Members" value={totalMembers} />
        <StatCard label="Upcoming Events" value={events.length} />
        <StatCard label="Announcements" value={announcementCount} />
        <StatCard label="Active Committees" value={COMMITTEES.length} />
      </div>

      <div className="dashboard-grid">
        <article className="card">
          <h3>Committee Breakdown</h3>
          <div style={{ marginTop: '0.85rem' }}>
            {COMMITTEES.map((committee) => {
              const count = members.filter((m) => m.committee === committee).length;
              const pct = totalMembers > 0 ? Math.round((count / totalMembers) * 100) : 0;
              return (
                <div key={committee} className="progress-row">
                  <div className="progress-label">
                    <span>{committee}</span>
                    <span className="muted-text">{count} ({pct}%)</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        <article className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h3 style={{ margin: 0 }}>Recent Members</h3>
            <Link to="/members" className="muted-text" style={{ fontSize: '0.85rem' }}>View all</Link>
          </div>
          {members.length === 0 ? (
            <p className="muted-text">No members registered yet.</p>
          ) : (
            <ul className="mini-list">
              {members.slice(0, 5).map((m) => (
                <li key={m.id}>
                  <div>
                    <strong>{m.fullName}</strong>
                    <div className="muted-text" style={{ fontSize: '0.82rem' }}>{m.studentId}</div>
                  </div>
                  <span className="badge">{m.committee}</span>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h3 style={{ margin: 0 }}>Upcoming Events</h3>
            <Link to="/events" className="muted-text" style={{ fontSize: '0.85rem' }}>View all</Link>
          </div>
          {events.length === 0 ? (
            <p className="muted-text">No events scheduled yet.</p>
          ) : (
            <ul className="mini-list">
              {events.slice(0, 4).map((ev) => (
                <li key={ev.id}>
                  <div>
                    <strong>{ev.title}</strong>
                    <div className="muted-text" style={{ fontSize: '0.82rem' }}>{ev.date} • {ev.location}</div>
                  </div>
                  <span className="badge">{ev.rsvpCount} RSVP</span>
                </li>
              ))}
            </ul>
          )}
        </article>
      </div>
    </section>
  );
}

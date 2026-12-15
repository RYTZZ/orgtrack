import { FormEvent, useEffect, useState } from 'react';
import { OrgEvent } from '../types';
import { createEvent, deleteEvent, fetchEvents, rsvpEvent } from '../services/eventsService';
import { FeedbackBanner } from '../components/FeedbackBanner';

export function EventsPage() {
  const [events, setEvents] = useState<OrgEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'cards' | 'calendar'>('cards');
  const [calendarDate, setCalendarDate] = useState(() => new Date());
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [feedback, setFeedback] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchEvents();
      setEvents(data);
    } catch {
      setFeedback({ msg: 'Could not load events from Firestore.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date || !location.trim()) return;
    try {
      await createEvent({ title: title.trim(), date, location: location.trim(), rsvpCount: 0 });
      setTitle('');
      setDate('');
      setLocation('');
      setShowForm(false);
      setFeedback({ msg: 'Event created.', type: 'success' });
      await load();
    } catch {
      setFeedback({ msg: 'Failed to create event.', type: 'error' });
    }
  };

  const handleRsvp = async (id: string) => {
    try {
      await rsvpEvent(id);
      setEvents((prev) =>
        prev.map((ev) => (ev.id === id ? { ...ev, rsvpCount: ev.rsvpCount + 1 } : ev))
      );
    } catch {
      setFeedback({ msg: 'Could not update RSVP.', type: 'error' });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteEvent(id);
      setFeedback({ msg: 'Event deleted.', type: 'success' });
      await load();
    } catch {
      setFeedback({ msg: 'Failed to delete event.', type: 'error' });
    }
  };

  return (
    <section>
      <div className="view-header">
        <div>
          <h2>Organization Events</h2>
          <p>Upcoming activities and live Firestore RSVP counter.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setViewMode((m) => (m === 'cards' ? 'calendar' : 'cards'))}
          >
            {viewMode === 'cards' ? '📅 Calendar View' : '🗂️ Card View'}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowForm((s) => !s)}
          >
            {showForm ? 'Cancel' : '+ New Event'}
          </button>
        </div>
      </div>

      <FeedbackBanner message={feedback?.msg ?? null} type={feedback?.type} />

      {showForm && (
        <form className="form-card" onSubmit={handleCreate}>
          <div className="form-group">
            <label htmlFor="event-title">Event Title</label>
            <input
              id="event-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. CICT Web Dev Bootcamp"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="event-date">Date</label>
            <input
              id="event-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="event-location">Location</label>
            <input
              id="event-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. CICT Lab 2, Bulan Campus"
              required
            />
          </div>
          <button type="submit" className="btn btn-primary">Save Event</button>
        </form>
      )}

      {loading ? (
        <p>Loading events...</p>
      ) : viewMode === 'calendar' ? (
        (() => {
          const year = calendarDate.getFullYear();
          const month = calendarDate.getMonth();
          const firstDay = new Date(year, month, 1).getDay();
          const daysInMonth = new Date(year, month + 1, 0).getDate();
          const todayStr = new Date().toISOString().slice(0, 10);
          const monthLabel = calendarDate.toLocaleString('en-US', { month: 'long', year: 'numeric' });
          const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
          const cells: (number | null)[] = [
            ...Array(firstDay).fill(null),
            ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
          ];

          return (
            <div className="card">
              <div className="calendar-header">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setCalendarDate(new Date(year, month - 1, 1))}
                >
                  ← Prev
                </button>
                <h3 style={{ margin: 0 }}>{monthLabel}</h3>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setCalendarDate(new Date(year, month + 1, 1))}
                >
                  Next →
                </button>
              </div>
              <div className="calendar-grid">
                {weekdays.map((w) => (
                  <div key={w} className="calendar-weekday">{w}</div>
                ))}
                {cells.map((day, idx) => {
                  if (!day) {
                    return <div key={`empty-${idx}`} className="calendar-cell is-empty" />;
                  }
                  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const dayEvents = events.filter((ev) => ev.date === dateStr);
                  return (
                    <div
                      key={dateStr}
                      className={`calendar-cell ${dateStr === todayStr ? 'is-today' : ''}`}
                    >
                      <span className="calendar-day-num">{day}</span>
                      {dayEvents.map((ev) => (
                        <div
                          key={ev.id}
                          className="calendar-event-pill"
                          title={`${ev.title} • ${ev.location} (${ev.rsvpCount} RSVP)`}
                        >
                          {ev.title}
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()
      ) : events.length === 0 ? (
        <p className="muted-text">No events yet. Click "+ New Event" to add one.</p>
      ) : (
        <div className="card-grid">
          {events.map((ev) => (
            <article key={ev.id} className="card">
              <span className="badge">{ev.date}</span>
              <h3 style={{ marginTop: '0.6rem', marginBottom: '0.35rem' }}>{ev.title}</h3>
              <p className="muted-text" style={{ margin: '0 0 0.75rem' }}>📍 {ev.location}</p>
              <div className="card-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => ev.id && handleRsvp(ev.id)}
                >
                  RSVP ({ev.rsvpCount})
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => ev.id && handleDelete(ev.id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

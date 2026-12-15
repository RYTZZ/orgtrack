import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Announcement } from '../types';
import {
  createAnnouncement,
  deleteAnnouncement,
  fetchAnnouncements,
  togglePinAnnouncement,
} from '../services/announcementsService';
import { FeedbackBanner } from '../components/FeedbackBanner';

export function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [pinned, setPinned] = useState(false);
  const [feedback, setFeedback] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchAnnouncements();
      setAnnouncements(data);
    } catch {
      setFeedback({ msg: 'Could not load announcements from Firestore.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const sortedAnnouncements = useMemo(
    () => [...announcements].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))),
    [announcements]
  );

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    const today = new Date().toISOString().slice(0, 10);
    try {
      await createAnnouncement({ title: title.trim(), date: today, body: body.trim(), pinned });
      setTitle('');
      setBody('');
      setPinned(false);
      setShowForm(false);
      setFeedback({ msg: 'Announcement posted.', type: 'success' });
      await load();
    } catch {
      setFeedback({ msg: 'Failed to post announcement.', type: 'error' });
    }
  };

  const handleTogglePin = async (a: Announcement) => {
    if (!a.id) return;
    try {
      await togglePinAnnouncement(a.id, !a.pinned);
      await load();
    } catch {
      setFeedback({ msg: 'Could not update pin status.', type: 'error' });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteAnnouncement(id);
      setFeedback({ msg: 'Announcement deleted.', type: 'success' });
      await load();
    } catch {
      setFeedback({ msg: 'Failed to delete announcement.', type: 'error' });
    }
  };

  return (
    <section>
      <div className="view-header">
        <div>
          <h2>Announcements</h2>
          <p>Official updates from the organization officers.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowForm((s) => !s)}
        >
          {showForm ? 'Cancel' : '+ New Announcement'}
        </button>
      </div>

      <FeedbackBanner message={feedback?.msg ?? null} type={feedback?.type} />

      {showForm && (
        <form className="form-card" onSubmit={handleCreate}>
          <div className="form-group">
            <label htmlFor="ann-title">Title</label>
            <input
              id="ann-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. General Assembly Reminder"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="ann-body">Message</label>
            <textarea
              id="ann-body"
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write the announcement details..."
              required
            />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
            />
            Pin this announcement to the top
          </label>
          <button type="submit" className="btn btn-primary">Post Announcement</button>
        </form>
      )}

      {loading ? (
        <p>Loading announcements...</p>
      ) : sortedAnnouncements.length === 0 ? (
        <p className="muted-text">No announcements yet. Click "+ New Announcement" to post one.</p>
      ) : (
        <div className="stack-list">
          {sortedAnnouncements.map((a) => (
            <article key={a.id} className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                <small className="muted-text">{a.date}</small>
                {a.pinned && <span className="badge badge-pinned">Pinned</span>}
              </div>
              <h3 style={{ margin: '0 0 0.4rem' }}>{a.title}</h3>
              <p style={{ margin: 0 }}>{a.body}</p>
              <div className="card-actions">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => handleTogglePin(a)}
                >
                  {a.pinned ? 'Unpin' : 'Pin'}
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => a.id && handleDelete(a.id)}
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

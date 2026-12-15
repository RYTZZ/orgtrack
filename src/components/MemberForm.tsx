import { useState, FormEvent } from 'react';
import { Committee, Member } from '../types';

interface MemberFormProps {
  initialData?: Member | null;
  onSubmit: (data: Omit<Member, 'id'>) => Promise<void>;
  submitLabel?: string;
}

export function MemberForm({ initialData, onSubmit, submitLabel = 'Save Member' }: MemberFormProps) {
  const [fullName, setFullName] = useState(initialData?.fullName ?? '');
  const [studentId, setStudentId] = useState(initialData?.studentId ?? '');
  const [email, setEmail] = useState(initialData?.email ?? '');
  const [committee, setCommittee] = useState<Committee>(initialData?.committee ?? 'Technical');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 3) {
      setError('Full name must be at least 3 characters.');
      return;
    }
    if (!/^\d{8}$/.test(studentId.trim())) {
      setError('Student ID must be 8 digits only.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      await onSubmit({
        fullName: fullName.trim(),
        studentId: studentId.trim(),
        email: email.trim(),
        committee,
      });
      if (!initialData) {
        setFullName('');
        setStudentId('');
        setEmail('');
      }
    } catch {
      setError('Failed to save member. Check Firebase configuration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="form-card" onSubmit={handleSubmit} noValidate>
      {error && <p className="error-text">{error}</p>}

      <div className="form-group">
        <label htmlFor="fullName">Full Name</label>
        <input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
      </div>

      <div className="form-group">
        <label htmlFor="studentId">Student ID</label>
        <input id="studentId" value={studentId} onChange={(e) => setStudentId(e.target.value)} placeholder="2024-00123" required />
      </div>

      <div className="form-group">
        <label htmlFor="email">SSU Email</label>
        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>

      <div className="form-group">
        <label htmlFor="committee">Committee</label>
        <select id="committee" value={committee} onChange={(e) => setCommittee(e.target.value as Committee)}>
          <option value="Executive">Executive</option>
          <option value="Technical">Technical</option>
          <option value="Events">Events</option>
          <option value="Creatives">Creatives</option>
        </select>
      </div>

      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}

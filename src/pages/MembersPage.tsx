import { useEffect, useMemo, useState } from 'react';
import { Committee, Member } from '../types';
import { fetchMembers, updateMember, deleteMember } from '../services/membersService';
import { MemberCard } from '../components/MemberCard';
import { MemberForm } from '../components/MemberForm';
import { FeedbackBanner } from '../components/FeedbackBanner';

const COMMITTEES: Committee[] = ['Executive', 'Technical', 'Events', 'Creatives'];

export function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Member | null>(null);
  const [search, setSearch] = useState('');
  const [committeeFilter, setCommitteeFilter] = useState<string>('All');
  const [feedback, setFeedback] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchMembers();
      setMembers(data);
    } catch {
      setFeedback({ msg: 'Could not load members from Firestore.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      const matchesCommittee = committeeFilter === 'All' || m.committee === committeeFilter;
      const matchesQuery =
        !q ||
        m.fullName.toLowerCase().includes(q) ||
        m.studentId.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q);
      return matchesCommittee && matchesQuery;
    });
  }, [members, search, committeeFilter]);

  const handleUpdate = async (data: Omit<Member, 'id'>) => {
    if (!editing?.id) return;
    await updateMember(editing.id, data);
    setEditing(null);
    setFeedback({ msg: 'Member updated successfully.', type: 'success' });
    await load();
  };

  const handleDelete = async (id: string) => {
    await deleteMember(id);
    setFeedback({ msg: 'Member deleted.', type: 'success' });
    await load();
  };

  const handleExportCsv = () => {
    if (filteredMembers.length === 0) return;
    const header = ['Full Name', 'Student ID', 'Email', 'Committee'];
    const rows = filteredMembers.map((m) => [
      `"${m.fullName.replace(/"/g, '""')}"`,
      `"${m.studentId.replace(/"/g, '""')}"`,
      `"${m.email.replace(/"/g, '""')}"`,
      `"${m.committee}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ssu-orghub-members.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section>
      <div className="view-header">
        <div>
          <h2>Member Directory</h2>
          <p>Search, filter, update, and export organization members in Firestore.</p>
        </div>
        <button
          type="button"
          className="btn btn-outline"
          onClick={handleExportCsv}
          disabled={filteredMembers.length === 0}
        >
          Export CSV ({filteredMembers.length})
        </button>
      </div>

      <FeedbackBanner message={feedback?.msg ?? null} type={feedback?.type} />

      <div className="toolbar">
        <input
          type="search"
          placeholder="Search by name, student ID, or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search members"
        />
        <select
          value={committeeFilter}
          onChange={(e) => setCommitteeFilter(e.target.value)}
          aria-label="Filter by committee"
        >
          <option value="All">All Committees</option>
          {COMMITTEES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {editing && (
        <div style={{ marginBottom: '1.5rem' }}>
          <h3>Edit Member: {editing.fullName}</h3>
          <MemberForm initialData={editing} onSubmit={handleUpdate} submitLabel="Update Member" />
          <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>
            Cancel Edit
          </button>
        </div>
      )}

      {loading ? (
        <p>Loading members...</p>
      ) : filteredMembers.length === 0 ? (
        <p className="muted-text">
          {members.length === 0
            ? 'No members found in Firestore yet. Register one from the Register page.'
            : 'No members match your search or filter.'}
        </p>
      ) : (
        <div className="card-grid">
          {filteredMembers.map((m) => (
            <MemberCard key={m.id} member={m} onEdit={setEditing} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </section>
  );
}

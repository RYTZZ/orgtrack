import { Member } from '../types';

interface MemberCardProps {
  member: Member;
  onEdit: (member: Member) => void;
  onDelete: (id: string) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function MemberCard({ member, onEdit, onDelete }: MemberCardProps) {
  const committeeKey = member.committee.toLowerCase();

  return (
    <article className="card">
      <div className="member-header">
        <span className={`avatar avatar-${committeeKey}`} aria-hidden="true">
          {getInitials(member.fullName)}
        </span>
        <div>
          <h3 style={{ margin: '0 0 0.2rem' }}>{member.fullName}</h3>
          <span className={`badge badge-${committeeKey}`}>{member.committee}</span>
        </div>
      </div>
      <p style={{ margin: '0.35rem 0' }}><strong>ID:</strong> {member.studentId}</p>
      <p style={{ margin: '0.35rem 0' }}><strong>Email:</strong> {member.email}</p>
      <div className="card-actions">
        <button type="button" className="btn btn-outline btn-sm" onClick={() => onEdit(member)}>
          Edit
        </button>
        <button
          type="button"
          className="btn btn-danger btn-sm"
          onClick={() => member.id && onDelete(member.id)}
        >
          Delete
        </button>
      </div>
    </article>
  );
}

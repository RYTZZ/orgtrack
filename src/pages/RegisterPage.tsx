import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MemberForm } from '../components/MemberForm';
import { FeedbackBanner } from '../components/FeedbackBanner';
import { createMember } from '../services/membersService';
import { Member } from '../types';

export function RegisterPage() {
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleCreate = async (data: Omit<Member, 'id'>) => {
    await createMember(data);
    setFeedback(`${data.fullName} registered in Firestore!`);
    setTimeout(() => navigate('/members'), 900);
  };

  return (
    <section>
      <div className="view-header">
        <h2>Register New Member</h2>
        <p>Add a new student member directly to Firebase Cloud Firestore.</p>
      </div>
      <FeedbackBanner message={feedback} type="success" />
      <MemberForm onSubmit={handleCreate} submitLabel="Register Member" />
    </section>
  );
}

import { OrgEvent } from '../types';

interface EventCardProps {
  event: OrgEvent;
  onRsvp: (id: string) => void;
}

export function EventCard({ event, onRsvp }: EventCardProps) {
  return (
    <article className="card">
      <h3>{event.title}</h3>
      <p><strong>Date:</strong> {event.date}</p>
      <p><strong>Location:</strong> {event.location}</p>
      <p><strong>RSVPs:</strong> {event.rsvpCount}</p>
      <button type="button" className="btn btn-primary" onClick={() => event.id && onRsvp(event.id)}>
        RSVP (+1)
      </button>
    </article>
  );
}

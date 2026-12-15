export type Committee = 'Executive' | 'Technical' | 'Events' | 'Creatives';

export interface Member {
  id?: string;
  fullName: string;
  studentId: string;
  email: string;
  committee: Committee;
  createdAt?: number;
}

export interface OrgEvent {
  id?: string;
  title: string;
  date: string;
  location: string;
  rsvpCount: number;
}

export interface Announcement {
  id?: string;
  title: string;
  date: string;
  body: string;
  pinned?: boolean;
  createdAt?: number;
}

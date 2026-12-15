import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  increment,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { OrgEvent } from '../types';

const EVENTS_COLLECTION = 'events';

export async function fetchEvents(): Promise<OrgEvent[]> {
  const q = query(collection(db, EVENTS_COLLECTION), orderBy('date', 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<OrgEvent, 'id'>),
  }));
}

export async function createEvent(event: Omit<OrgEvent, 'id'>): Promise<string> {
  const docRef = await addDoc(collection(db, EVENTS_COLLECTION), event);
  return docRef.id;
}

export async function rsvpEvent(id: string): Promise<void> {
  const ref = doc(db, EVENTS_COLLECTION, id);
  await updateDoc(ref, { rsvpCount: increment(1) });
}

export async function deleteEvent(id: string): Promise<void> {
  const ref = doc(db, EVENTS_COLLECTION, id);
  await deleteDoc(ref);
}

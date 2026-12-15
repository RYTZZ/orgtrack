import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { Announcement } from '../types';

const ANNOUNCEMENTS_COLLECTION = 'announcements';

export async function fetchAnnouncements(): Promise<Announcement[]> {
  const q = query(collection(db, ANNOUNCEMENTS_COLLECTION), orderBy('date', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Announcement, 'id'>),
  }));
}

export async function createAnnouncement(
  announcement: Omit<Announcement, 'id'>
): Promise<string> {
  const docRef = await addDoc(collection(db, ANNOUNCEMENTS_COLLECTION), {
    ...announcement,
    createdAt: Date.now(),
  });
  return docRef.id;
}

export async function togglePinAnnouncement(id: string, pinned: boolean): Promise<void> {
  const ref = doc(db, ANNOUNCEMENTS_COLLECTION, id);
  await updateDoc(ref, { pinned });
}

export async function deleteAnnouncement(id: string): Promise<void> {
  const ref = doc(db, ANNOUNCEMENTS_COLLECTION, id);
  await deleteDoc(ref);
}

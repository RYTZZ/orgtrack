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
import { Member } from '../types';

const MEMBERS_COLLECTION = 'members';

export async function fetchMembers(): Promise<Member[]> {
  const q = query(collection(db, MEMBERS_COLLECTION), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Member, 'id'>),
  }));
}

export async function createMember(member: Omit<Member, 'id'>): Promise<string> {
  const docRef = await addDoc(collection(db, MEMBERS_COLLECTION), {
    ...member,
    createdAt: Date.now(),
  });
  return docRef.id;
}

export async function updateMember(id: string, updates: Partial<Member>): Promise<void> {
  const ref = doc(db, MEMBERS_COLLECTION, id);
  await updateDoc(ref, updates);
}

export async function deleteMember(id: string): Promise<void> {
  const ref = doc(db, MEMBERS_COLLECTION, id);
  await deleteDoc(ref);
}

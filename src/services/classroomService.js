import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase.js';

const COLLECTION = 'classrooms';

export async function getTeacherClassrooms(teacherId) {
  if (!db || !teacherId) return [];
  const q = query(collection(db, COLLECTION), where('teacherId', '==', teacherId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function createClassroom({ teacherId, discipline, name, students = [] }) {
  if (!db) throw new Error('Firestore não inicializado.');
  const docRef = await addDoc(collection(db, COLLECTION), {
    teacherId,
    discipline: discipline.trim(),
    name: name.trim(),
    students,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateClassroomStudents(classroomId, students) {
  if (!db) throw new Error('Firestore não inicializado.');
  const ref = doc(db, COLLECTION, classroomId);
  await updateDoc(ref, { students });
}

export async function deleteClassroom(classroomId) {
  if (!db) throw new Error('Firestore não inicializado.');
  await deleteDoc(doc(db, COLLECTION, classroomId));
}

import {
  collection,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase.js';

const ACTIVITIES_COL = 'activities';
const SUBMISSIONS_COL = 'submissions';

export async function getActivityById(activityId) {
  if (!db || !activityId) return null;
  const snap = await getDoc(doc(db, ACTIVITIES_COL, activityId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

export async function getActivityByShortCode(shortCode) {
  if (!db || !shortCode) return null;
  const code = shortCode.trim().toUpperCase();
  const q = query(
    collection(db, ACTIVITIES_COL),
    where('shortCode', '==', code),
    where('active', '==', true)
  );
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const first = snapshot.docs[0];
  return { id: first.id, ...first.data() };
}

function buildSubmissionId(activityId, studentName) {
  const normalized = studentName
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-');
  return `${activityId}_${normalized}`;
}

export async function startOrResumeStudentSubmission({
  activityId,
  activityTitle,
  classroomLabel,
  teacherId,
  studentName,
  totalQuestions,
}) {
  if (!db) throw new Error('Firestore não inicializado.');
  const subId = buildSubmissionId(activityId, studentName);
  const ref = doc(db, SUBMISSIONS_COL, subId);
  const existing = await getDoc(ref);

  if (existing.exists()) {
    return { id: subId, ...existing.data(), resumed: true };
  }

  const initialData = {
    activityId,
    activityTitle,
    classroomLabel: classroomLabel || '',
    teacherId,
    studentName: studentName.trim(),
    status: 'in_progress',
    answeredCount: 0,
    totalQuestions,
    correctCount: 0,
    score: 0,
    themesToReview: [],
    createdAt: serverTimestamp(),
  };
  await setDoc(ref, initialData);
  return { id: subId, ...initialData, resumed: false };
}

export async function updateStudentSubmission(
  submissionId,
  { status, answeredCount, correctCount, score, themesToReview, answerDetails }
) {
  if (!db || !submissionId) return;
  await updateDoc(doc(db, SUBMISSIONS_COL, submissionId), {
    status,
    answeredCount,
    correctCount,
    score,
    themesToReview,
    ...(answerDetails ? { answerDetails } : {}),
  });
}

export async function saveTeacherFeedback(submissionId, teacherFeedback) {
  if (!db || !submissionId) return;
  await updateDoc(doc(db, SUBMISSIONS_COL, submissionId), {
    teacherFeedback: teacherFeedback.trim(),
  });
}

export async function deleteSubmission(submissionId) {
  if (!db || !submissionId) return;
  await deleteDoc(doc(db, SUBMISSIONS_COL, submissionId));
}

export function subscribeTeacherSubmissions(teacherId, callback) {
  if (!db || !teacherId) return () => {};
  const q = query(collection(db, SUBMISSIONS_COL), where('teacherId', '==', teacherId));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      callback(list);
    },
    (err) => {
      console.error('Erro no tempo real das métricas:', err);
    }
  );
}

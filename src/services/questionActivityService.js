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

const QUESTIONS_COL = 'questions';
const ACTIVITIES_COL = 'activities';

export async function getTeacherQuestions(teacherId) {
  if (!db || !teacherId) return [];
  const q = query(collection(db, QUESTIONS_COL), where('teacherId', '==', teacherId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function createQuestion({ teacherId, theme, question, options, correct }) {
  if (!db) throw new Error('Firestore não inicializado.');
  const docRef = await addDoc(collection(db, QUESTIONS_COL), {
    teacherId,
    theme: theme.trim(),
    question: question.trim(),
    options,
    correct: Number(correct),
    isPreset: false,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function deleteQuestion(questionId) {
  if (!db) throw new Error('Firestore não inicializado.');
  await deleteDoc(doc(db, QUESTIONS_COL, questionId));
}

export async function getTeacherActivities(teacherId) {
  if (!db || !teacherId) return [];
  const q = query(collection(db, ACTIVITIES_COL), where('teacherId', '==', teacherId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

function generateShortCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export async function createActivity({
  teacherId,
  classroomId,
  classroomLabel,
  title,
  questions,
  mechanic = 'choice',
  rule = 'time',
  feedback = 'sound',
}) {
  if (!db) throw new Error('Firestore não inicializado.');
  const shortCode = generateShortCode();
  const docRef = await addDoc(collection(db, ACTIVITIES_COL), {
    teacherId,
    classroomId,
    classroomLabel,
    title: title.trim(),
    questions,
    mechanic,
    rule,
    feedback,
    shortCode,
    active: true,
    createdAt: serverTimestamp(),
  });
  return { id: docRef.id, shortCode };
}

export async function updateActivity(activityId, { title, mechanic, rule, feedback, questions }) {
  if (!db) throw new Error('Firestore não inicializado.');
  await updateDoc(doc(db, ACTIVITIES_COL, activityId), {
    title: title.trim(),
    mechanic,
    rule,
    feedback,
    ...(Array.isArray(questions) ? { questions } : {}),
  });
}

export async function deleteActivity(activityId) {
  if (!db) throw new Error('Firestore não inicializado.');
  await deleteDoc(doc(db, ACTIVITIES_COL, activityId));
}

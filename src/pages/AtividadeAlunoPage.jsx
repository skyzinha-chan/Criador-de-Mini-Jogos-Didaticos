import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  getActivityById,
  startOrResumeStudentSubmission,
  updateStudentSubmission,
} from '../services/submissionService.js';
import { playSound } from '../utils/audio.js';

export default function AtividadeAlunoPage() {
  const { id } = useParams();
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [studentName, setStudentName] = useState('');
  const [started, setStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]); // { theme, isCorrect }
  const [finished, setFinished] = useState(false);
  const [themesToReview, setThemesToReview] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [submissionId, setSubmissionId] = useState(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [lives, setLives] = useState(3);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [teacherFeedback, setTeacherFeedback] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await getActivityById(id);
        setActivity(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  useEffect(() => {
    if (!started || finished || activity?.rule !== 'time') return;
    if (timeLeft <= 0) {
      setFinished(true);
      return;
    }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [started, finished, activity?.rule, timeLeft]);

  if (loading) {
    return (
      <main className="flex-grow container mx-auto px-4 py-12 max-w-2xl text-center">
        <p className="text-gray-300">Carregando atividade...</p>
      </main>
    );
  }

  if (!activity || !activity.active) {
    return (
      <main className="flex-grow container mx-auto px-4 py-12 max-w-2xl text-center">
        <div className="bg-gray-800 p-8 rounded-2xl border border-gray-700">
          <h1 className="text-2xl font-bold mb-3">Atividade não encontrada</h1>
          <p className="text-gray-400 mb-6">
            Verifique o link com o seu professor.
          </p>
          <Link to="/" className="px-5 py-2 bg-purple-600 rounded-xl text-sm font-semibold">
            Voltar ao início
          </Link>
        </div>
      </main>
    );
  }

  const questions = activity.questions || [];
  const currentQ = questions[currentIndex];

  async function processAnswer(isCorrect) {
    if (!currentQ || submitting) return;
    playSound(isCorrect ? 'correct' : 'incorrect', activity.feedback || 'sound');

    const updatedAnswers = [
      ...answers,
      { question: currentQ.question, theme: currentQ.theme, isCorrect },
    ];
    setAnswers(updatedAnswers);

    let nextLives = lives;
    if (activity.rule === 'lives' && !isCorrect) {
      nextLives = Math.max(0, lives - 1);
      setLives(nextLives);
    }

    const answeredCount = updatedAnswers.length;
    const correctCount = updatedAnswers.filter((a) => a.isCorrect).length;
    const total = questions.length;
    const score = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const missedThemes = Array.from(
      new Set(updatedAnswers.filter((a) => !a.isCorrect).map((a) => a.theme))
    );
    const outOfLives = activity.rule === 'lives' && nextLives <= 0;
    const isLast = currentIndex + 1 >= total || outOfLives;

    if (submissionId) {
      updateStudentSubmission(submissionId, {
        status: isLast ? 'completed' : 'in_progress',
        answeredCount,
        correctCount,
        score,
        themesToReview: missedThemes,
        answerDetails: updatedAnswers,
      }).catch((err) => console.error('Erro ao atualizar progresso:', err));
    }

    setTypedAnswer('');
    if (!isLast) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setThemesToReview(missedThemes);
      setFinished(true);
    }
  }

  function handleSelectOption(optionIdx) {
    if (!currentQ) return;
    processAnswer(optionIdx === currentQ.correct);
  }

  function handleSubmitTyped(e) {
    e.preventDefault();
    if (!currentQ || !typedAnswer.trim()) return;
    const expected = String(currentQ.options?.[currentQ.correct] || '')
      .trim()
      .toLowerCase();
    const actual = typedAnswer.trim().toLowerCase();
    processAnswer(actual === expected);
  }

  return (
    <main className="flex-grow container mx-auto px-4 py-8 max-w-2xl">
      <div className="bg-gray-800 p-6 md:p-8 rounded-2xl shadow-xl border border-gray-700">
        <div className="mb-6 pb-4 border-b border-gray-700">
          <span className="text-xs font-bold uppercase text-purple-400">
            {activity.classroomLabel}
          </span>
          <h1 className="text-2xl font-bold text-white">{activity.title}</h1>
        </div>

        {!started ? (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!studentName.trim()) return;
              try {
                const sub = await startOrResumeStudentSubmission({
                  activityId: activity.id,
                  activityTitle: activity.title,
                  classroomLabel: activity.classroomLabel,
                  teacherId: activity.teacherId,
                  studentName,
                  totalQuestions: questions.length,
                });
                setSubmissionId(sub.id);
                if (sub.teacherFeedback) {
                  setTeacherFeedback(sub.teacherFeedback);
                }
                if (sub.status === 'completed') {
                  setThemesToReview(sub.themesToReview || []);
                  setFinished(true);
                } else if (sub.resumed && sub.answeredCount > 0) {
                  setCurrentIndex(Math.min(sub.answeredCount, questions.length - 1));
                }
                setStarted(true);
              } catch (err) {
                console.error('Erro ao iniciar envio:', err);
                setStarted(true);
              }
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm text-gray-300 mb-1">
                Digite seu nome completo para começar *
              </label>
              <input
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Seu nome completo"
                className="w-full bg-gray-900 border border-gray-600 rounded-xl px-4 py-2.5 text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-purple-600 hover:bg-purple-500 rounded-xl font-bold transition"
            >
              🚀 Iniciar Atividade
            </button>
          </form>
        ) : !finished ? (
          <div>
            <div className="flex justify-between items-center text-xs text-gray-400 mb-3">
              <span>
                Pergunta {currentIndex + 1} de {questions.length} • Tema: {currentQ?.theme}
              </span>
              {activity.rule === 'time' && (
                <span className="px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 font-mono font-bold">
                  ⏱️ {timeLeft}s
                </span>
              )}
              {activity.rule === 'lives' && (
                <span className="px-2.5 py-1 rounded bg-rose-500/20 text-rose-300 font-bold">
                  {'❤️'.repeat(lives)}{'🖤'.repeat(Math.max(0, 3 - lives))}
                </span>
              )}
            </div>
            <h2 className="text-lg font-semibold text-white mb-5">
              {currentQ?.question}
            </h2>
            {activity.mechanic === 'type' ? (
              <form onSubmit={handleSubmitTyped} className="space-y-3">
                <input
                  type="text"
                  required
                  value={typedAnswer}
                  onChange={(e) => setTypedAnswer(e.target.value)}
                  placeholder="Digite sua resposta..."
                  className="w-full bg-gray-900 border border-gray-600 rounded-xl px-4 py-3 text-white"
                />
                <button
                  type="submit"
                  className="w-full py-3 bg-purple-600 hover:bg-purple-500 rounded-xl font-bold transition"
                >
                  Enviar Resposta
                </button>
              </form>
            ) : activity.mechanic === 'drag' ? (
              <div className="space-y-5">
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const idxStr = e.dataTransfer.getData('text/plain');
                    if (idxStr !== '') {
                      handleSelectOption(Number(idxStr));
                    }
                  }}
                  className="p-6 rounded-2xl border-2 border-dashed border-purple-400 bg-purple-500/10 text-center text-purple-200 font-medium"
                >
                  🎯 Arraste e solte a resposta correta aqui
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentQ?.options.map((opt, idx) => (
                    <div
                      key={idx}
                      draggable={!submitting}
                      onDragStart={(e) => e.dataTransfer.setData('text/plain', String(idx))}
                      onClick={() => handleSelectOption(idx)}
                      className="p-4 rounded-xl bg-gray-900/80 border border-gray-600 hover:border-purple-400 cursor-grab active:cursor-grabbing text-center font-medium transition select-none"
                      title="Arraste para a área acima (ou toque no celular)"
                    >
                      ✋ {opt}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {currentQ?.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSelectOption(idx)}
                    className="w-full text-left p-4 rounded-xl bg-gray-900/70 border border-gray-700 hover:border-purple-500 hover:bg-gray-700 transition font-medium"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center space-y-5 py-4">
            <div className="text-4xl">✅</div>
            <h2 className="text-2xl font-bold text-white">
              Atividade Concluída, {studentName}!
            </h2>

            {themesToReview.length > 0 ? (
              <div className="bg-amber-500/15 border border-amber-500/40 rounded-xl p-5 text-left">
                <h3 className="font-bold text-amber-300 mb-2">
                  📚 Temas recomendados para revisão:
                </h3>
                <ul className="list-disc list-inside text-sm text-amber-100 space-y-1">
                  {themesToReview.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="bg-emerald-500/15 border border-emerald-500/40 rounded-xl p-5">
                <p className="text-emerald-200 font-medium">
                  🌟 Excelente! Você mandou muito bem em todos os temas desta atividade.
                </p>
              </div>
            )}

            {teacherFeedback ? (
              <div className="bg-purple-500/15 border border-purple-500/40 rounded-xl p-5 text-left">
                <h3 className="font-bold text-purple-300 mb-1">
                  👩‍🏫 Devolutiva do Professor:
                </h3>
                <p className="text-sm text-purple-100">{teacherFeedback}</p>
              </div>
            ) : (
              <p className="text-sm text-gray-300 bg-gray-900/60 p-4 rounded-xl border border-gray-700">
                💬 Suas respostas foram enviadas. <strong>O seu professor irá retornar para você com o feedback detalhado!</strong>
              </p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

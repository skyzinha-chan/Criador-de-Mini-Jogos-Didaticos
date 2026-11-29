import React, { useState, useEffect, useMemo } from 'react';
import {
  subscribeTeacherSubmissions,
  deleteSubmission,
  saveTeacherFeedback,
} from '../services/submissionService.js';

export default function MetricasProfessor({ teacherId }) {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subTab, setSubTab] = useState('alunos'); // 'alunos' | 'testes'
  const [filterClassroom, setFilterClassroom] = useState('all');
  const [selectedActivityTitle, setSelectedActivityTitle] = useState('all');
  const [editingFeedbackId, setEditingFeedbackId] = useState(null);
  const [feedbackDraft, setFeedbackDraft] = useState('');

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeTeacherSubmissions(teacherId, (list) => {
      setSubmissions(list);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [teacherId]);

  const classroomsList = useMemo(() => {
    return Array.from(new Set(submissions.map((s) => s.classroomLabel).filter(Boolean)));
  }, [submissions]);

  const activitiesList = useMemo(() => {
    return Array.from(new Set(submissions.map((s) => s.activityTitle).filter(Boolean)));
  }, [submissions]);

  const filteredSubmissions = useMemo(() => {
    return submissions.filter((s) => {
      if (filterClassroom !== 'all' && s.classroomLabel !== filterClassroom) return false;
      if (subTab === 'testes' && selectedActivityTitle !== 'all' && s.activityTitle !== selectedActivityTitle) {
        return false;
      }
      return true;
    });
  }, [submissions, filterClassroom, subTab, selectedActivityTitle]);

  const stats = useMemo(() => {
    if (filteredSubmissions.length === 0) {
      return { avg: 0, total: 0, topMissedThemes: [] };
    }
    const total = filteredSubmissions.length;
    const avg = Math.round(
      filteredSubmissions.reduce((acc, s) => acc + (Number(s.score) || 0), 0) / total
    );

    const themeCounts = {};
    filteredSubmissions.forEach((s) => {
      (s.themesToReview || []).forEach((t) => {
        themeCounts[t] = (themeCounts[t] || 0) + 1;
      });
    });

    const topMissedThemes = Object.entries(themeCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return { avg, total, topMissedThemes };
  }, [filteredSubmissions]);

  // Gráfico por pergunta + Mapa de Calor por Tema + Comparativo entre Turmas
  const analytics = useMemo(() => {
    const questionStats = {};
    const themeStats = {};
    const classroomStats = {};

    filteredSubmissions.forEach((s) => {
      const cls = s.classroomLabel || 'Sem turma';
      if (!classroomStats[cls]) classroomStats[cls] = { sum: 0, count: 0 };
      classroomStats[cls].sum += Number(s.score) || 0;
      classroomStats[cls].count += 1;

      (s.answerDetails || []).forEach((ans) => {
        const qKey = ans.question || 'Pergunta';
        if (!questionStats[qKey]) questionStats[qKey] = { correct: 0, wrong: 0, theme: ans.theme };
        if (ans.isCorrect) questionStats[qKey].correct += 1;
        else questionStats[qKey].wrong += 1;

        const tKey = ans.theme || 'Geral';
        if (!themeStats[tKey]) themeStats[tKey] = { correct: 0, total: 0 };
        themeStats[tKey].total += 1;
        if (ans.isCorrect) themeStats[tKey].correct += 1;
      });
    });

    const questionsList = Object.entries(questionStats).map(([question, d]) => {
      const total = d.correct + d.wrong;
      const pct = total > 0 ? Math.round((d.correct / total) * 100) : 0;
      return { question, theme: d.theme, correct: d.correct, wrong: d.wrong, total, pct };
    });

    const themesHeatmap = Object.entries(themeStats).map(([theme, d]) => ({
      theme,
      pct: d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0,
      total: d.total,
    }));

    const classroomComparison = Object.entries(classroomStats).map(([classroom, d]) => ({
      classroom,
      avg: d.count > 0 ? Math.round(d.sum / d.count) : 0,
      count: d.count,
    }));

    return { questionsList, themesHeatmap, classroomComparison };
  }, [filteredSubmissions]);

  function handleExportCSV() {
    const headers = ['Aluno', 'Atividade', 'Turma', 'Progresso', 'Nota (%)', 'Acertos', 'Total', 'Temas para Revisar', 'Devolutiva'];
    const rows = filteredSubmissions.map((s) => [
      `"${(s.studentName || '').replace(/"/g, '""')}"`,
      `"${(s.activityTitle || '').replace(/"/g, '""')}"`,
      `"${(s.classroomLabel || '').replace(/"/g, '""')}"`,
      s.status === 'in_progress' ? 'Em andamento' : 'Concluido',
      s.score ?? 0,
      s.correctCount ?? 0,
      s.totalQuestions ?? 0,
      `"${(s.themesToReview || []).join('; ').replace(/"/g, '""')}"`,
      `"${(s.teacherFeedback || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `relatorio-notas-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return <p className="text-gray-400 text-sm">Carregando métricas...</p>;
  }

  return (
    <div className="space-y-6">
      {/* Sub-abas + Ações */}
      <div className="flex flex-wrap justify-between items-center gap-3 print:hidden">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSubTab('alunos')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              subTab === 'alunos' ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            📊 Desempenho por Aluno
          </button>
          <button
            type="button"
            onClick={() => setSubTab('testes')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              subTab === 'testes' ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            📈 Desempenho por Teste
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {classroomsList.length > 0 && (
            <select
              value={filterClassroom}
              onChange={(e) => setFilterClassroom(e.target.value)}
              className="bg-gray-800 border border-gray-600 rounded-lg px-3 py-1.5 text-xs text-white"
            >
              <option value="all">Todas as Turmas</option>
              {classroomsList.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          )}
          <button
            type="button"
            disabled={filteredSubmissions.length === 0}
            onClick={handleExportCSV}
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-gray-700 disabled:text-gray-400 rounded-lg text-xs font-semibold transition"
          >
            📥 Exportar CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-xs font-semibold transition"
          >
            🖨️ Salvar PDF
          </button>
        </div>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gray-900/60 p-5 rounded-xl border border-gray-700">
          <span className="text-xs text-gray-400 uppercase font-bold">Total de Envios</span>
          <p className="text-3xl font-bold text-white mt-1">{stats.total}</p>
        </div>
        <div className="bg-gray-900/60 p-5 rounded-xl border border-gray-700">
          <span className="text-xs text-gray-400 uppercase font-bold">Média Geral</span>
          <p className="text-3xl font-bold text-emerald-400 mt-1">{stats.avg}%</p>
        </div>
        <div className="bg-gray-900/60 p-5 rounded-xl border border-gray-700">
          <span className="text-xs text-gray-400 uppercase font-bold">Temas para Revisão</span>
          {stats.topMissedThemes.length === 0 ? (
            <p className="text-sm text-gray-400 mt-2">Nenhum tema com erro ainda.</p>
          ) : (
            <ul className="mt-2 space-y-1 text-xs text-amber-300">
              {stats.topMissedThemes.map(([theme, count]) => (
                <li key={theme}>• {theme} ({count} aluno{count > 1 ? 's' : ''})</li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {subTab === 'alunos' ? (
        <div className="bg-gray-900/60 p-5 rounded-2xl border border-gray-700">
          <h3 className="text-lg font-bold text-white mb-4">📊 Desempenho por Aluno</h3>
          {filteredSubmissions.length === 0 ? (
            <p className="text-sm text-gray-400">Nenhum aluno respondeu às atividades ainda.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-700 text-gray-400 text-xs uppercase">
                    <th className="py-2 pr-4">Aluno</th>
                    <th className="py-2 pr-4">Atividade / Turma</th>
                    <th className="py-2 pr-4">Progresso</th>
                    <th className="py-2 pr-4">Nota</th>
                    <th className="py-2 pr-4">Temas para Revisar</th>
                    <th className="py-2 text-right print:hidden">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {filteredSubmissions.map((s) => {
                    const isInProgress = s.status === 'in_progress';
                    const answered = s.answeredCount ?? s.totalQuestions ?? 0;
                    const total = s.totalQuestions ?? 0;
                    return (
                      <React.Fragment key={s.id}>
                        <tr>
                          <td className="py-3 pr-4 font-semibold text-white">{s.studentName}</td>
                          <td className="py-3 pr-4 text-gray-300">
                            <div>{s.activityTitle}</div>
                            <div className="text-xs text-gray-400">{s.classroomLabel}</div>
                          </td>
                          <td className="py-3 pr-4">
                            {isInProgress ? (
                              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300">
                                ⏳ Em andamento ({answered}/{total})
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300">
                                ✅ Concluído ({total}/{total})
                              </span>
                            )}
                          </td>
                          <td className="py-3 pr-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                s.score >= 70
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : s.score >= 50
                                  ? 'bg-amber-500/20 text-amber-300'
                                  : 'bg-rose-500/20 text-rose-300'
                              }`}
                            >
                              {s.score}% ({s.correctCount}/{s.totalQuestions})
                            </span>
                          </td>
                          <td className="py-3 pr-4 text-xs text-amber-200">
                            {(s.themesToReview || []).length > 0 ? s.themesToReview.join(', ') : 'Nenhum'}
                          </td>
                          <td className="py-3 text-right space-x-2 print:hidden">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingFeedbackId(editingFeedbackId === s.id ? null : s.id);
                                setFeedbackDraft(s.teacherFeedback || '');
                              }}
                              className="text-xs text-purple-300 hover:text-purple-200"
                            >
                              💬 Devolutiva
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteSubmission(s.id)}
                              className="text-xs text-rose-400 hover:text-rose-300"
                            >
                              Excluir
                            </button>
                          </td>
                        </tr>
                        {editingFeedbackId === s.id && (
                          <tr className="bg-gray-800/60 print:hidden">
                            <td colSpan={6} className="p-3">
                              <div className="flex flex-wrap gap-2 items-center">
                                <input
                                  type="text"
                                  value={feedbackDraft}
                                  onChange={(e) => setFeedbackDraft(e.target.value)}
                                  placeholder={`Escreva uma devolutiva individual para ${s.studentName}...`}
                                  className="flex-grow bg-gray-900 border border-gray-600 rounded-lg px-3 py-1.5 text-xs text-white"
                                />
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await saveTeacherFeedback(s.id, feedbackDraft);
                                    setEditingFeedbackId(null);
                                  }}
                                  className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 rounded-lg text-xs font-semibold text-white"
                                >
                                  Salvar
                                </button>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Filtro por Teste */}
          <div className="flex items-center gap-3 print:hidden">
            <label className="text-xs text-gray-300 font-semibold">Selecionar Teste:</label>
            <select
              value={selectedActivityTitle}
              onChange={(e) => setSelectedActivityTitle(e.target.value)}
              className="bg-gray-800 border border-gray-600 rounded-lg px-3 py-1.5 text-xs text-white"
            >
              <option value="all">Todos os Testes</option>
              {activitiesList.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>

          {/* Gráfico de Acertos vs Erros por Pergunta */}
          <div className="bg-gray-900/60 p-5 rounded-2xl border border-gray-700 space-y-4">
            <h3 className="text-lg font-bold text-white">📈 Acertos vs. Erros por Pergunta</h3>
            {analytics.questionsList.length === 0 ? (
              <p className="text-sm text-gray-400">
                Ainda não há respostas detalhadas por pergunta para exibir gráficos.
              </p>
            ) : (
              <div className="space-y-3">
                {analytics.questionsList.map((q) => (
                  <div key={q.question} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-200 font-medium">{q.question}</span>
                      <span className="text-gray-400 shrink-0 ml-2">
                        ✅ {q.correct} | ❌ {q.wrong} ({q.pct}% acerto)
                      </span>
                    </div>
                    <div className="w-full h-3 bg-rose-500/40 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all"
                        style={{ width: `${q.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Comparativo entre Turmas & Mapa de Calor por Tema */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-900/60 p-5 rounded-2xl border border-gray-700 space-y-3">
              <h3 className="text-base font-bold text-white">🏫 Comparativo entre Turmas</h3>
              {analytics.classroomComparison.length === 0 ? (
                <p className="text-xs text-gray-400">Sem dados de turmas.</p>
              ) : (
                analytics.classroomComparison.map((c) => (
                  <div key={c.classroom} className="space-y-1">
                    <div className="flex justify-between text-xs text-gray-300">
                      <span>{c.classroom} ({c.count} envio{c.count > 1 ? 's' : ''})</span>
                      <span className="font-bold text-white">{c.avg}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full"
                        style={{ width: `${c.avg}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="bg-gray-900/60 p-5 rounded-2xl border border-gray-700 space-y-3">
              <h3 className="text-base font-bold text-white">🔥 Mapa de Calor por Tema</h3>
              {analytics.themesHeatmap.length === 0 ? (
                <p className="text-xs text-gray-400">Sem dados por tema ainda.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {analytics.themesHeatmap.map((t) => {
                    const colorClass =
                      t.pct >= 75
                        ? 'bg-emerald-500/25 border-emerald-500/50 text-emerald-200'
                        : t.pct >= 50
                        ? 'bg-amber-500/25 border-amber-500/50 text-amber-200'
                        : 'bg-rose-500/25 border-rose-500/50 text-rose-200';
                    return (
                      <div key={t.theme} className={`px-3 py-2 rounded-xl border text-xs font-semibold ${colorClass}`}>
                        {t.theme}: {t.pct}%
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

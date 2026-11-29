import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { questions as presetQuestionsMap, themeTitles } from '../data/gameData.js';
import { getTeacherClassrooms } from '../services/classroomService.js';
import {
  getTeacherQuestions,
  createQuestion,
  deleteQuestion,
  getTeacherActivities,
  createActivity,
  updateActivity,
  deleteActivity,
} from '../services/questionActivityService.js';

export default function BancoPerguntasManager({ teacherId }) {
  const [teacherQuestions, setTeacherQuestions] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  // Nova pergunta
  const [qTheme, setQTheme] = useState('Computação');
  const [qText, setQText] = useState('');
  const [opt1, setOpt1] = useState('');
  const [opt2, setOpt2] = useState('');
  const [opt3, setOpt3] = useState('');
  const [correctOpt, setCorrectOpt] = useState(0);
  const [qStatus, setQStatus] = useState('');

  // Montar atividade
  const [activityTitle, setActivityTitle] = useState('');
  const [selectedClassroomId, setSelectedClassroomId] = useState('');
  const [selectedQuestionIds, setSelectedQuestionIds] = useState([]);
  const [actMechanic, setActMechanic] = useState('choice');
  const [actRule, setActRule] = useState('time');
  const [actFeedback, setActFeedback] = useState('sound');
  const [actStatus, setActStatus] = useState('');
  const [lastCreated, setLastCreated] = useState(null);
  const [qrOpenId, setQrOpenId] = useState(null);
  const [editingActivityId, setEditingActivityId] = useState(null);
  const [editForm, setEditForm] = useState({
    title: '',
    mechanic: 'choice',
    rule: 'time',
    feedback: 'sound',
    questions: [],
  });

  // Lista plana de perguntas pré-existentes (converte formato { q, a, o } para { question, options, correct })
  const presetList = useMemo(() => {
    const list = [];
    for (const [themeKey, items] of Object.entries(presetQuestionsMap)) {
      const themeLabel = themeTitles[themeKey] || themeKey;
      items.forEach((item, idx) => {
        if (item.q && item.a && Array.isArray(item.o)) {
          const allOpts = [item.a, ...item.o];
          // Embaralha determinístico simples pelo índice para variar a posição da correta
          const shift = idx % allOpts.length;
          const rotated = [...allOpts.slice(shift), ...allOpts.slice(0, shift)];
          const correctIdx = rotated.indexOf(item.a);
          list.push({
            id: `preset-${themeKey}-${idx}`,
            theme: themeLabel,
            question: item.q,
            options: rotated,
            correct: correctIdx,
            isPreset: true,
          });
        } else {
          list.push({
            id: `preset-${themeKey}-${idx}`,
            theme: themeLabel,
            question: item.question || '',
            options: item.options || [],
            correct: item.correct ?? 0,
            isPreset: true,
          });
        }
      });
    }
    return list;
  }, []);

  const allQuestions = useMemo(
    () => [...teacherQuestions, ...presetList],
    [teacherQuestions, presetList]
  );

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [qs, cls, acts] = await Promise.all([
        getTeacherQuestions(teacherId),
        getTeacherClassrooms(teacherId),
        getTeacherActivities(teacherId),
      ]);
      setTeacherQuestions(qs);
      setClassrooms(cls);
      setActivities(acts);
      if (cls.length > 0 && !selectedClassroomId) {
        setSelectedClassroomId(cls[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [teacherId, selectedClassroomId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleCreateQuestion(e) {
    e.preventDefault();
    setQStatus('Salvando...');
    try {
      await createQuestion({
        teacherId,
        theme: qTheme,
        question: qText,
        options: [opt1.trim(), opt2.trim(), opt3.trim()],
        correct: correctOpt,
      });
      setQText('');
      setOpt1('');
      setOpt2('');
      setOpt3('');
      setCorrectOpt(0);
      setQStatus('✅ Pergunta salva no banco!');
      await loadAll();
      setTimeout(() => setQStatus(''), 3000);
    } catch (err) {
      console.error(err);
      setQStatus('❌ Erro ao salvar pergunta.');
    }
  }

  function toggleQuestionSelection(id) {
    setSelectedQuestionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleCreateActivity(e) {
    e.preventDefault();
    if (!activityTitle.trim() || !selectedClassroomId || selectedQuestionIds.length === 0) {
      return;
    }
    const classroom = classrooms.find((c) => c.id === selectedClassroomId);
    const chosenQuestions = allQuestions
      .filter((q) => selectedQuestionIds.includes(q.id))
      .map((q) => ({
        theme: q.theme || 'Geral',
        question: q.question || '',
        options: Array.isArray(q.options) ? q.options : [],
        correct: q.correct ?? q.answer ?? 0,
      }));

    setActStatus('Criando atividade...');
    try {
      const created = await createActivity({
        teacherId,
        classroomId: selectedClassroomId,
        classroomLabel: classroom ? `${classroom.discipline} • ${classroom.name}` : '',
        title: activityTitle,
        questions: chosenQuestions,
        mechanic: actMechanic,
        rule: actRule,
        feedback: actFeedback,
      });
      setActivityTitle('');
      setSelectedQuestionIds([]);
      setLastCreated({
        id: created.id,
        shortCode: created.shortCode,
        link: `${window.location.origin}/atividade/${created.id}`,
      });
      setActStatus('✅ Atividade aplicada!');
      await loadAll();
    } catch (err) {
      console.error(err);
      setActStatus(`❌ Erro ao criar atividade: ${err?.message || 'verifique o console'}`);
    }
  }

  return (
    <div className="space-y-8">
      {/* 1. Criar Nova Pergunta */}
      <form
        onSubmit={handleCreateQuestion}
        className="bg-gray-900/60 p-6 rounded-2xl border border-gray-700 space-y-4"
      >
        <h2 className="text-xl font-bold text-blue-300">➕ Criar Nova Pergunta</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-300 mb-1">Tema / Assunto *</label>
            <input
              type="text"
              required
              value={qTheme}
              onChange={(e) => setQTheme(e.target.value)}
              placeholder="Ex: Pensamento Computacional"
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-300 mb-1">Resposta Correta *</label>
            <select
              value={correctOpt}
              onChange={(e) => setCorrectOpt(Number(e.target.value))}
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
            >
              <option value={0}>Opção 1</option>
              <option value={1}>Opção 2</option>
              <option value={2}>Opção 3</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs text-gray-300 mb-1">Enunciado da Pergunta *</label>
          <input
            type="text"
            required
            value={qText}
            onChange={(e) => setQText(e.target.value)}
            placeholder="Digite a pergunta..."
            className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={opt1}
            onChange={(e) => setOpt1(e.target.value)}
            placeholder="Opção 1"
            className="bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
          />
          <input
            type="text"
            required
            value={opt2}
            onChange={(e) => setOpt2(e.target.value)}
            placeholder="Opção 2"
            className="bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
          />
          <input
            type="text"
            required
            value={opt3}
            onChange={(e) => setOpt3(e.target.value)}
            placeholder="Opção 3"
            className="bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
          />
        </div>

        {qStatus && <p className="text-sm text-emerald-400">{qStatus}</p>}

        <button
          type="submit"
          className="px-5 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl font-semibold text-sm transition"
        >
          💾 Salvar no Banco de Perguntas
        </button>
      </form>

      {/* 2. Montar e Aplicar Atividade para Turma */}
      <form
        onSubmit={handleCreateActivity}
        className="bg-gray-900/60 p-6 rounded-2xl border border-gray-700 space-y-4"
      >
        <h2 className="text-xl font-bold text-purple-300">
          🚀 Aplicar Atividade para uma Turma
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-300 mb-1">Título da Atividade *</label>
            <input
              type="text"
              required
              value={activityTitle}
              onChange={(e) => setActivityTitle(e.target.value)}
              placeholder="Ex: Missão 01 - Algoritmos"
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-300 mb-1">Selecionar Turma *</label>
            <select
              required
              value={selectedClassroomId}
              onChange={(e) => setSelectedClassroomId(e.target.value)}
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
            >
              {classrooms.length === 0 && <option value="">Cadastre uma turma primeiro</option>}
              {classrooms.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.discipline} • {c.name} ({c.students?.length || 0} alunos)
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-gray-300 mb-1">2. Mecânica (Interação)</label>
            <select
              value={actMechanic}
              onChange={(e) => setActMechanic(e.target.value)}
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
            >
              <option value="choice">Múltipla Escolha</option>
              <option value="drag">Arrastar e Soltar</option>
              <option value="type">Digitar Resposta</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-300 mb-1">3. Regra (Desafio)</label>
            <select
              value={actRule}
              onChange={(e) => setActRule(e.target.value)}
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
            >
              <option value="time">Limite de Tempo (30s)</option>
              <option value="lives">Sistema de Vidas (3 ❤️)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-300 mb-1">4. Feedback (Comunicação)</label>
            <select
              value={actFeedback}
              onChange={(e) => setActFeedback(e.target.value)}
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
            >
              <option value="sound">Visual + Sons</option>
              <option value="visual">Apenas Visual</option>
            </select>
          </div>
        </div>

        <div>
          <p className="text-xs text-gray-300 mb-2">
            Selecione as perguntas ({selectedQuestionIds.length} selecionada(s)):
          </p>
          <div className="max-h-56 overflow-y-auto space-y-2 bg-gray-800/70 p-3 rounded-xl border border-gray-700">
            {loading ? (
              <p className="text-xs text-gray-400">Carregando perguntas...</p>
            ) : (
              allQuestions.map((q) => {
                const checked = selectedQuestionIds.includes(q.id);
                return (
                  <label
                    key={q.id}
                    className={`flex items-start justify-between gap-3 p-2.5 rounded-lg border cursor-pointer transition ${
                      checked
                        ? 'bg-purple-600/20 border-purple-400'
                        : 'bg-gray-900/50 border-gray-700 hover:border-gray-500'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleQuestionSelection(q.id)}
                        className="mt-1"
                      />
                      <div>
                        <span className="text-[11px] font-bold uppercase text-purple-300">
                          {q.theme} {q.isPreset ? '• Pré-existente' : '• Minha Pergunta'}
                        </span>
                        <p className="text-sm text-white">{q.question}</p>
                      </div>
                    </div>
                    {!q.isPreset && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          deleteQuestion(q.id).then(loadAll);
                        }}
                        className="text-xs text-rose-400 hover:text-rose-300 shrink-0"
                      >
                        Excluir
                      </button>
                    )}
                  </label>
                );
              })
            )}
          </div>
        </div>

        {actStatus && <p className="text-sm text-emerald-400">{actStatus}</p>}

        {lastCreated && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/40 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="space-y-2 w-full">
              <p className="text-sm text-emerald-200 font-semibold">
                Código para os alunos: <span className="text-lg font-mono bg-gray-900 px-2.5 py-0.5 rounded text-white tracking-widest">{lastCreated.shortCode}</span>
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={lastCreated.link}
                  className="flex-grow bg-gray-900 border border-gray-700 rounded px-2.5 py-1.5 text-xs text-gray-200"
                />
                <button
                  type="button"
                  onClick={() => navigator.clipboard.writeText(lastCreated.link)}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 rounded text-xs font-semibold text-white"
                >
                  Copiar Link
                </button>
              </div>
            </div>
            <div className="bg-white p-2 rounded-lg shrink-0">
              <QRCodeSVG value={lastCreated.link} size={96} />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={classrooms.length === 0 || selectedQuestionIds.length === 0}
          className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 disabled:bg-gray-700 disabled:text-gray-400 rounded-xl font-semibold text-sm transition"
        >
          🚀 Gerar Link da Atividade
        </button>
      </form>

      {/* 3. Atividades Aplicadas */}
      <div className="space-y-3">
        <h3 className="text-lg font-bold text-white">📋 Atividades Aplicadas</h3>
        {activities.length === 0 ? (
          <p className="text-sm text-gray-400">Nenhuma atividade aplicada ainda.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activities.map((act) => {
              const link = `${window.location.origin}/atividade/${act.id}`;
              return (
                <div
                  key={act.id}
                  className="bg-gray-900/60 p-4 rounded-xl border border-gray-700 space-y-2"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-bold text-purple-400">
                        {act.classroomLabel}
                      </span>
                      <h4 className="font-bold text-white">{act.title}</h4>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingActivityId(act.id);
                          setEditForm({
                            title: act.title || '',
                            mechanic: act.mechanic || 'choice',
                            rule: act.rule || 'time',
                            feedback: act.feedback || 'sound',
                            questions: Array.isArray(act.questions) ? act.questions : [],
                          });
                        }}
                        className="text-xs text-blue-400 hover:text-blue-300"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteActivity(act.id).then(loadAll)}
                        className="text-xs text-rose-400 hover:text-rose-300"
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400">
                    {act.questions?.length || 0} pergunta(s)
                    {act.shortCode && (
                      <>
                        {' '}• Código:{' '}
                        <span className="font-mono font-bold text-white bg-gray-800 px-1.5 py-0.5 rounded">
                          {act.shortCode}
                        </span>
                      </>
                    )}
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      readOnly
                      value={link}
                      className="flex-grow bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs text-gray-300"
                    />
                    <button
                      type="button"
                      onClick={() => navigator.clipboard.writeText(link)}
                      className="px-2.5 py-1 bg-gray-700 hover:bg-gray-600 rounded text-xs font-medium"
                    >
                      Copiar
                    </button>
                    <button
                      type="button"
                      onClick={() => setQrOpenId(qrOpenId === act.id ? null : act.id)}
                      className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 rounded text-xs font-medium"
                    >
                      QR Code
                    </button>
                  </div>
                  {qrOpenId === act.id && (
                    <div className="pt-2 flex justify-center">
                      <div className="bg-white p-2.5 rounded-xl">
                        <QRCodeSVG value={link} size={128} />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Pop-up de Edição da Atividade */}
      {editingActivityId && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 border border-gray-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex justify-between items-center border-b border-gray-700 pb-3">
              <h3 className="text-xl font-bold text-white">✏️ Editar Atividade</h3>
              <button
                type="button"
                onClick={() => setEditingActivityId(null)}
                className="text-gray-400 hover:text-white text-2xl leading-none"
              >
                &times;
              </button>
            </div>

            <div>
              <label className="block text-xs text-gray-300 mb-1">Título da Atividade</label>
              <input
                type="text"
                value={editForm.title}
                onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-gray-300 mb-1">Mecânica</label>
                <select
                  value={editForm.mechanic}
                  onChange={(e) => setEditForm((f) => ({ ...f, mechanic: e.target.value }))}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-2.5 py-2 text-xs text-white"
                >
                  <option value="choice">Múltipla Escolha</option>
                  <option value="drag">Arrastar e Soltar</option>
                  <option value="type">Digitar Resposta</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-300 mb-1">Regra</label>
                <select
                  value={editForm.rule}
                  onChange={(e) => setEditForm((f) => ({ ...f, rule: e.target.value }))}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-2.5 py-2 text-xs text-white"
                >
                  <option value="time">Limite de Tempo (30s)</option>
                  <option value="lives">Sistema de Vidas (3 ❤️)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-300 mb-1">Feedback</label>
                <select
                  value={editForm.feedback}
                  onChange={(e) => setEditForm((f) => ({ ...f, feedback: e.target.value }))}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-2.5 py-2 text-xs text-white"
                >
                  <option value="sound">Visual + Sons</option>
                  <option value="visual">Apenas Visual</option>
                </select>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-purple-300 mb-2">
                Perguntas na Atividade ({editForm.questions.length})
              </p>
              <div className="max-h-40 overflow-y-auto space-y-1.5 bg-gray-900/60 p-3 rounded-xl border border-gray-700">
                {editForm.questions.map((q, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center gap-2 bg-gray-800 px-3 py-1.5 rounded-lg text-xs"
                  >
                    <span className="text-gray-200 truncate">
                      <strong>{q.theme}:</strong> {q.question}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditForm((f) => ({
                          ...f,
                          questions: f.questions.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-rose-400 hover:text-rose-300 shrink-0"
                    >
                      Remover
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-blue-300 mb-2">
                Adicionar Pergunta do Banco
              </p>
              <div className="max-h-40 overflow-y-auto space-y-1.5 bg-gray-900/60 p-3 rounded-xl border border-gray-700">
                {allQuestions.map((q) => {
                  const alreadyIn = editForm.questions.some((eq) => eq.question === q.question);
                  return (
                    <div
                      key={q.id}
                      className="flex justify-between items-center gap-2 bg-gray-800 px-3 py-1.5 rounded-lg text-xs"
                    >
                      <span className="text-gray-300 truncate">
                        <strong>{q.theme}:</strong> {q.question}
                      </span>
                      <button
                        type="button"
                        disabled={alreadyIn}
                        onClick={() =>
                          setEditForm((f) => ({
                            ...f,
                            questions: [
                              ...f.questions,
                              {
                                theme: q.theme || 'Geral',
                                question: q.question || '',
                                options: Array.isArray(q.options) ? q.options : [],
                                correct: q.correct ?? q.answer ?? 0,
                              },
                            ],
                          }))
                        }
                        className="px-2 py-0.5 rounded bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:text-gray-500 text-white shrink-0"
                      >
                        {alreadyIn ? 'Adicionada' : '+ Adicionar'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-gray-700">
              <button
                type="button"
                onClick={() => setEditingActivityId(null)}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-xl text-sm"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={async () => {
                  await updateActivity(editingActivityId, editForm);
                  setEditingActivityId(null);
                  await loadAll();
                }}
                className="px-5 py-2 bg-purple-600 hover:bg-purple-500 rounded-xl text-sm font-semibold text-white"
              >
                💾 Salvar Alterações
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect, useCallback } from 'react';
import {
  getTeacherClassrooms,
  createClassroom,
  updateClassroomStudents,
  deleteClassroom,
} from '../services/classroomService.js';
import { parseStudentsFromFile } from '../utils/studentImporter.js';

const STANDARD_DISCIPLINES = [
  // Computação & Tecnologia (BNCC Computação / 2026)
  'Computação',
  'Pensamento Computacional',
  'Educação Midiática',
  'Robótica',
  'Inteligência Artificial',
  'Programação',
  // LDB / Novo Ensino Médio (Obrigatórias 2026)
  'Língua Portuguesa',
  'Matemática',
  'Inglês',
  'Espanhol',
  'Artes',
  'Educação Física',
  'História',
  'Geografia',
  'Sociologia',
  'Filosofia',
  'Biologia',
  'Física',
  'Química',
  'Ciências',
  'Ensino Religioso',
];

const GRADE_OPTIONS = [
  '1º Ano',
  '2º Ano',
  '3º Ano',
  '4º Ano',
  '5º Ano',
  '6º Ano',
  '7º Ano',
  '8º Ano',
  '9º Ano',
  '1ª Série EM',
  '2ª Série EM',
  '3ª Série EM',
];

const CLASS_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default function TurmasManager({ teacherId }) {
  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDiscipline, setSelectedDiscipline] = useState('Computação');
  const [customDiscipline, setCustomDiscipline] = useState('');
  const [grade, setGrade] = useState('5º Ano');
  const [classLetter, setClassLetter] = useState('A');
  const [manualStudent, setManualStudent] = useState('');
  const [draftStudents, setDraftStudents] = useState([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadClassrooms = useCallback(async () => {
    setLoading(true);
    try {
      const list = await getTeacherClassrooms(teacherId);
      setClassrooms(list);
    } catch (err) {
      console.error(err);
      setErrorMsg('Erro ao carregar turmas. Verifique as regras do Firestore.');
    } finally {
      setLoading(false);
    }
  }, [teacherId]);

  useEffect(() => {
    loadClassrooms();
  }, [loadClassrooms]);

  function handleAddManualStudent() {
    const name = manualStudent.trim();
    if (!name) return;
    if (!draftStudents.includes(name)) {
      setDraftStudents((prev) => [...prev, name]);
    }
    setManualStudent('');
  }

  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setStatusMsg('Lendo arquivo...');
    try {
      const parsed = await parseStudentsFromFile(file);
      if (parsed.length === 0) {
        setErrorMsg('Nenhum nome de aluno encontrado no arquivo.');
        setStatusMsg('');
      } else {
        setDraftStudents((prev) => Array.from(new Set([...prev, ...parsed])));
        setStatusMsg(`✅ ${parsed.length} aluno(s) importado(s) de "${file.name}".`);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Erro ao ler o arquivo.');
      setStatusMsg('');
    }
    e.target.value = '';
  }

  async function handleCreateClassroom(e) {
    e.preventDefault();
    const finalDiscipline =
      selectedDiscipline === 'Outro' ? customDiscipline.trim() : selectedDiscipline;
    if (!finalDiscipline) return;
    const finalTurmaName = `${grade} ${classLetter}`;

    setErrorMsg('');
    setStatusMsg('Salvando turma...');
    try {
      await createClassroom({
        teacherId,
        discipline: finalDiscipline,
        name: finalTurmaName,
        students: draftStudents,
      });
      setCustomDiscipline('');
      setDraftStudents([]);
      setStatusMsg('✅ Turma criada com sucesso!');
      await loadClassrooms();
    } catch (err) {
      console.error(err);
      setErrorMsg('Erro ao salvar turma no Firestore. Verifique se as regras (firestore.rules) foram publicadas.');
      setStatusMsg('');
    }
  }

  async function handleRemoveStudentFromClassroom(classroom, studentName) {
    const updated = (classroom.students || []).filter((s) => s !== studentName);
    await updateClassroomStudents(classroom.id, updated);
    await loadClassrooms();
  }

  async function handleDeleteClassroom(id) {
    await deleteClassroom(id);
    await loadClassrooms();
  }

  return (
    <div className="space-y-8">
      {/* Formulário de Nova Disciplina & Turma */}
      <form
        onSubmit={handleCreateClassroom}
        className="bg-gray-900/60 p-6 rounded-2xl border border-gray-700 space-y-4"
      >
        <h2 className="text-xl font-bold text-purple-300">
          📚 Nova Disciplina e Turma
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-gray-300 mb-1">Disciplina *</label>
            <select
              value={selectedDiscipline}
              onChange={(e) => setSelectedDiscipline(e.target.value)}
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
            >
              {STANDARD_DISCIPLINES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
              <option value="Outro">Outro (digitar manualmente)</option>
            </select>
            {selectedDiscipline === 'Outro' && (
              <input
                type="text"
                required
                value={customDiscipline}
                onChange={(e) => setCustomDiscipline(e.target.value)}
                placeholder="Digite o nome da disciplina"
                className="mt-2 w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
              />
            )}
          </div>

          <div>
            <label className="block text-xs text-gray-300 mb-1">Ano / Série *</label>
            <select
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
            >
              {GRADE_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-gray-300 mb-1">Turma *</label>
            <select
              value={classLetter}
              onChange={(e) => setClassLetter(e.target.value)}
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
            >
              {CLASS_LETTERS.map((l) => (
                <option key={l} value={l}>
                  Turma {l}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Adicionar Alunos Manualmente ou por Arquivo */}
        <div className="pt-2 border-t border-gray-700 space-y-3">
          <p className="text-sm font-semibold text-gray-200">
            👥 Lista de Alunos ({draftStudents.length})
          </p>

          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={manualStudent}
              onChange={(e) => setManualStudent(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddManualStudent();
                }
              }}
              placeholder="Digite o nome do aluno e clique em Adicionar"
              className="flex-grow bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
            />
            <button
              type="button"
              onClick={handleAddManualStudent}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-medium transition"
            >
              + Adicionar
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="cursor-pointer px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-semibold transition">
              📄 Importar Lista (.txt, .csv, .xlsx, .docx, .pdf)
              <input
                type="file"
                accept=".txt,.csv,.xlsx,.xls,.docx,.pdf"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            {draftStudents.length > 0 && (
              <button
                type="button"
                onClick={() => setDraftStudents([])}
                className="text-xs text-rose-400 hover:underline"
              >
                Limpar lista
              </button>
            )}
          </div>

          {draftStudents.length > 0 && (
            <div className="max-h-40 overflow-y-auto bg-gray-800/80 p-3 rounded-lg border border-gray-700 flex flex-wrap gap-2">
              {draftStudents.map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-600/30 border border-purple-500/40 text-xs text-purple-100"
                >
                  {s}
                  <button
                    type="button"
                    onClick={() =>
                      setDraftStudents((prev) => prev.filter((item) => item !== s))
                    }
                    className="text-purple-300 hover:text-white font-bold"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {statusMsg && <p className="text-emerald-400 text-sm">{statusMsg}</p>}
        {errorMsg && <p className="text-rose-400 text-sm">{errorMsg}</p>}

        <button
          type="submit"
          className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 rounded-xl font-semibold text-sm transition"
        >
          💾 Salvar Disciplina e Turma
        </button>
      </form>

      {/* Lista de Turmas Cadastradas */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white">📋 Minhas Turmas</h3>
        {loading ? (
          <p className="text-gray-400 text-sm">Carregando turmas...</p>
        ) : classrooms.length === 0 ? (
          <p className="text-gray-400 text-sm">Nenhuma turma cadastrada ainda.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {classrooms.map((c) => (
              <div
                key={c.id}
                className="bg-gray-900/60 p-5 rounded-xl border border-gray-700 flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <div>
                      <span className="text-xs font-bold uppercase text-purple-400">
                        {c.discipline}
                      </span>
                      <h4 className="text-lg font-bold text-white">{c.name}</h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteClassroom(c.id)}
                      className="text-xs text-rose-400 hover:text-rose-300"
                    >
                      Excluir
                    </button>
                  </div>
                  <p className="text-xs text-gray-400 mb-3">
                    {c.students?.length || 0} aluno(s) cadastrado(s)
                  </p>
                  <div className="max-h-32 overflow-y-auto flex flex-wrap gap-1.5">
                    {(c.students || []).map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gray-800 text-xs text-gray-200 border border-gray-700"
                      >
                        {s}
                        <button
                          type="button"
                          onClick={() => handleRemoveStudentFromClassroom(c, s)}
                          className="text-gray-400 hover:text-rose-400"
                          title="Remover aluno"
                        >
                          &times;
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

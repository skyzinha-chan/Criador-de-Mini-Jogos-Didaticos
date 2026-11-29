import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadData } from '../utils/dataManager.js';
import { playSound } from '../utils/audio.js';
import { getActivityByShortCode } from '../services/submissionService.js';

function speakText(text) {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    window.speechSynthesis.speak(utterance);
  }
}

export default function HomePage() {
  const [gameData, setGameData] = useState(() => loadData());
  const [selections, setSelections] = useState({
    theme: null,
    mechanic: null,
    rule: null,
    feedback: null,
  });

  const selectedCount = Object.values(selections).filter(Boolean).length;
  const progressPercent = (selectedCount / 4) * 100;
  const allSelected = selectedCount === 4;

  const [screen, setScreen] = useState('config'); // 'config' | 'game' | 'end'
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [feedbackMsg, setFeedbackMsg] = useState(null);
  const [answered, setAnswered] = useState(false);

  // Acessibilidade
  const [highContrast, setHighContrast] = useState(() => {
    return localStorage.getItem('highContrastEnabled') === 'true';
  });

  // Modo Professor
  const [teacherModalOpen, setTeacherModalOpen] = useState(false);
  const [newThemeName, setNewThemeName] = useState('');
  const [selectedThemeForQ, setSelectedThemeForQ] = useState('math');
  const [newQuestionText, setNewQuestionText] = useState('');
  const [opt1, setOpt1] = useState('');
  const [opt2, setOpt2] = useState('');
  const [opt3, setOpt3] = useState('');
  const [correctOpt, setCorrectOpt] = useState(0);
  const [teacherStatus, setTeacherStatus] = useState('');

  // Entrar como Aluno (código curto)
  const navigate = useNavigate();
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [shortCodeInput, setShortCodeInput] = useState('');
  const [codeError, setCodeError] = useState('');

  async function handleJoinByCode(e) {
    e.preventDefault();
    setCodeError('');
    try {
      const act = await getActivityByShortCode(shortCodeInput);
      if (!act) {
        setCodeError('Código não encontrado ou atividade encerrada.');
        return;
      }
      setStudentModalOpen(false);
      navigate(`/atividade/${act.id}`);
    } catch (err) {
      console.error(err);
      setCodeError('Erro ao buscar atividade.');
    }
  }

  useEffect(() => {
    if (highContrast) {
      document.body.classList.add('high-contrast');
    } else {
      document.body.classList.remove('high-contrast');
    }
    localStorage.setItem('highContrastEnabled', String(highContrast));
  }, [highContrast]);

  const currentQuestions = gameData.questions[selections.theme] || [];
  const currentQuestion = currentQuestions[currentQuestionIndex];

  const finishGame = useCallback(() => {
    setScreen('end');
  }, []);

  // Timer para regra 'timer'
  useEffect(() => {
    if (screen !== 'game' || selections.rule !== 'timer') return;
    if (timeLeft <= 0) {
      finishGame();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [screen, selections.rule, timeLeft, finishGame]);

  function startGame() {
    setCurrentQuestionIndex(0);
    setScore(0);
    setTimeLeft(30);
    setFeedbackMsg(null);
    setAnswered(false);
    setScreen('game');
  }

  function handleAnswer(optionIndex) {
    if (answered || !currentQuestion) return;
    setAnswered(true);

    const isCorrect = optionIndex === currentQuestion.correct;
    playSound(isCorrect ? 'correct' : 'incorrect', selections.feedback);

    if (isCorrect) {
      setScore((prev) => prev + 10);
      setFeedbackMsg({ type: 'correct', text: '✅ Resposta Correta! +10 pontos' });
    } else {
      setFeedbackMsg({
        type: 'incorrect',
        text: `❌ Ops! A resposta correta era: ${currentQuestion.options[currentQuestion.correct]}`,
      });
    }

    setTimeout(() => {
      if (currentQuestionIndex + 1 < currentQuestions.length) {
        setCurrentQuestionIndex((prev) => prev + 1);
        setFeedbackMsg(null);
        setAnswered(false);
      } else {
        finishGame();
      }
    }, 1200);
  }

  function handleSaveCustomQuestion(e) {
    e.preventDefault();
    const customData = JSON.parse(localStorage.getItem('customGameData')) || {
      themes: {},
      questions: {},
    };

    let targetThemeKey = selectedThemeForQ;
    if (newThemeName.trim()) {
      targetThemeKey = newThemeName
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '');
      customData.themes[targetThemeKey] = newThemeName.trim();
    }

    if (!customData.questions[targetThemeKey]) {
      customData.questions[targetThemeKey] = [];
    }

    customData.questions[targetThemeKey].push({
      question: newQuestionText.trim(),
      options: [opt1.trim(), opt2.trim(), opt3.trim()],
      correct: Number(correctOpt),
    });

    localStorage.setItem('customGameData', JSON.stringify(customData));
    setGameData(loadData());
    setNewThemeName('');
    setNewQuestionText('');
    setOpt1('');
    setOpt2('');
    setOpt3('');
    setCorrectOpt(0);
    setTeacherStatus('✅ Pergunta salva com sucesso no navegador!');
    setTimeout(() => setTeacherStatus(''), 3000);
  }

  return (
    <main className="flex-grow container mx-auto px-4 py-8 max-w-4xl">
      {/* Barra de Acessibilidade */}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6 bg-gray-800 p-4 rounded-xl border border-gray-700">
        <div className="flex items-center gap-3">
          <button
            type="button"
            id="high-contrast-toggle"
            role="switch"
            aria-checked={highContrast}
            onClick={() => setHighContrast((prev) => !prev)}
            className="px-3 py-1.5 rounded-lg bg-gray-700 hover:bg-gray-600 text-sm font-medium transition"
          >
            {highContrast ? '☀️ Contraste Normal' : '🌗 Alto Contraste'}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStudentModalOpen(true)}
            className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold transition"
          >
            🎓 Sou Aluno (Código)
          </button>
          <button
            type="button"
            onClick={() => navigate('/professor')}
            className="px-4 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-sm font-semibold transition"
          >
            👩‍🏫 Área do Professor
          </button>
        </div>
      </div>

      {/* TELA DE CONFIGURAÇÃO */}
      {screen === 'config' && (
        <section id="config-screen" className="bg-gray-800 p-6 md:p-8 rounded-2xl shadow-xl border border-gray-700">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold mb-1">Criador de Mini-Jogos Didáticos</h1>
            <p className="text-gray-200 font-medium mb-3">Atividade Interativa para a Turma</p>
            <p className="text-gray-400 text-sm max-w-2xl mx-auto">
              Vamos projetar um jogo juntos! A turma decide, e nós construímos. Escolham uma opção em cada categoria para definirmos os pilares do nosso jogo.
            </p>
          </div>

          {/* Barra de Progresso Azul */}
          <div className="mb-6">
            <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
              <div
                className="bg-blue-500 h-full rounded-full transition-all duration-300 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
            {gameData.pillarData.map((pillar) => {
              const pillarStyles = {
                theme: {
                  title: '1. Tema (Engajamento)',
                  color: 'text-blue-400',
                  icon: '↩️',
                  desc: 'Qual será o objetivo educacional do nosso jogo?',
                },
                mechanic: {
                  title: '2. Mecânica (Interação)',
                  color: 'text-emerald-400',
                  icon: '✨',
                  desc: 'Como o jogador irá interagir para responder?',
                },
                rule: {
                  title: '3. Regra (Desafio)',
                  color: 'text-rose-400',
                  icon: '❗',
                  desc: 'Qual condição adicionará um desafio ao jogo?',
                },
                feedback: {
                  title: '4. Feedback (Comunicação)',
                  color: 'text-amber-400',
                  icon: '💬',
                  desc: 'Como o jogo comunicará o acerto ou erro?',
                },
              }[pillar.name] || {
                title: pillar.label,
                color: 'text-blue-400',
                icon: '🎮',
                desc: '',
              };

              return (
                <div
                  key={pillar.name}
                  className="bg-gray-900/60 p-5 rounded-xl border border-gray-700 text-center flex flex-col justify-between"
                >
                  <div>
                    <h2 className={`text-base font-bold ${pillarStyles.color} mb-1`}>
                      {pillarStyles.icon} {pillarStyles.title}
                    </h2>
                    <p className="text-xs text-gray-400 mb-4">{pillarStyles.desc}</p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2.5">
                    {pillar.options.map((opt) => {
                      const isSelected = selections[pillar.name] === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() =>
                            setSelections((prev) => ({ ...prev, [pillar.name]: opt.value }))
                          }
                          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                            isSelected
                              ? 'bg-gray-700 border-2 border-white text-white shadow-sm'
                              : 'bg-gray-700/80 border-2 border-transparent text-gray-200 hover:bg-gray-600'
                          }`}
                        >
                          {opt.text}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col items-center gap-4">
            <button
              type="button"
              disabled={!allSelected}
              onClick={startGame}
              className={`px-7 py-3 rounded-xl font-bold text-base shadow-lg transition ${
                allSelected
                  ? 'bg-blue-600 hover:bg-blue-500 text-white cursor-pointer'
                  : 'bg-gray-600 text-gray-300 cursor-not-allowed opacity-80'
              }`}
            >
              🎮 Construir Protótipo do Jogo 🕹️ !
            </button>
          </div>
        </section>
      )}

      {/* TELA DO JOGO */}
      {screen === 'game' && (
        <section id="game-screen" className="bg-gray-800 p-6 md:p-8 rounded-2xl shadow-xl border border-gray-700">
          <div className="flex flex-wrap justify-between items-center gap-4 mb-6 pb-4 border-b border-gray-700">
            <div>
              <span className="text-xs uppercase tracking-wider text-purple-400 font-bold">
                Tema
              </span>
              <h2 className="text-xl font-bold">
                {gameData.themeTitles[selections.theme] || selections.theme}
              </h2>
            </div>

            <div className="flex items-center gap-4">
              {selections.rule === 'timer' && (
                <div className="bg-amber-500/20 text-amber-300 px-3 py-1 rounded-lg font-mono font-bold">
                  ⏱️ {timeLeft}s
                </div>
              )}
              <div className="bg-purple-500/20 text-purple-300 px-3 py-1 rounded-lg font-bold">
                🏆 {score} pts
              </div>
              <button
                type="button"
                onClick={() => setScreen('config')}
                className="text-sm text-gray-400 hover:text-white underline"
              >
                Voltar
              </button>
            </div>
          </div>

          {currentQuestion ? (
            <div>
              <div className="flex justify-between items-start gap-4 mb-6">
                <p className="text-lg md:text-xl font-semibold">
                  {currentQuestionIndex + 1}. {currentQuestion.question}
                </p>
                <button
                  type="button"
                  onClick={() => speakText(currentQuestion.question)}
                  className="shrink-0 px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm"
                  title="Ler pergunta em voz alta"
                >
                  🔊 Ouvir
                </button>
              </div>

              <div className="space-y-3">
                {currentQuestion.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={answered}
                    onClick={() => handleAnswer(idx)}
                    className={`w-full text-left p-4 rounded-xl border transition font-medium ${
                      answered
                        ? idx === currentQuestion.correct
                          ? 'bg-emerald-600/30 border-emerald-500 text-emerald-200'
                          : 'bg-gray-900/50 border-gray-700 text-gray-400'
                        : 'bg-gray-900/70 border-gray-700 hover:border-purple-500 hover:bg-gray-700'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              {feedbackMsg && (
                <div
                  className={`mt-5 p-4 rounded-xl font-semibold ${
                    feedbackMsg.type === 'correct'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  }`}
                >
                  {feedbackMsg.text}
                </div>
              )}
            </div>
          ) : (
            <p className="text-gray-300">Nenhuma pergunta encontrada para este tema.</p>
          )}
        </section>
      )}

      {/* TELA FINAL */}
      {screen === 'end' && (
        <section className="bg-gray-800 p-8 rounded-2xl shadow-xl border border-gray-700 text-center">
          <h2 className="text-3xl font-bold mb-3">🎉 Fim de Jogo!</h2>
          <p className="text-xl text-purple-300 font-semibold mb-6">
            Sua pontuação final foi: <span className="text-white">{score} pontos</span>
          </p>
          <div className="flex justify-center gap-4">
            <button
              type="button"
              onClick={startGame}
              className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 rounded-xl font-semibold transition"
            >
              🔄 Jogar Novamente
            </button>
            <button
              type="button"
              onClick={() => setScreen('config')}
              className="px-6 py-2.5 bg-gray-700 hover:bg-gray-600 rounded-xl font-semibold transition"
            >
              ⚙️ Configurar Outro Jogo
            </button>
          </div>
        </section>
      )}

      {/* MODAL MODO PROFESSOR */}
      {teacherModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 border border-gray-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">👩‍🏫 Modo Professor</h3>
              <button
                type="button"
                onClick={() => setTeacherModalOpen(false)}
                className="text-gray-400 hover:text-white text-2xl leading-none"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveCustomQuestion} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-300 mb-1">
                  Selecionar Tema Existente
                </label>
                <select
                  value={selectedThemeForQ}
                  onChange={(e) => setSelectedThemeForQ(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-white"
                >
                  {Object.entries(gameData.themeTitles).map(([key, title]) => (
                    <option key={key} value={key}>
                      {title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-1">
                  Ou criar Novo Tema (opcional)
                </label>
                <input
                  type="text"
                  value={newThemeName}
                  onChange={(e) => setNewThemeName(e.target.value)}
                  placeholder="Ex: Robótica Educacional"
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-1">Pergunta *</label>
                <input
                  type="text"
                  required
                  value={newQuestionText}
                  onChange={(e) => setNewQuestionText(e.target.value)}
                  placeholder="Digite o enunciado da pergunta"
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-2">
                <input
                  type="text"
                  required
                  value={opt1}
                  onChange={(e) => setOpt1(e.target.value)}
                  placeholder="Opção 1"
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-white"
                />
                <input
                  type="text"
                  required
                  value={opt2}
                  onChange={(e) => setOpt2(e.target.value)}
                  placeholder="Opção 2"
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-white"
                />
                <input
                  type="text"
                  required
                  value={opt3}
                  onChange={(e) => setOpt3(e.target.value)}
                  placeholder="Opção 3"
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-1">Resposta Correta</label>
                <select
                  value={correctOpt}
                  onChange={(e) => setCorrectOpt(Number(e.target.value))}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-white"
                >
                  <option value={0}>Opção 1</option>
                  <option value={1}>Opção 2</option>
                  <option value={2}>Opção 3</option>
                </select>
              </div>

              {teacherStatus && (
                <p className="text-emerald-400 text-sm font-medium">{teacherStatus}</p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setTeacherModalOpen(false)}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm"
                >
                  Fechar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg text-sm font-semibold"
                >
                  💾 Salvar Pergunta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* MODAL ENTRAR COM CÓDIGO (ALUNO) */}
      {studentModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 border border-gray-700 rounded-2xl max-w-sm w-full p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">🎓 Entrar na Atividade</h3>
              <button
                type="button"
                onClick={() => setStudentModalOpen(false)}
                className="text-gray-400 hover:text-white text-2xl leading-none"
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleJoinByCode} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-300 mb-1">
                  Digite o código da atividade (6 caracteres)
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={shortCodeInput}
                  onChange={(e) => setShortCodeInput(e.target.value.toUpperCase())}
                  placeholder="Ex: A7K9P2"
                  className="w-full bg-gray-900 border border-gray-600 rounded-xl px-4 py-2.5 text-center font-mono text-xl tracking-widest text-white uppercase"
                />
              </div>
              {codeError && <p className="text-rose-400 text-sm">{codeError}</p>}
              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold transition"
              >
                Entrar
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

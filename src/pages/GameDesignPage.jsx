import React from 'react';
import { Link } from 'react-router-dom';

const PILLARS = [
  {
    path: '/tema',
    icon: '🎨',
    title: '1. Tema (Engajamento)',
    color: 'border-blue-500/40 hover:border-blue-400',
    titleColor: 'text-blue-400',
    summary: 'Conecta o conteúdo didático à narrativa e ao universo do estudante.',
  },
  {
    path: '/mecanicas',
    icon: '⚙️',
    title: '2. Mecânicas (Interação)',
    color: 'border-emerald-500/40 hover:border-emerald-400',
    titleColor: 'text-emerald-400',
    summary: 'Define como o jogador interage, responde e toma decisões no jogo.',
  },
  {
    path: '/regras',
    icon: '🏆',
    title: '3. Regras (Desafio)',
    color: 'border-rose-500/40 hover:border-rose-400',
    titleColor: 'text-rose-400',
    summary: 'Estrutura limites, pontuação, tempo e critérios claros de desafio.',
  },
  {
    path: '/feedback',
    icon: '💬',
    title: '4. Feedback (Comunicação)',
    color: 'border-amber-500/40 hover:border-amber-400',
    titleColor: 'text-amber-400',
    summary: 'Comunica acertos, erros, progresso e o que o aluno precisa revisar.',
  },
];

export default function GameDesignPage() {
  return (
    <main className="flex-grow container mx-auto px-4 py-8 max-w-4xl">
      <div className="bg-gray-800 p-8 rounded-2xl shadow-xl border border-gray-700">
        <div className="text-center mb-8">
          <span className="inline-block px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold uppercase tracking-wider mb-3">
            Fundamentos de Gamificação
          </span>
          <h1 className="text-3xl font-bold mb-3">🎯 Os 4 Pilares do Game Design</h1>
          <p className="text-gray-300 max-w-2xl mx-auto">
            Para aplicar gamificação na educação de forma eficaz, todo mini-jogo didático se apoia em quatro pilares fundamentais que equilibram diversão e aprendizagem.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
          {PILLARS.map((p) => (
            <Link
              key={p.path}
              to={p.path}
              className={`bg-gray-900/60 p-6 rounded-xl border transition-all duration-200 hover:bg-gray-900 ${p.color}`}
            >
              <div className="text-3xl mb-2">{p.icon}</div>
              <h2 className={`text-lg font-bold mb-2 ${p.titleColor}`}>{p.title}</h2>
              <p className="text-sm text-gray-300">{p.summary}</p>
            </Link>
          ))}
        </div>

        <div className="text-center">
          <Link
            to="/"
            className="inline-block px-6 py-2.5 bg-purple-600 hover:bg-purple-500 rounded-xl font-semibold transition"
          >
            ← Voltar para o Criador de Jogos
          </Link>
        </div>
      </div>
    </main>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';

const PILLAR_INFO = {
  tema: {
    icon: '🎨',
    title: 'Tema (Engajamento)',
    description:
      'O tema conecta o conteúdo didático à narrativa e ao universo do estudante, despertando curiosidade e motivação intrínseca.',
    examples: [
      'Aventura Histórica ou Exploração Científica',
      'Desafios de Matemática Aplicada ao Cotidiano',
      'Missões de Sustentabilidade e Meio Ambiente',
    ],
  },
  mecanicas: {
    icon: '⚙️',
    title: 'Mecânicas (Interação)',
    description:
      'As mecânicas definem como o jogador interage com o jogo: responder quizzes, combinar pares, resolver quebra-cabeças ou tomar decisões.',
    examples: [
      'Quiz de Múltipla Escolha com feedback imediato',
      'Associação de conceitos e definições',
      'Desafios progressivos por fases',
    ],
  },
  regras: {
    icon: '🏆',
    title: 'Regras (Desafio)',
    description:
      'As regras estruturam o desafio, estabelecem limites claros (tempo, pontuação, tentativas) e garantem o equilíbrio entre facilidade e dificuldade.',
    examples: [
      'Pontuação por acertos consecutivos',
      'Cronômetro para estimular agilidade',
      'Critérios claros de vitória e revisão',
    ],
  },
  feedback: {
    icon: '💬',
    title: 'Feedback (Comunicação)',
    description:
      'O feedback informa ao aluno seu progresso, orienta o que precisa ser revisado e reforça o aprendizado de forma construtiva.',
    examples: [
      'Alertas visuais e sonoros (Web Audio API)',
      'Indicação de temas para revisão',
      'Retorno pedagógico do professor',
    ],
  },
};

export default function PillarPage({ pillar }) {
  const info = PILLAR_INFO[pillar] || PILLAR_INFO.tema;

  return (
    <main className="flex-grow container mx-auto px-4 py-8 max-w-3xl">
      <div className="bg-gray-800 p-8 rounded-2xl shadow-xl border border-gray-700">
        <div className="text-4xl mb-3">{info.icon}</div>
        <h1 className="text-3xl font-bold mb-4">{info.title}</h1>
        <p className="text-gray-300 text-lg mb-6 leading-relaxed">{info.description}</p>

        <h2 className="text-xl font-semibold text-purple-300 mb-3">Exemplos Práticos</h2>
        <ul className="list-disc list-inside space-y-2 text-gray-300 mb-8">
          {info.examples.map((ex, i) => (
            <li key={i}>{ex}</li>
          ))}
        </ul>

        <Link
          to="/game-design"
          className="inline-block px-6 py-2.5 bg-purple-600 hover:bg-purple-500 rounded-xl font-semibold transition"
        >
          ← Voltar para Pilares do Game Design
        </Link>
      </div>
    </main>
  );
}

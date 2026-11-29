import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import TurmasManager from '../components/TurmasManager.jsx';
import BancoPerguntasManager from '../components/BancoPerguntasManager.jsx';
import MetricasProfessor from '../components/MetricasProfessor.jsx';

export default function ProfessorPage() {
  const { user, loading, isConfigured, loginWithGoogle, logout } = useAuth();
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('turmas');

  async function handleLogin() {
    setError('');
    try {
      await loginWithGoogle();
    } catch (err) {
      setError('Não foi possível fazer login com o Google. Verifique as configurações do Firebase.');
      console.error(err);
    }
  }

  if (loading) {
    return (
      <main className="flex-grow container mx-auto px-4 py-12 max-w-2xl text-center">
        <p className="text-gray-300">Carregando...</p>
      </main>
    );
  }

  return (
    <main className="flex-grow container mx-auto px-4 py-8 max-w-4xl">
      <div className="bg-gray-800 p-8 rounded-2xl shadow-xl border border-gray-700">
        {!isConfigured && (
          <div className="mb-6 p-4 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-sm">
            <strong>Configuração pendente:</strong> Copie o arquivo <code>.env.local.example</code> para{' '}
            <code>.env.local</code> e preencha com as chaves do seu projeto Firebase para ativar o Login com Google.
          </div>
        )}

        {!user ? (
          <div className="text-center py-6">
            <h1 className="text-3xl font-bold mb-3">👩‍🏫 Área do Professor</h1>
            <p className="text-gray-300 mb-6 max-w-xl mx-auto">
              Entre com sua conta Google para gerenciar disciplinas, turmas, listas de alunos, banco de perguntas e acompanhar as métricas de desempenho.
            </p>

            {error && (
              <p className="text-rose-400 text-sm mb-4">{error}</p>
            )}

            <button
              type="button"
              onClick={handleLogin}
              disabled={!isConfigured}
              className={`inline-flex items-center gap-3 px-6 py-3 rounded-xl font-semibold shadow-lg transition ${
                isConfigured
                  ? 'bg-white text-gray-900 hover:bg-gray-100 cursor-pointer'
                  : 'bg-gray-700 text-gray-400 cursor-not-allowed'
              }`}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              Entrar com Google
            </button>
          </div>
        ) : (
          <div>
            <div className="flex flex-wrap justify-between items-center gap-4 pb-6 mb-6 border-b border-gray-700">
              <div className="flex items-center gap-4">
                {user.photoURL && (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Professor'}
                    className="w-12 h-12 rounded-full border-2 border-purple-500"
                  />
                )}
                <div>
                  <h1 className="text-2xl font-bold">{user.displayName || 'Professor(a)'}</h1>
                  <p className="text-sm text-gray-400">{user.email}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={logout}
                className="px-4 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-sm font-medium transition"
              >
                Sair
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
              <button
                type="button"
                onClick={() => setActiveTab('turmas')}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                  activeTab === 'turmas'
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-900/60 text-gray-300 hover:bg-gray-700'
                }`}
              >
                📚 Turmas & Alunos
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('perguntas')}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                  activeTab === 'perguntas'
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-900/60 text-gray-300 hover:bg-gray-700'
                }`}
              >
                ❓ Perguntas & Atividades
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('metricas')}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                  activeTab === 'metricas'
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-900/60 text-gray-300 hover:bg-gray-700'
                }`}
              >
                📊 Métricas & Notas
              </button>
            </div>

            {activeTab === 'turmas' && <TurmasManager teacherId={user.uid} />}
            {activeTab === 'perguntas' && <BancoPerguntasManager teacherId={user.uid} />}
            {activeTab === 'metricas' && <MetricasProfessor teacherId={user.uid} />}

            <div className="mt-8">
              <Link
                to="/"
                className="inline-block px-5 py-2 bg-purple-600 hover:bg-purple-500 rounded-xl text-sm font-semibold transition"
              >
                ← Voltar para o Criador de Jogos
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

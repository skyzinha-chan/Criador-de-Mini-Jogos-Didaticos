import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import HomePage from './pages/HomePage.jsx';
import GameDesignPage from './pages/GameDesignPage.jsx';
import PillarPage from './pages/PillarPage.jsx';
import AutoresPage from './pages/AutoresPage.jsx';
import ProfessorPage from './pages/ProfessorPage.jsx';
import AtividadeAlunoPage from './pages/AtividadeAlunoPage.jsx';

export default function App() {
  return (
    <AuthProvider>
      <div className="flex flex-col min-h-screen bg-gray-900 text-white">
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/game-design" element={<GameDesignPage />} />
          <Route path="/tema" element={<PillarPage pillar="tema" />} />
          <Route path="/mecanicas" element={<PillarPage pillar="mecanicas" />} />
          <Route path="/regras" element={<PillarPage pillar="regras" />} />
          <Route path="/feedback" element={<PillarPage pillar="feedback" />} />
          <Route path="/autores" element={<AutoresPage />} />
          <Route path="/professor" element={<ProfessorPage />} />
          <Route path="/atividade/:id" element={<AtividadeAlunoPage />} />
        </Routes>
        <Footer />
      </div>
    </AuthProvider>
  );
}

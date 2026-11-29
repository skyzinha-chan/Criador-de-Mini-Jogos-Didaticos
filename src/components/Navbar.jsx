import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="bg-gray-800 shadow-lg sticky top-0 z-40">
        <nav
          className="container mx-auto px-6 py-3 flex justify-between items-center"
          aria-label="Navegação principal"
        >
          <Link to="/" className="text-xl font-bold text-white">
            🎮 Criador de Jogos
          </Link>
          <div>
            <button
              type="button"
              id="menu-btn"
              onClick={() => setMenuOpen(true)}
              className="text-white focus:outline-none"
              aria-label="Abrir menu de navegação"
              aria-expanded={menuOpen}
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16m-7 6h7"
                />
              </svg>
            </button>
          </div>
        </nav>
      </header>

      <aside
        id="side-menu"
        className={`fixed top-0 right-0 h-full w-64 bg-gray-800 shadow-2xl transform transition-transform duration-300 ease-in-out z-50 ${
          menuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-label="Menu de navegação lateral"
      >
        <div className="p-5 flex justify-between items-center border-b border-gray-700">
          <h2 className="text-lg font-bold text-white">Navegação</h2>
          <button
            type="button"
            id="close-menu-btn"
            onClick={() => setMenuOpen(false)}
            className="text-gray-400 hover:text-white text-2xl leading-none"
            aria-label="Fechar menu"
          >
            &times;
          </button>
        </div>
        <ul className="p-5 space-y-4">
          <li>
            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="block text-gray-300 hover:text-white hover:bg-gray-700 p-2 rounded-md"
            >
              🏠 Início (Criador)
            </Link>
          </li>
          <li>
            <Link
              to="/game-design"
              onClick={() => setMenuOpen(false)}
              className="block text-gray-300 hover:text-white hover:bg-gray-700 p-2 rounded-md"
            >
              🎯 Pilares do Game Design
            </Link>
          </li>
          <li>
            <Link
              to="/autores"
              onClick={() => setMenuOpen(false)}
              className="block text-gray-300 hover:text-white hover:bg-gray-700 p-2 rounded-md"
            >
              🧑‍💻 Autores
            </Link>
          </li>
          <li>
            <Link
              to="/professor"
              onClick={() => setMenuOpen(false)}
              className="block text-purple-300 font-semibold hover:text-white hover:bg-gray-700 p-2 rounded-md"
            >
              👩‍🏫 Área do Professor
            </Link>
          </li>
        </ul>
      </aside>
    </>
  );
}

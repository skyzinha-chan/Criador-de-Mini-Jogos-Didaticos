import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-gray-800 border-t border-gray-700 py-4 text-center text-sm text-gray-400 px-4">
      <p>
        Desenvolvido por{' '}
        <Link to="/autores" className="text-purple-300 hover:text-purple-200 font-medium underline">
          Talita Mendonça Marques &amp; Leonardo Vinicius da Costa Gomes
        </Link>{' '}
        • IFMS Câmpus Jardim
      </p>
    </footer>
  );
}

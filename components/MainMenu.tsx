import React from 'react';
import { Screen } from '../types';

interface MainMenuProps {
  onNavigate: (screen: Screen) => void;
}

const GameButton: React.FC<{ onClick: () => void; children: React.ReactNode }> = ({ onClick, children }) => (
  <button
    onClick={onClick}
    className="w-full bg-gray-800 hover:bg-red-700 text-white font-bold py-4 px-4 border-b-4 border-red-900 hover:border-red-700 rounded transition-all duration-200 ease-in-out transform hover:scale-105 text-shadow"
  >
    {children}
  </button>
);

const MainMenu: React.FC<MainMenuProps> = ({ onNavigate }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full p-4" style={{ backgroundColor: '#111', backgroundImage: 'radial-gradient(circle at center, rgba(120, 29, 29, 0.2), transparent 60%)' }}>
      <h1 className="text-4xl font-bold mb-12 text-red-600 text-shadow">DEVIL'S SURVIVAL</h1>
      <div className="w-full max-w-xs space-y-6">
        <GameButton onClick={() => onNavigate(Screen.Game)}>PLAY</GameButton>
        <GameButton onClick={() => onNavigate(Screen.Shop)}>SHOP</GameButton>
        <GameButton onClick={() => onNavigate(Screen.Devils)}>MY DEVILS</GameButton>
      </div>
    </div>
  );
};

export default MainMenu;
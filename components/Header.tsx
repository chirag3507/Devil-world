import React from 'react';
import { PlayerStats, Screen } from '../types';
import { PointIcon, DiamondIcon } from '../constants';

interface HeaderProps {
  stats: PlayerStats;
  onNavigate: (screen: Screen) => void;
}

const Header: React.FC<HeaderProps> = ({ stats, onNavigate }) => {
  return (
    <header className="bg-gray-800 border-b-4 border-gray-700 p-2 mb-4 flex justify-between items-center text-sm">
      <div className="flex space-x-4">
        <div className="flex items-center space-x-1 bg-black/50 px-2 py-1 border border-yellow-500">
          <PointIcon />
          <span className="font-bold text-yellow-400">{stats.points}</span>
        </div>
        <div className="flex items-center space-x-1 bg-black/50 px-2 py-1 border border-blue-500">
          <DiamondIcon />
          <span className="font-bold text-blue-400">{stats.diamonds}</span>
        </div>
      </div>
      <button
        onClick={() => onNavigate(Screen.MainMenu)}
        className="bg-red-700 hover:bg-red-600 text-white px-3 py-1 border-2 border-red-900 active:bg-red-800 text-xs"
      >
        MENU
      </button>
    </header>
  );
};

export default Header;

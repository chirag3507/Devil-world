import React from 'react';
import { Weapon, Devil } from './types';

// Icons - Replaced with SVG for a pixel-art style
export const PointIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" className="inline-block pixelated">
    <path fill="#FFD700" d="M6,2 h4 v1 h1 v1 h1 v1 h1 v4 h-1 v1 h-1 v1 h-1 v1 h-4 v-1 h-1 v-1 h-1 v-1 h-1 v-4 h1 v-1 h1 v-1 h1z"/>
    <path fill="#FFB800" d="M6,3 h4 v1 h1 v1 h-1 v1 h1 v2 h-1 v1 h1 v1 h-1 v-1 h-1 v1 h-4 v-1 h-1 v-1 h-1 v-1 h1 v-1 h-1 v-2 h1 v-1 h1z"/>
    <path fill="#000000" d="M8,5 h1 v1 h-1z M7,8 h3 v1 h-3z"/>
  </svg>
);

export const DiamondIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" className="inline-block pixelated">
    <path fill="#00BFFF" d="M8,2 l-4,4 h8z M4,6 l4,8 l4,-8z"/>
    <path fill="#ADD8E6" d="M8,2 l-3,3 h6z M5,6 l3,6 l3,-6z"/>
    <path fill="#FFFFFF" d="M8,3 l-1,1 h2z"/>
  </svg>
);

export const PlayerIcon = () => (
    <div className="w-8 h-8 pixelated">
        <svg viewBox="0 0 16 16" className="w-full h-full">
            <path fill="#f2d2b6" d="M6,4 h4 v1 h1 v3 h-1 v1 h-1 v1 h-2 v-1 h-1 v-1 h-1 v-3 h1z"/>
            <path fill="#5e361f" d="M6,3 h4 v1 h-4z"/>
            <path fill="#4CAF50" d="M5,8 h6 v3 h-1 v1 h-4 v-1 h-1z"/>
            <path fill="#000000" d="M7,5 h1 v1 h-1z M9,5 h1 v1 h-1z"/>
        </svg>
    </div>
);

export const EnemyDevilIcon = () => (
  <div className="w-8 h-8 pixelated">
    <svg viewBox="0 0 16 16" className="w-full h-full">
      <path fill="#D32F2F" d="M4,4 h8 v8 h-8z"/>
      <path fill="#FBC02D" d="M4,3 h1 v1 h-1z M11,3 h1 v1 h-1z"/>
      <path fill="#FFFF00" d="M6,6 h2 v1 h-2z M9,6 h2 v1 h-2z"/>
      <path fill="#000000" d="M6,9 h5 v1 h-5z"/>
    </svg>
  </div>
);

export const CarIcon = () => (
    <div className="pixelated flex flex-col border-2 border-black w-12">
        <div className="h-3 bg-gray-500"></div>
        <div className="h-5 bg-gray-600 flex justify-around items-center">
            <div className="w-3 h-2 bg-black"></div>
            <div className="w-3 h-2 bg-black"></div>
        </div>
    </div>
);

export const ExitIcon = () => <div className="w-10 h-10 bg-yellow-500 border-2 border-black pixelated flex items-center justify-center text-black font-bold text-xs">EXIT</div>;

export const Building = ({ w, h }: { w: string; h: string }) => (
    <div className={`bg-gray-800 border-2 border-gray-900 ${w} ${h} flex flex-wrap items-start justify-start p-1 gap-1 pixelated`}>
        <div className="w-3 h-3 bg-yellow-900/50"></div>
        <div className="w-3 h-3 bg-yellow-900/50"></div>
        <div className="w-3 h-3 bg-yellow-900/50"></div>
        <div className="w-3 h-3 bg-yellow-900/50"></div>
    </div>
);

export const SummonedDevilIcon = () => (
    <div className="w-8 h-8 pixelated animate-spin [animation-duration:2s]">
        <svg viewBox="0 0 16 16" className="w-full h-full">
            <path fill="#9C27B0" d="M8,0 A8 8 0 0 1 8,16 A8 8 0 0 1 8,0 M8,2 A6 6 0 0 0 8,14 A6 6 0 0 0 8,2"/>
            <path fill="#BA68C8" d="M8,4 A4 4 0 0 1 8,12 A4 4 0 0 1 8,4"/>
            <path fill="#E1BEE7" d="M8,6 A2 2 0 0 1 8,10 A2 2 0 0 1 8,6"/>
        </svg>
    </div>
);


// Game Data
export const AVAILABLE_WEAPONS: Weapon[] = [
  { id: 1, name: '9mm Pistol', damage: 15, cost: 100, range: 30, description: 'Standard issue sidearm. Reliable.', icon: <span className="text-2xl">🔫</span> },
  { id: 2, name: 'Combat Shotgun', damage: 60, cost: 500, range: 15, description: 'Close-quarters devastation.', icon: <span className="text-2xl">💥</span> },
  { id: 3, name: 'Assault Rifle', damage: 30, cost: 1200, range: 45, description: 'High fire-rate, versatile.', icon: <span className="text-2xl">🔥</span> },
  { id: 4, name: 'Railgun', damage: 250, cost: 5000, range: 60, description: 'Pierces through multiple foes.', icon: <span className="text-2xl">⚡️</span> },
];

export const AVAILABLE_DEVILS: Devil[] = [
  { id: 1, name: 'Imp', power: 100, cost: 5, description: 'A small but vicious ally.', icon: <span className="text-2xl">😈</span> },
  { id: 2, name: 'Hellhound', power: 300, cost: 20, description: 'Fast and ferocious beast.', icon: <span className="text-2xl">👹</span> },
  { id: 3, name: 'Archdemon', power: 1000, cost: 50, description: 'A true lord of the underworld.', icon: <span className="text-2xl">💀</span> },
];

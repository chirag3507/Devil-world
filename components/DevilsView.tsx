import React from 'react';
import { PlayerInventory, Devil } from '../types';

interface DevilsViewProps {
  inventory: PlayerInventory;
}

const DevilCard: React.FC<{ devil: Devil }> = ({ devil }) => (
  <div className="bg-gray-800/50 p-4 border-2 border-purple-800 flex items-center space-x-4 transition-all duration-200 hover:border-purple-500 hover:scale-[1.02]">
    <div className="text-4xl">{devil.icon}</div>
    <div className="flex-grow">
      <h3 className="font-bold text-purple-400 text-shadow-sm">{devil.name}</h3>
      <p className="text-xs text-gray-400">{devil.description}</p>
      <p className="text-xs mt-2 text-green-400">Summon to become hidden for 1 minute.</p>
    </div>
    <div className="text-right">
      <span className="font-bold text-xl text-purple-300">PWR {devil.power}</span>
    </div>
  </div>
);

const DevilsView: React.FC<DevilsViewProps> = ({ inventory }) => {
  return (
    <div className="p-2 h-full">
      <h2 className="text-2xl text-center mb-6 text-purple-500 text-shadow">YOUR DEVILS</h2>
      {inventory.devils.length === 0 ? (
        <p className="text-center text-gray-500 mt-10">You don't own any devils. Visit the shop to purchase them with diamonds.</p>
      ) : (
        <div className="space-y-4">
          {inventory.devils.map(devil => (
            <DevilCard key={devil.id} devil={devil} />
          ))}
        </div>
      )}
    </div>
  );
};

export default DevilsView;
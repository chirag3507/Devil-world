import React, { useState } from 'react';
import { PlayerStats, PlayerInventory, Weapon, Devil } from '../types';
import { PointIcon, DiamondIcon } from '../constants';

interface ShopViewProps {
  playerStats: PlayerStats;
  inventory: PlayerInventory;
  availableWeapons: Weapon[];
  availableDevils: Devil[];
  onPurchaseWeapon: (weapon: Weapon) => void;
  onPurchaseDevil: (devil: Devil) => void;
}

type ShopTab = 'weapons' | 'devils';

const ShopItemCard: React.FC<{
  name: string;
  description: string;
  cost: number;
  icon: JSX.Element;
  isOwned: boolean;
  canAfford: boolean;
  currencyIcon: JSX.Element;
  onPurchase: () => void;
}> = ({ name, description, cost, icon, isOwned, canAfford, currencyIcon, onPurchase }) => (
  <div className="bg-gray-800/50 p-3 border-2 border-gray-700 flex items-center space-x-4 transition-all duration-200 hover:border-red-600 hover:scale-[1.02]">
    <div className="text-4xl">{icon}</div>
    <div className="flex-grow">
      <h3 className="font-bold text-red-500 text-shadow-sm">{name}</h3>
      <p className="text-xs text-gray-400">{description}</p>
    </div>
    <div className="text-right">
      <div className="flex items-center justify-end space-x-1 font-bold text-lg mb-2">
        <span>{cost}</span>
        {currencyIcon}
      </div>
      <button
        onClick={onPurchase}
        disabled={isOwned || !canAfford}
        className={`px-3 py-1 text-xs font-bold border-2 ${
          isOwned 
            ? 'bg-green-800 border-green-600 text-white cursor-not-allowed' 
            : canAfford 
            ? 'bg-red-700 border-red-500 hover:bg-red-600' 
            : 'bg-gray-600 border-gray-500 text-gray-400 cursor-not-allowed'
        }`}
      >
        {isOwned ? 'OWNED' : 'BUY'}
      </button>
    </div>
  </div>
);

const ShopView: React.FC<ShopViewProps> = ({ playerStats, inventory, availableWeapons, availableDevils, onPurchaseWeapon, onPurchaseDevil }) => {
  const [activeTab, setActiveTab] = useState<ShopTab>('weapons');

  return (
    <div className="p-2 h-full">
      <div className="flex border-b-2 border-gray-700 mb-4">
        <button
          onClick={() => setActiveTab('weapons')}
          className={`flex-1 py-2 text-center font-bold ${activeTab === 'weapons' ? 'bg-red-800 text-white' : 'bg-gray-800 text-gray-400'}`}
        >
          WEAPONS
        </button>
        <button
          onClick={() => setActiveTab('devils')}
          className={`flex-1 py-2 text-center font-bold ${activeTab === 'devils' ? 'bg-red-800 text-white' : 'bg-gray-800 text-gray-400'}`}
        >
          DEVILS
        </button>
      </div>
      
      <div className="space-y-3 overflow-y-auto" style={{maxHeight: 'calc(100% - 50px)'}}>
        {activeTab === 'weapons' && availableWeapons.map(weapon => (
          <ShopItemCard
            key={weapon.id}
            name={weapon.name}
            description={weapon.description}
            cost={weapon.cost}
            icon={weapon.icon}
            isOwned={!!inventory.weapons.find(w => w.id === weapon.id)}
            canAfford={playerStats.points >= weapon.cost}
            currencyIcon={<PointIcon />}
            onPurchase={() => onPurchaseWeapon(weapon)}
          />
        ))}
        {activeTab === 'devils' && availableDevils.map(devil => (
          <ShopItemCard
            key={devil.id}
            name={devil.name}
            description={devil.description}
            cost={devil.cost}
            icon={devil.icon}
            isOwned={!!inventory.devils.find(d => d.id === devil.id)}
            canAfford={playerStats.diamonds >= devil.cost}
            currencyIcon={<DiamondIcon />}
            onPurchase={() => onPurchaseDevil(devil)}
          />
        ))}
      </div>
    </div>
  );
};

export default ShopView;
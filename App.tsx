import React, { useState, useCallback } from 'react';
import { Screen, PlayerStats, PlayerInventory, Weapon, Devil } from './types';
import MainMenu from './components/MainMenu';
import GameView from './components/GameView';
import ShopView from './components/ShopView';
import DevilsView from './components/DevilsView';
import Header from './components/Header';
import { AVAILABLE_WEAPONS, AVAILABLE_DEVILS } from './constants';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>(Screen.MainMenu);
  const [playerStats, setPlayerStats] = useState<PlayerStats>({ points: 200, diamonds: 5, health: 100, maxHealth: 100 });
  const [inventory, setInventory] = useState<PlayerInventory>({ weapons: [AVAILABLE_WEAPONS[0]], devils: [] });
  const [equippedWeapon, setEquippedWeapon] = useState<Weapon | null>(AVAILABLE_WEAPONS[0]);

  const navigate = (screen: Screen) => {
    if (screen === Screen.Game) {
      setPlayerStats(prev => ({ ...prev, health: prev.maxHealth }));
    }
    setCurrentScreen(screen);
  };

  const purchaseWeapon = useCallback((weapon: Weapon) => {
    if (playerStats.points >= weapon.cost && !inventory.weapons.find(w => w.id === weapon.id)) {
      setPlayerStats(prev => ({ ...prev, points: prev.points - weapon.cost }));
      setInventory(prev => ({ ...prev, weapons: [...prev.weapons, weapon] }));
      setEquippedWeapon(weapon);
      alert(`Purchased ${weapon.name}!`);
    } else {
      alert('Cannot purchase weapon.');
    }
  }, [playerStats.points, inventory.weapons]);
  
  const addWeaponToInventory = useCallback((weapon: Weapon) => {
    if (!inventory.weapons.find(w => w.id === weapon.id)) {
      setInventory(prev => ({ ...prev, weapons: [...prev.weapons, weapon] }));
      setEquippedWeapon(weapon);
    }
  }, [inventory.weapons]);

  const purchaseDevil = useCallback((devil: Devil) => {
    if (playerStats.diamonds >= devil.cost && !inventory.devils.find(d => d.id === devil.id)) {
      setPlayerStats(prev => ({ ...prev, diamonds: prev.diamonds - devil.cost }));
      setInventory(prev => ({ ...prev, devils: [...prev.devils, devil] }));
      alert(`Purchased ${devil.name}!`);
    } else {
      alert('Cannot purchase devil.');
    }
  }, [playerStats.diamonds, inventory.devils]);

  const renderScreen = () => {
    switch (currentScreen) {
      case Screen.Game:
        return <GameView 
                  playerStats={playerStats}
                  setPlayerStats={setPlayerStats} 
                  inventory={inventory}
                  onWeaponPickup={addWeaponToInventory}
                  onNavigate={navigate}
                  equippedWeapon={equippedWeapon}
                  setEquippedWeapon={setEquippedWeapon}
               />;
      case Screen.Shop:
        return <ShopView 
                  playerStats={playerStats} 
                  inventory={inventory} 
                  availableWeapons={AVAILABLE_WEAPONS} 
                  availableDevils={AVAILABLE_DEVILS}
                  onPurchaseWeapon={purchaseWeapon}
                  onPurchaseDevil={purchaseDevil}
                />;
      case Screen.Devils:
        return <DevilsView inventory={inventory} />;
      case Screen.MainMenu:
      default:
        return <MainMenu onNavigate={navigate} />;
    }
  };

  return (
    <div className="w-full max-w-md mx-auto h-screen bg-gray-900 text-gray-100 flex flex-col p-2 border-4 border-gray-700 shadow-2xl shadow-red-900/50">
      {currentScreen !== Screen.MainMenu && <Header stats={playerStats} onNavigate={navigate} />}
      <main className="flex-grow overflow-y-auto">
        {renderScreen()}
      </main>
    </div>
  );
};

export default App;

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { PlayerStats, PlayerInventory, Enemy, Devil, DroppedItem, Weapon, Screen, AttackEffect, SummonedDevilInstance } from '../types';
import { PlayerIcon, EnemyDevilIcon, CarIcon, ExitIcon, Building, SummonedDevilIcon, PointIcon, AVAILABLE_WEAPONS, DiamondIcon } from '../constants';

interface GameViewProps {
  playerStats: PlayerStats;
  setPlayerStats: React.Dispatch<React.SetStateAction<PlayerStats>>;
  inventory: PlayerInventory;
  onWeaponPickup: (weapon: Weapon) => void;
  onNavigate: (screen: Screen) => void;
  equippedWeapon: Weapon | null;
  setEquippedWeapon: (weapon: Weapon | null) => void;
}

const buildings = [
  { x: 20, y: 20, w: 20, h: 15 },
  { x: 40, y: 50, w: 25, h: 20 },
  { x: 10, y: 75, w: 22, h: 12 },
  { x: 80, y: 45, w: 10, h: 25 },
];

const ENEMY_SIZE = { w: 6, h: 6 };
const PLAYER_SIZE = { w: 6, h: 6 };
const ITEM_SIZE = { w: 4, h: 4 };
const DEVIL_SIZE = { w: 6, h: 6 };

const ENEMY_BASE_HEALTH = 50;
const ENEMY_CONTACT_DAMAGE = 10;

interface Notification {
  id: number;
  message: string;
}

interface DamageIndicator {
  id: number;
  value: number;
  position: { x: number; y: number };
}

const isColliding = (
  rect1: { x: number; y: number; w: number; h: number },
  rect2: { x: number; y: number; w: number; h: number }
) => {
  return (
    rect1.x < rect2.x + rect2.w &&
    rect1.x + rect1.w > rect2.x &&
    rect1.y < rect2.y + rect2.h &&
    rect1.h + rect1.y > rect2.y
  );
};

const GameOverScreen = ({ score, onRestart }: { score: PlayerStats; onRestart: () => void }) => (
    <div className="absolute inset-0 bg-black/80 flex flex-col justify-center items-center z-50 text-center p-4">
      <h2 className="text-5xl text-red-600 font-bold mb-4 text-shadow">GAME OVER</h2>
      <div className="flex items-center space-x-4 text-xl mb-8">
        <div className="flex items-center space-x-1">
            <PointIcon />
            <span className="text-yellow-400">{score.points}</span>
        </div>
        <div className="flex items-center space-x-1">
            <DiamondIcon />
            <span className="text-blue-400">{score.diamonds}</span>
        </div>
      </div>
      <button
        onClick={onRestart}
        className="w-full max-w-xs bg-gray-800 hover:bg-red-700 text-white font-bold py-4 px-4 border-b-4 border-red-900 hover:border-red-700 rounded transition-all duration-200 ease-in-out transform hover:scale-105 text-shadow"
      >
        RETURN TO MENU
      </button>
    </div>
);

const HUD: React.FC<{ stats: PlayerStats; wave: number; enemiesLeft: number }> = ({ stats, wave, enemiesLeft }) => {
  const healthPercentage = (stats.health / stats.maxHealth) * 100;
  return (
    <div className="absolute top-2 left-2 right-2 text-white p-2 flex justify-between items-center bg-black/40 rounded-md text-xs z-30 border border-gray-700">
      <div className="flex items-center">
        <span className="font-bold text-red-500 mr-2">HP</span>
        <div className="w-24 h-3 bg-gray-800 border border-gray-600 rounded-full overflow-hidden">
          <div className="bg-red-600 h-full transition-all duration-300" style={{ width: `${healthPercentage}%` }}></div>
        </div>
        <span className="ml-2 font-mono">{stats.health}/{stats.maxHealth}</span>
      </div>
      <div className="flex items-center font-bold">
        <span>WAVE: {wave}</span>
        <span className="mx-2">|</span>
        <span>ENEMIES: {enemiesLeft}</span>
      </div>
    </div>
  );
};

const WAVE_COLORS = [
    'rgba(55,65,81,0.5)',   // Default Gray
    'rgba(100,40,40,0.5)',  // Red
    'rgba(40,100,40,0.5)',  // Green
    'rgba(40,40,100,0.5)',  // Blue
    'rgba(100,100,40,0.5)', // Yellow
    'rgba(100,40,100,0.5)', // Purple
];


const GameView: React.FC<GameViewProps> = ({ playerStats, setPlayerStats, inventory, onWeaponPickup, onNavigate, equippedWeapon, setEquippedWeapon }) => {
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [droppedItems, setDroppedItems] = useState<DroppedItem[]>([]);
  const [summonedDevils, setSummonedDevils] = useState<SummonedDevilInstance[]>([]);
  const [playerPosition, setPlayerPosition] = useState({ x: 10, y: 50 });
  const [isGameOver, setIsGameOver] = useState(false);
  const [wave, setWave] = useState(0);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [damageIndicators, setDamageIndicators] = useState<DamageIndicator[]>([]);
  const [attackEffects, setAttackEffects] = useState<AttackEffect[]>([]);
  const [isPlayerInvincible, setIsPlayerInvincible] = useState(false);
  const [mousePosition, setMousePosition] = useState<{ x: number; y: number } | null>(null);
  const [waveChangeEffectKey, setWaveChangeEffectKey] = useState(0);
  const [backgroundStyle, setBackgroundStyle] = useState({});
  const gameAreaRef = useRef<HTMLDivElement>(null);

  const addNotification = useCallback((message: string) => {
    const id = Date.now() + Math.random();
    setNotifications(prev => [...prev.slice(-4), { id, message }]);
    setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    }, 3000);
  }, []);

  const handleDamageEnemy = useCallback((enemyId: number, damage: number) => {
    if (isGameOver) return;
    setEnemies(prevEnemies => {
      const enemy = prevEnemies.find(e => e.id === enemyId);
      if (!enemy) return prevEnemies;

      const indicatorId = Date.now() + Math.random();
      setDamageIndicators(prev => [...prev, {id: indicatorId, value: damage, position: enemy.position}]);
      setTimeout(() => setDamageIndicators(prev => prev.filter(i => i.id !== indicatorId)), 1000);

      const newHealth = enemy.health - damage;
      if (newHealth <= 0) {
        setPlayerStats(prev => ({ ...prev, diamonds: prev.diamonds + 1, points: prev.points + 10 }));
        if (Math.random() < 0.6) {
            let newItem: DroppedItem;
            if (Math.random() < 0.25) {
                const unowned = AVAILABLE_WEAPONS.filter(aw => !inventory.weapons.some(iw => iw.id === aw.id));
                if (unowned.length > 0) {
                    const droppedWeapon = unowned[Math.floor(Math.random() * unowned.length)];
                    newItem = { id: Date.now(), type: 'weapon', data: droppedWeapon, position: enemy.position };
                } else {
                    newItem = { id: Date.now(), type: 'points', data: { value: 100 }, position: enemy.position };
                }
            } else {
                newItem = { id: Date.now(), type: 'points', data: { value: 50 + Math.floor(Math.random() * 51) }, position: enemy.position };
            }
            setDroppedItems(prev => [...prev, newItem]);
        }
        return prevEnemies.filter(e => e.id !== enemyId);
      }
      return prevEnemies.map(e => e.id === enemyId ? { ...e, health: newHealth } : e);
    });
  }, [isGameOver, setPlayerStats, inventory.weapons]);

  const spawnWave = useCallback((waveNumber: number) => {
    const numEnemies = 2 + waveNumber;
    const newEnemies: Enemy[] = [];
    for (let i = 0; i < numEnemies; i++) {
      let pos;
      let validPosition = false;
      while(!validPosition) {
        pos = { x: Math.random() * (100 - ENEMY_SIZE.w), y: Math.random() * (100 - ENEMY_SIZE.h) };
        const enemyRect = {...pos, ...ENEMY_SIZE};
        if (!buildings.some(b => isColliding(enemyRect, b))) {
          validPosition = true;
        }
      }
      newEnemies.push({
        id: Date.now() + i,
        name: Math.random() < 0.5 ? 'Devil' : 'Zombie',
        position: pos!,
        health: ENEMY_BASE_HEALTH + (waveNumber * 10),
        maxHealth: ENEMY_BASE_HEALTH + (waveNumber * 10),
      });
    }
    setEnemies(newEnemies);
    setWave(waveNumber);
  }, []);

  useEffect(() => {
    spawnWave(1);
  }, [spawnWave]);

  useEffect(() => {
    const colorIndex = Math.floor((wave - 1) / 5) % WAVE_COLORS.length;
    const color = WAVE_COLORS[colorIndex] || WAVE_COLORS[0];
    const size = 20 + ((wave-1) % 5) * 2;
    setBackgroundStyle({
      backgroundImage: `linear-gradient(${color} 1px, transparent 1px), linear-gradient(to right, ${color} 1px, transparent 1px)`,
      backgroundSize: `${size}px ${size}px`,
      transition: 'background-image 0.5s ease-in-out, background-size 0.5s ease-in-out',
    });
  }, [wave]);

  useEffect(() => {
    if (!isGameOver && enemies.length === 0 && wave > 0) {
        addNotification(`Wave ${wave} Cleared!`);
        setWaveChangeEffectKey(key => key + 1);
        const nextWaveTimeout = setTimeout(() => {
            spawnWave(wave + 1);
        }, 3000);
        return () => clearTimeout(nextWaveTimeout);
    }
  }, [enemies.length, wave, isGameOver, spawnWave, addNotification]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (isGameOver) return;
    e.preventDefault();
    setPlayerPosition(prev => {
        const step = 2;
        let newX = prev.x;
        let newY = prev.y;
        switch (e.key) {
            case 'w': case 'ArrowUp': newY = Math.max(0, prev.y - step); break;
            case 's': case 'ArrowDown': newY = Math.min(100 - PLAYER_SIZE.h, prev.y + step); break;
            case 'a': case 'ArrowLeft': newX = Math.max(0, prev.x - step); break;
            case 'd': case 'ArrowRight': newX = Math.min(100 - PLAYER_SIZE.w, prev.x + step); break;
            default: return prev;
        }
        const playerRect = { x: newX, y: newY, w: PLAYER_SIZE.w, h: PLAYER_SIZE.h };
        if (buildings.some(building => isColliding(playerRect, building))) return prev;
        return { x: newX, y: newY };
    });
  }, [isGameOver]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (isGameOver) return;
    const gameTick = setInterval(() => {
        // Enemy AI
        setEnemies(currentEnemies => currentEnemies.map(enemy => {
            const dx = playerPosition.x - enemy.position.x;
            const dy = playerPosition.y - enemy.position.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance > 0 && distance < 40) {
                const moveSpeed = 0.5;
                let nextX = enemy.position.x + (dx / distance) * moveSpeed;
                let nextY = enemy.position.y + (dy / distance) * moveSpeed;
                const potentialRect = { x: nextX, y: nextY, w: ENEMY_SIZE.w, h: ENEMY_SIZE.h };
                if (!buildings.some(b => isColliding(potentialRect, b))) {
                  return { ...enemy, position: { x: nextX, y: nextY } };
                }
            }
            return enemy;
        }));

        // Player collision
        if (!isPlayerInvincible) {
            const playerRect = { ...playerPosition, ...PLAYER_SIZE };
            for (const enemy of enemies) {
                if (isColliding(playerRect, { ...enemy.position, ...ENEMY_SIZE })) {
                    setPlayerStats(prev => ({ ...prev, health: Math.max(0, prev.health - ENEMY_CONTACT_DAMAGE) }));
                    setIsPlayerInvincible(true);
                    setTimeout(() => setIsPlayerInvincible(false), 1000);
                    break;
                }
            }
        }

        // Summoned Devil AI
        setSummonedDevils(currentDevils => {
          if (currentDevils.length === 0 || enemies.length === 0) return currentDevils;

          return currentDevils.map(devil => {
            let target = enemies.find(e => e.id === devil.targetEnemyId);
            
            if (!target) {
              let closestEnemy: Enemy | null = null;
              let minDistance = Infinity;
              enemies.forEach(e => {
                const dist = Math.sqrt(Math.pow(devil.position.x - e.position.x, 2) + Math.pow(devil.position.y - e.position.y, 2));
                if (dist < minDistance) {
                  minDistance = dist;
                  closestEnemy = e;
                }
              });
              if (closestEnemy) {
                devil.targetEnemyId = closestEnemy.id;
                target = closestEnemy;
              }
            }

            if (target) {
              const dx = target.position.x - devil.position.x;
              const dy = target.position.y - devil.position.y;
              const distance = Math.sqrt(dx * dx + dy * dy);
              
              if (distance > 3) {
                const moveSpeed = 0.8;
                devil.position.x += (dx / distance) * moveSpeed;
                devil.position.y += (dy / distance) * moveSpeed;
              }

              if (distance < 8 && Date.now() - devil.lastAttackTime > 1000) {
                handleDamageEnemy(target.id, devil.devil.power / 5);
                devil.lastAttackTime = Date.now();
              }
            }
            return devil;
          });
        });
    }, 200);
    return () => clearInterval(gameTick);
  }, [playerPosition, isGameOver, isPlayerInvincible, enemies, setPlayerStats, handleDamageEnemy]);

  useEffect(() => {
    if (playerStats.health <= 0 && !isGameOver) setIsGameOver(true);
  }, [playerStats.health, isGameOver]);
  
  useEffect(() => {
    const playerRect = { ...playerPosition, ...PLAYER_SIZE };
    const collectedItems: number[] = [];
    droppedItems.forEach(item => {
      if (isColliding(playerRect, { ...item.position, ...ITEM_SIZE })) {
        collectedItems.push(item.id);
        if (item.type === 'points') {
          const pointData = item.data as { value: number };
          setPlayerStats(prev => ({ ...prev, points: prev.points + pointData.value }));
          addNotification(`+${pointData.value} Points`);
        } else if (item.type === 'weapon') {
          const weaponData = item.data as Weapon;
          onWeaponPickup(weaponData);
          addNotification(`Picked Up: ${weaponData.name}`);
        }
      }
    });
    if (collectedItems.length > 0) setDroppedItems(prev => prev.filter(item => !collectedItems.includes(item.id)));
  }, [playerPosition, droppedItems, setPlayerStats, onWeaponPickup, addNotification]);

  const handlePlayerAttack = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (isGameOver || !equippedWeapon || !gameAreaRef.current) return;
    
    const rect = gameAreaRef.current.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;

    let closestEnemy: Enemy | null = null;
    let minDistance = Infinity;

    enemies.forEach(enemy => {
      const enemyCenterX = enemy.position.x + ENEMY_SIZE.w / 2;
      const enemyCenterY = enemy.position.y + ENEMY_SIZE.h / 2;
      const dist = Math.sqrt(Math.pow(clickX - enemyCenterX, 2) + Math.pow(clickY - enemyCenterY, 2));
      if (dist < minDistance) {
        minDistance = dist;
        closestEnemy = enemy;
      }
    });

    if (closestEnemy) {
      const playerCenterX = playerPosition.x + PLAYER_SIZE.w / 2;
      const playerCenterY = playerPosition.y + PLAYER_SIZE.h / 2;
      const enemyCenterX = closestEnemy.position.x + ENEMY_SIZE.w / 2;
      const enemyCenterY = closestEnemy.position.y + ENEMY_SIZE.h / 2;

      const distanceToEnemy = Math.sqrt(Math.pow(playerCenterX - enemyCenterX, 2) + Math.pow(playerCenterY - enemyCenterY, 2));

      if (distanceToEnemy <= equippedWeapon.range) {
        handleDamageEnemy(closestEnemy.id, equippedWeapon.damage);
        
        const effectId = Date.now() + Math.random();
        const newEffect: AttackEffect = {
          id: effectId,
          from: { x: playerCenterX, y: playerCenterY },
          to: { x: enemyCenterX, y: enemyCenterY },
        };
        setAttackEffects(prev => [...prev, newEffect]);
        setTimeout(() => setAttackEffects(prev => prev.filter(eff => eff.id !== effectId)), 100);
      }
    }
  }, [isGameOver, equippedWeapon, enemies, playerPosition, handleDamageEnemy]);

  const handleSummonDevil = () => {
    if (inventory.devils.length > 0 && summonedDevils.length === 0) {
      const devilToSummon = inventory.devils[0];
      const newDevil: SummonedDevilInstance = {
        id: Date.now(),
        devil: devilToSummon,
        position: { x: playerPosition.x, y: playerPosition.y - 5 },
        targetEnemyId: null,
        lastAttackTime: 0,
      };
      setSummonedDevils([newDevil]);
      addNotification(`${devilToSummon.name} has been summoned!`);
      setTimeout(() => {
        setSummonedDevils([]);
        addNotification(`${devilToSummon.name} has vanished!`);
      }, 15000);
    } else if (summonedDevils.length > 0) {
        addNotification("A devil is already active!");
    } else {
        addNotification("You don't own any devils to summon!");
    }
  };

  const cycleWeapon = (direction: 1 | -1) => {
    if (inventory.weapons.length <= 1) return;
    const currentIndex = inventory.weapons.findIndex(w => w.id === equippedWeapon?.id);
    if (currentIndex === -1) return;
    const nextIndex = (currentIndex + direction + inventory.weapons.length) % inventory.weapons.length;
    setEquippedWeapon(inventory.weapons[nextIndex]);
  };
  
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!gameAreaRef.current) return;
    const rect = gameAreaRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePosition({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePosition(null);
  };

  return (
    <div className="flex flex-col h-full">
      <div 
        ref={gameAreaRef}
        onClick={handlePlayerAttack}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="flex-grow bg-gray-900/70 border-4 border-gray-700 relative overflow-hidden p-2 vignette cursor-crosshair" 
        style={backgroundStyle}
      >
        <HUD stats={playerStats} wave={wave} enemiesLeft={enemies.length} />
        {isGameOver && <GameOverScreen score={playerStats} onRestart={() => onNavigate(Screen.MainMenu)} />}

        {waveChangeEffectKey > 0 && (
            <div key={waveChangeEffectKey} className="absolute inset-0 bg-white/20 animate-screen-flash z-50 pointer-events-none"></div>
        )}

        {mousePosition && equippedWeapon && !isGameOver && (
            <div
                className="absolute border-2 border-yellow-300 rounded-full bg-yellow-300/10 animate-pulse-range pointer-events-none"
                style={{
                    top: `${playerPosition.y + PLAYER_SIZE.h / 2}%`,
                    left: `${playerPosition.x + PLAYER_SIZE.w / 2}%`,
                    width: `${equippedWeapon.range * 2}%`,
                    height: `${equippedWeapon.range * 2}%`,
                    zIndex: 10,
                }}
            />
        )}
        
        <div className="absolute top-2 right-2 left-2 flex flex-col items-center z-20 space-y-1 pointer-events-none">
            {notifications.map(n => (
                 <div key={n.id} className="bg-black/70 text-white px-3 py-1 rounded-md text-xs text-center animate-fade-in-out">
                    {n.message}
                </div>
            ))}
        </div>

        {attackEffects.map(effect => (
          <svg key={effect.id} className="absolute inset-0 z-20 pointer-events-none w-full h-full">
            <line x1={`${effect.from.x}%`} y1={`${effect.from.y}%`} x2={`${effect.to.x}%`} y2={`${effect.to.y}%`} stroke="yellow" strokeWidth="2" strokeLinecap="round" />
          </svg>
        ))}

        <div className="absolute" style={{ top: '5%', left: '5%' }}><ExitIcon /></div>
        <div className="absolute" style={{ top: '5%', left: '30%' }}><CarIcon /></div>
        
        {buildings.map((b, i) => (
            <div key={i} className="absolute" style={{ top: `${b.y}%`, left: `${b.x}%`, width: `${b.w}%`, height: `${b.h}%` }}>
                <Building w="w-full" h="h-full" />
            </div>
        ))}
        
        {droppedItems.map(item => (
          <div key={item.id} className="absolute transition-transform duration-300 ease-out hover:scale-125" style={{ top: `${item.position.y}%`, left: `${item.position.x}%`, width: `${ITEM_SIZE.w}%`, height: `${ITEM_SIZE.h}%` }}>
            {item.type === 'weapon' ? (item.data as Weapon).icon : <PointIcon />}
          </div>
        ))}

        {damageIndicators.map(indicator => (
          <div key={indicator.id} className="absolute text-yellow-400 font-bold text-lg text-shadow-sm animate-float-up pointer-events-none" style={{top: `${indicator.position.y}%`, left: `${indicator.position.x}%`, zIndex: 25}}>
            -{indicator.value}
          </div>
        ))}

        <div className={`absolute transition-opacity duration-200 ${isPlayerInvincible ? 'animate-pulse' : ''} animate-idle-bob`} style={{ top: `${playerPosition.y}%`, left: `${playerPosition.x}%`, width: `${PLAYER_SIZE.w}%`, height: `${PLAYER_SIZE.h}%`, transition: 'top 0.1s linear, left 0.1s linear' }}>
          <PlayerIcon />
        </div>

        {summonedDevils.map(devil => (
             <div key={devil.id} className="absolute" style={{ top: `${devil.position.y}%`, left: `${devil.position.x}%`, width: `${DEVIL_SIZE.w}%`, height: `${DEVIL_SIZE.h}%`, transition: 'top 0.2s linear, left 0.2s linear' }}>
                <SummonedDevilIcon />
             </div>
        ))}

        {enemies.map(enemy => (
          <div key={enemy.id} className="absolute animate-enemy-pulse" style={{ top: `${enemy.position.y}%`, left: `${enemy.position.x}%`, width: `${ENEMY_SIZE.w}%`, height: `${ENEMY_SIZE.h}%`, transition: 'top 0.2s linear, left 0.2s linear' }}>
            <div className="absolute -top-2 left-0 w-full h-1 bg-gray-700 border border-black rounded-full">
              <div className="bg-red-500 h-full rounded-full" style={{width: `${(enemy.health/enemy.maxHealth) * 100}%`}}></div>
            </div>
            <EnemyDevilIcon />
          </div>
        ))}
      </div>
      <div className="bg-gray-800 border-t-4 border-gray-700 p-2 flex justify-around items-center h-20">
        <div className="flex items-center space-x-2">
            <button onClick={() => cycleWeapon(-1)} disabled={inventory.weapons.length <= 1} className="bg-gray-700 text-white px-2 py-1 text-lg disabled:opacity-50">◀</button>
            <div className="bg-black/50 p-2 border border-gray-600 text-center w-48">
                <span className="text-4xl">{equippedWeapon?.icon}</span>
                <p className="text-xs font-bold text-red-400">{equippedWeapon?.name || 'NO WEAPON'}</p>
            </div>
            <button onClick={() => cycleWeapon(1)} disabled={inventory.weapons.length <= 1} className="bg-gray-700 text-white px-2 py-1 text-lg disabled:opacity-50">▶</button>
        </div>
        <button onClick={handleSummonDevil} disabled={inventory.devils.length === 0 || summonedDevils.length > 0 || isGameOver} className="bg-purple-800 text-white px-6 py-2 border-2 border-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed disabled:border-gray-500 h-full">
          {summonedDevils.length > 0 ? `DEVIL ACTIVE` : 'SUMMON DEVIL'}
        </button>
      </div>
    </div>
  );
};

export default GameView;
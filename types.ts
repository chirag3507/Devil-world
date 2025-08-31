export enum Screen {
  MainMenu,
  Game,
  Shop,
  Devils,
}

export interface Weapon {
  id: number;
  name: string;
  damage: number;
  cost: number;
  range: number;
  icon: JSX.Element;
  description: string;
}

export interface Devil {
  id: number;
  name: string;
  power: number;
  cost: number;
  icon: JSX.Element;
  description:string;
}

export interface PlayerStats {
  points: number;
  diamonds: number;
  health: number;
  maxHealth: number;
}

export interface PlayerInventory {
  weapons: Weapon[];
  devils: Devil[];
}

export interface Enemy {
  id: number;
  name: string;
  position: { x: number; y: number };
  health: number;
  maxHealth: number;
}

export interface DroppedItem {
  id: number;
  type: 'weapon' | 'points';
  data: Weapon | { value: number };
  position: { x: number; y: number };
}

export interface AttackEffect {
  id: number;
  from: { x: number; y: number };
  to: { x: number; y: number };
}

export interface SummonedDevilInstance {
  id: number;
  devil: Devil;
  position: { x: number; y: number };
  targetEnemyId: number | null;
  lastAttackTime: number;
}

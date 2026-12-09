export type SymbolCategory =
  | 'ATAQUE'
  | 'HABILIDAD'
  | 'DEFENSA'
  | 'CONTRAS'
  | 'CURACION';

export type ElementKind =
  | 'NUMBER'
  | 'ITEM'
  | 'MINI_SHOOTER'
  | 'REPAIR_PAUSE';

export interface SlotItemDef {
  id: string;
  name: string;
  category: SymbolCategory;
  rarity: 'COMUN' | 'RARO';
  weight: number;
  iconKey: string;
  description: string;
  // Numeric combat effects
  damage?: number;
  shield?: number;
  heal?: number;
  counterDamage?: number;
  // For HABILIDAD (cara o cruz)
  winDamage?: number;
  winScore?: number;
  failSelfDamage?: number;
}

export interface RolledElement {
  uid: string;
  kind: ElementKind;
  numberValue?: number;
  item?: SlotItemDef;
  used: boolean;
  coinResult?: 'CARA' | 'CRUZ';
}

export interface LineConfig {
  id: string;
  label: string;
  min: number;
  max: number;
  mutated?: boolean;
}

export interface BossState {
  casinoIndex: number;
  name: string;
  title: string;
  spriteKey: string;
  hp: number;
  maxHp: number;
  phase2: boolean;
  baseAttackIntervalMs: number;
  baseDamage: number;
  attackProgressMs: number;
  isWindingUp: boolean;
  hitFlashUntil: number;
}

export interface CasinoDef {
  index: number;
  name: string;
  subtitle: string;
  accentColor: string;
  bossName: string;
  bossTitle: string;
  bossSpriteKey: string;
}

export type GameScreen =
  | 'CONTRACT'
  | 'PLAYING'
  | 'CASINO_MAP'
  | 'YOU_DIED';

export interface FloatingText {
  id: string;
  text: string;
  color: string;
  x: number;
  y: number;
}

export interface PersistentRecords {
  bestScore: number;
  mostCasinosDestroyed: number;
  totalRuns: number;
  totalDeaths: number;
}

export interface ActiveRunSave {
  hp: number;
  maxHp: number;
  shield: number;
  counterCharges: number;
  counterReflectDmg: number;
  score: number;
  spinsInCasino: number;
  totalSpins: number;
  casinoIndex: number;
  bossesDefeated: number;
  destroyedCasinos: number[];
  luck: number;
  pauseBroken: boolean;
  linesConfig: LineConfig[];
  inBossFight: boolean;
  boss: BossState | null;
}

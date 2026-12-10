import React, { useEffect, useRef, useState } from 'react';

// ============================================================================
// LAST SPIN: SURVIVE TO BET — Hardcore Roguelike Action Engine (9:16 Canvas)
// 100 Niveles · Jefes cada 15 tiradas (1070+ HP x2) · Ruleta vertical centrada
// Mochila de Objetos · Combate Frenético · Parry/Esquive tras el Ángel
// ============================================================================

const CW = 360;
const CH = 640;

const MAX_LEVEL = 100;
const SPINS_PER_BOSS = 15;
const BASE_BOSS_HP = 1070;
const BOSS_HP_MULT = 2.0;
const BASE_PLAYER_HP = 140;
const COMBO_DECAY_SEC = 5.5;

const RECORDS_KEY = 'last_spin_hardcore_records_v2';
const SAVE_KEY = 'last_spin_hardcore_save_v2';

type ScreenState = 'CONTRACT' | 'PLAYING' | 'ANGEL_EVENT' | 'ENDING' | 'YOU_DIED';
type DeckTab = 'ROULETTE' | 'BACKPACK';
type SymbolCat = 'NUM' | 'ATAQUE' | 'HABILIDAD' | 'DEFENSA' | 'CONTRAS' | 'CURACION' | 'LLAVE' | 'FRIO';
type AttackMode = 'MAGIA DE PACTO' | 'MANO A MANO' | 'PATRÓN CAÓTICO';
type FlashSide = 'LEFT' | 'RIGHT' | 'CENTER';
type EndingKind = 'REDEMPTION' | 'PACIFIST' | 'DARK_CONQUEST';

interface ReelSymbol {
  id: string;
  name: string;
  cat: SymbolCat;
  val: number;
  icon: string;
  weight: number;
  desc: string;
}

interface BackpackStack {
  symbolId: string;
  qty: number;
}

interface BossState {
  tier: number;
  name: string;
  hp: number;
  maxHp: number;
  baseDmg: number;
  phase2: boolean;
  lunge: number;
  hitFlash: number;
  attackTimer: number;
  nextAttackDelay: number;
  curseName: string | null;
  curseTimer: number;
  spinsSurvived: number;
  noDmgTimer: number;
}

interface AttackSignal {
  side: FlashSide;
  mode: AttackMode;
  dmg: number;
  timer: number;
  maxTimer: number;
  resolved: boolean;
}

interface Projectile {
  x: number;
  y: number;
  tx: number;
  ty: number;
  progress: number;
  speed: number;
  color: string;
  dmg: number;
  label: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  grav: number;
}

interface FloatText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  size: number;
}

interface HitBox {
  x: number;
  y: number;
  w: number;
  h: number;
  onClick: () => void;
}

interface Records {
  bestLevel: number;
  bestScore: number;
  deaths: number;
  wins: number;
}

// --- Symbol Pool for 4x3 Centered White Reel Grid & Mochila ---
const REEL_SYMBOLS: ReelSymbol[] = [
  { id: 'n15', name: '15', cat: 'NUM', val: 15, icon: 'num15', weight: 10, desc: '+15 Combo directo' },
  { id: 'n30', name: '30', cat: 'NUM', val: 30, icon: 'num30', weight: 8, desc: '+30 Combo directo' },
  { id: 'n55', name: '55', cat: 'NUM', val: 55, icon: 'num55', weight: 5, desc: '+55 Combo directo' },
  { id: 'n77', name: '77', cat: 'NUM', val: 77, icon: 'num77', weight: 2.5, desc: '+77 Combo directo' },

  { id: 'atk_sword', name: 'Espada', cat: 'ATAQUE', val: 75, icon: 'sword', weight: 5, desc: 'Tajo al jefe (+75 Combo)' },
  { id: 'atk_spike', name: 'Trampa', cat: 'ATAQUE', val: 98, icon: 'spike', weight: 3.5, desc: 'Trampa letal (+98 Combo)' },
  { id: 'atk_arrow', name: 'Flecha', cat: 'ATAQUE', val: 125, icon: 'arrow', weight: 2.5, desc: 'Flecha dorada (+125 Combo)' },

  { id: 'hab_jester', name: 'Bufón', cat: 'HABILIDAD', val: 195, icon: 'jester', weight: 3.5, desc: 'Cara: +195 Combo / Cruz: -14 HP' },
  { id: 'hab_dice', name: 'Dados', cat: 'HABILIDAD', val: 150, icon: 'dice', weight: 4.5, desc: 'Cara: +150 Combo / Cruz: -12 HP' },

  { id: 'def_drop', name: 'Escudo', cat: 'DEFENSA', val: 30, icon: 'drop', weight: 6, desc: '+30 Escudo protector' },
  { id: 'def_smile', name: 'Máscara', cat: 'DEFENSA', val: 45, icon: 'smile', weight: 4, desc: '+45 Escudo protector' },

  { id: 'ctr_martini', name: 'Reflejo', cat: 'CONTRAS', val: 105, icon: 'martini', weight: 4.5, desc: 'Bloquea 1 golpe +105 Combo' },

  { id: 'cur_apple', name: 'Manzana', cat: 'CURACION', val: 24, icon: 'apple', weight: 6, desc: 'Recupera +24 HP' },
  { id: 'cur_melon', name: 'Sandía', cat: 'CURACION', val: 38, icon: 'melon', weight: 4, desc: 'Recupera +38 HP' },

  { id: 'key_wrench', name: 'Llave', cat: 'LLAVE', val: 1, icon: 'wrench', weight: 4.5, desc: 'Repara avería o +1 Llave' },
  { id: 'cool_ice', name: 'Hielo', cat: 'FRIO', val: 38, icon: 'ice', weight: 5.0, desc: 'Enfría -38% el Calor 777' },
];

const SYMBOL_MAP: Record<string, ReelSymbol> = Object.fromEntries(
  REEL_SYMBOLS.map((s) => [s.id, s])
);

const BOSS_NAMES = [
  'EL CROUPIER DEL ABISMO',
  'DAMA DE SANGRE',
  'BANQUERO INFERNAL',
  'VERDUGO DE FICHA',
  'DEVORADOR DE ALMAS',
  'ARCANO TRUCADO',
  'SEÑOR DEL JACKPOT 777',
];

// --- Offline Retro Web Audio Engine ---
class HardcoreAudio {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getCtx(): AudioContext | null {
    if (this.muted) return null;
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    } catch { return null; }
  }

  tone(f: number, dur: number, type: OscillatorType = 'square', vol = 0.08, endF?: number, delay = 0) {
    const ctx = this.getCtx();
    if (!ctx) return;
    try {
      const t = ctx.currentTime + delay;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      if (endF) o.frequency.exponentialRampToValueAtTime(Math.max(25, endF), t + dur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    } catch { /* noop */ }
  }

  spinStart() { this.tone(220, 0.05, 'square', 0.07, 520); }
  reelStop(col: number) { this.tone(160 + col * 60, 0.04, 'square', 0.06, 100); }
  hit() { this.tone(165, 0.08, 'sawtooth', 0.11, 52); }
  loot() { this.tone(620, 0.05, 'triangle', 0.07, 940); }
  comboBoom() {
    this.tone(95, 0.25, 'sawtooth', 0.16, 35);
    this.tone(260, 0.14, 'square', 0.1, 75, 0.03);
  }
  parry() {
    this.tone(760, 0.06, 'square', 0.13, 1520);
    this.tone(1220, 0.12, 'square', 0.11, 1800, 0.04);
  }
  dodge() { this.tone(440, 0.06, 'triangle', 0.09, 920); }
  alertBeep() { this.tone(1040, 0.05, 'square', 0.09, 760); }
  hurt() { this.tone(130, 0.18, 'sawtooth', 0.15, 38); }
  jam() { this.tone(240, 0.12, 'sawtooth', 0.11, 60); }
  cool() { this.tone(540, 0.09, 'triangle', 0.08, 960); }
  bossIn() { this.tone(110, 0.22, 'sawtooth', 0.14, 48); this.tone(80, 0.3, 'square', 0.11, 36, 0.15); }
  angel() {
    this.tone(523, 0.16, 'triangle', 0.09);
    this.tone(659, 0.2, 'triangle', 0.09, undefined, 0.12);
    this.tone(784, 0.28, 'triangle', 0.1, undefined, 0.24);
  }
  explode() {
    this.tone(85, 0.45, 'sawtooth', 0.18, 28);
    this.tone(150, 0.35, 'square', 0.12, 35, 0.05);
  }
}

const sfx = new HardcoreAudio();

function loadRecords(): Records {
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    if (!raw) return { bestLevel: 1, bestScore: 0, deaths: 0, wins: 0 };
    const p = JSON.parse(raw);
    return {
      bestLevel: Number(p.bestLevel) || 1,
      bestScore: Number(p.bestScore) || 0,
      deaths: Number(p.deaths) || 0,
      wins: Number(p.wins) || 0,
    };
  } catch {
    return { bestLevel: 1, bestScore: 0, deaths: 0, wins: 0 };
  }
}

function saveRecords(r: Records) {
  try { localStorage.setItem(RECORDS_KEY, JSON.stringify(r)); } catch { /* noop */ }
}

function pickSymbol(luckBias = 0): ReelSymbol {
  const total = REEL_SYMBOLS.reduce((acc, s) => acc + s.weight * (s.cat === 'ATAQUE' || s.cat === 'HABILIDAD' ? 1 + luckBias : 1), 0);
  let r = Math.random() * total;
  for (const s of REEL_SYMBOLS) {
    r -= s.weight * (s.cat === 'ATAQUE' || s.cat === 'HABILIDAD' ? 1 + luckBias : 1);
    if (r <= 0) return s;
  }
  return REEL_SYMBOLS[0];
}

function getStarterBackpack(): BackpackStack[] {
  return [
    { symbolId: 'atk_sword', qty: 1 },
    { symbolId: 'def_drop', qty: 2 },
    { symbolId: 'ctr_martini', qty: 1 },
    { symbolId: 'cur_apple', qty: 1 },
    { symbolId: 'cool_ice', qty: 1 },
  ];
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const logoImg = new Image();
    let logoReady = false;
    logoImg.onload = () => { logoReady = true; };
    logoImg.src = './assets/aistudio/IMG_01fede39-9118-488e-9159-b942484a501f_0fa6d6e1.jpg';

    const g = {
      screen: 'CONTRACT' as ScreenState,
      ending: 'REDEMPTION' as EndingKind,
      deathReason: 'TU VIDA LLEGÓ A CERO',
      records: loadRecords(),
      hasSave: false,

      // Progression (100 Levels, Boss every 15 spins)
      level: 1,
      spinsToBoss: 0,
      totalSpins: 0,
      bossesDefeated: 0,
      score: 0,

      // Player Vitals & Resources
      hp: BASE_PLAYER_HP,
      maxHp: BASE_PLAYER_HP,
      shield: 0,
      counterBarrier: 0, // From Reflejo item in backpack
      wrenches: 1, // 0 wrench -> 25% breakdown risk!
      heat: 0, // 0..100%; 100% -> LETHAL EXPLOSION!
      jamTimer: 0,

      // Mochila (Backpack inventory for earned items)
      backpack: getStarterBackpack(),
      lastItemInfo: 'Toca un objeto de tu mochila para usarlo.',

      // Combo System
      comboCount: 0,
      comboBank: 0,
      comboTimer: 0,

      // Moral Routes & Mid-Game Angel (Parry & Esquive UNLOCK ONLY AFTER ANGEL!)
      angelSeen: false,
      darkRoute: false,
      darkMult: 1.0,
      darkBleedTimer: 0,
      pacifistIntact: true,
      pacifistBroken: false,
      reflexUnlocked: false, // STRICTLY false before Angel Event!

      // Reflex Defense (only active when reflexUnlocked === true!)
      dodgeCd: 0,
      parryCd: 0,
      dodgeActive: 0,
      parryActive: 0,
      activeSignal: null as AttackSignal | null,

      // Boss Combat
      inBoss: false,
      boss: null as BossState | null,

      // Smooth 4-Column White Reel Machine
      tab: 'ROULETTE' as DeckTab,
      grid: Array.from({ length: 4 }, () => [pickSymbol(), pickSymbol(), pickSymbol()]) as ReelSymbol[][],
      nextGrid: Array.from({ length: 4 }, () => [pickSymbol(), pickSymbol(), pickSymbol()]) as ReelSymbol[][],
      colSpinTimer: [0, 0, 0, 0],
      colSpinDur: [0.22, 0.30, 0.38, 0.46], // Snappy ULTRAKILL spin pace!
      colScrollPx: [0, 0, 0, 0],
      colScrollStep: [0, 0, 0, 0],
      isSpinning: false,

      // UI & FX
      isPaused: false,
      confirmReset: 0,
      shakeTimer: 0,
      shakeMag: 0,
      hitstop: 0,
      playerFlash: 0,
      banner: 'PACTO DE SANGRE · GIRA Y RESISTE',
      time: 0,
      projectiles: [] as Projectile[],
      particles: [] as Particle[],
      floats: [] as FloatText[],
    };

    let savedObj: Record<string, unknown> | null = null;
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && Number.isFinite(p.hp) && p.hp > 0) {
          savedObj = p;
          g.hasSave = true;
        }
      }
    } catch { /* noop */ }

    const saveGame = () => {
      if (g.screen === 'CONTRACT' || g.screen === 'YOU_DIED' || g.screen === 'ENDING') return;
      try {
        const snap = {
          level: g.level, spinsToBoss: g.spinsToBoss, totalSpins: g.totalSpins,
          bossesDefeated: g.bossesDefeated, score: g.score, hp: g.hp, maxHp: g.maxHp,
          shield: g.shield, counterBarrier: g.counterBarrier, wrenches: g.wrenches,
          heat: g.heat, backpack: g.backpack, angelSeen: g.angelSeen,
          darkRoute: g.darkRoute, darkMult: g.darkMult, pacifistIntact: g.pacifistIntact,
          pacifistBroken: g.pacifistBroken, reflexUnlocked: g.reflexUnlocked,
          inBoss: g.inBoss, boss: g.boss,
        };
        localStorage.setItem(SAVE_KEY, JSON.stringify(snap));
        savedObj = snap;
        g.hasSave = true;
      } catch { /* noop */ }
    };

    const clearSave = () => {
      try { localStorage.removeItem(SAVE_KEY); savedObj = null; g.hasSave = false; } catch { /* noop */ }
    };

    const shake = (mag: number, dur = 0.18) => {
      g.shakeMag = Math.max(g.shakeMag, mag);
      g.shakeTimer = Math.max(g.shakeTimer, dur);
    };

    const spawnSparks = (x: number, y: number, color: string, n = 10, spd = 160) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = (0.35 + Math.random() * 0.85) * spd;
        g.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 25, size: Math.random() < 0.5 ? 2 : 3, color, life: 0.32 + Math.random() * 0.25, maxLife: 0.57, grav: 260 });
      }
    };

    const addFloat = (x: number, y: number, text: string, color: string, size = 12) => {
      g.floats.push({ x, y, vy: -58, text, color, life: 0.8, size });
    };

    const addToBackpack = (sym: ReelSymbol) => {
      if (sym.cat === 'NUM') return;
      if (sym.cat === 'LLAVE') {
        g.wrenches += 1;
      }
      const existing = g.backpack.find((b) => b.symbolId === sym.id);
      if (existing) {
        existing.qty += 1;
      } else if (g.backpack.length < 12) {
        g.backpack.push({ symbolId: sym.id, qty: 1 });
      } else {
        // If backpack full (12 stacks), auto-consume bonus value so nothing is lost
        if (sym.cat === 'CURACION') g.hp = Math.min(g.maxHp, g.hp + Math.round(sym.val * 0.5));
        else if (sym.cat === 'DEFENSA') g.shield += Math.round(sym.val * 0.5);
        else g.score += sym.val;
      }
    };

    const die = (reason: string) => {
      g.deathReason = reason;
      g.screen = 'YOU_DIED';
      g.inBoss = false;
      g.activeSignal = null;
      clearSave();
      g.records.bestLevel = Math.max(g.records.bestLevel, g.level);
      g.records.bestScore = Math.max(g.records.bestScore, g.score);
      g.records.deaths += 1;
      saveRecords(g.records);
    };

    const checkPacifistBreak = (b: BossState) => {
      const limit75 = Math.ceil(b.maxHp * 0.75);
      if (g.pacifistIntact && b.hp < limit75) {
        g.pacifistIntact = false;
        g.pacifistBroken = true;
        sfx.hurt();
        shake(9, 0.32);
        addFloat(CW / 2, 130, '¡PACTO PACIFISTA ROTO!', '#ff1e42', 13);
        g.banner = 'TRAIDOR: JEFES PEGAN MÁS DURO';
      }
    };

    const advanceCasino = (wasPacifistExit: boolean) => {
      g.bossesDefeated += 1;
      g.inBoss = false;
      g.boss = null;
      g.activeSignal = null;
      g.spinsToBoss = 0;
      g.hp = Math.min(g.maxHp, g.hp + 30);
      g.wrenches += 1;
      addToBackpack(SYMBOL_MAP['cool_ice']);
      addToBackpack(SYMBOL_MAP['cur_melon']);

      if (g.level >= MAX_LEVEL) {
        g.ending = 'DARK_CONQUEST';
        g.records.bestLevel = MAX_LEVEL;
        g.records.bestScore = Math.max(g.records.bestScore, g.score);
        g.records.wins += 1;
        saveRecords(g.records);
        clearSave();
        g.screen = 'ENDING';
        return;
      }

      g.level += 1;
      g.records.bestLevel = Math.max(g.records.bestLevel, g.level);
      saveRecords(g.records);

      g.banner = wasPacifistExit
        ? `SALIDA LIMPIA · LLEGAS AL CASINO ${g.level}/100`
        : `¡CASINO ${g.level - 1} DESTRUIDO! VAS AL ${g.level}/100`;

      if (!g.angelSeen && g.level === 50) {
        g.angelSeen = true;
        sfx.angel();
        g.screen = 'ANGEL_EVENT';
      }
      saveGame();
    };

    const onBossDefeated = () => {
      sfx.comboBoom();
      g.score += 550 * (g.bossesDefeated + 1);
      advanceCasino(false);
    };

    const applyBossDamage = (dmg: number, label: string, interrupted = false) => {
      if (!g.inBoss || !g.boss || g.boss.hp <= 0) return;
      const prevNoDmg = g.boss.noDmgTimer || 0;
      g.boss.noDmgTimer = 0;
      g.boss.hp = Math.max(0, g.boss.hp - dmg);
      g.boss.hitFlash = 0.13;
      g.hitstop = interrupted ? 0.02 : 0.05;
      sfx.comboBoom();
      shake(interrupted ? 4 : 9, 0.25);
      spawnSparks(CW / 2, 126, '#fbbf24', 22, 200);
      addFloat(CW / 2, 110, `${label} -${dmg}`, '#fde047', 15);
      if (g.pacifistIntact && prevNoDmg >= 2) {
        g.banner = '¡DAÑO AL JEFE! PACIFISTA REINICIADO (0/15s)';
      }
      checkPacifistBreak(g.boss);

      if (g.boss.hp <= 0) {
        onBossDefeated();
      } else if (!g.boss.phase2 && g.boss.hp < g.boss.maxHp * 0.5) {
        g.boss.phase2 = true;
        sfx.bossIn();
        shake(10, 0.32);
        addFloat(CW / 2, 82, '¡FASE 2 BRUTAL!', '#ff1e42', 14);
      }
    };

    const cashOutCombo = (interrupted = false) => {
      if (g.comboBank <= 0) {
        g.comboCount = 0;
        g.comboTimer = 0;
        return;
      }
      const total = Math.round(g.comboBank);
      g.comboBank = 0;
      g.comboCount = 0;
      g.comboTimer = 0;

      if (g.inBoss && g.boss && g.boss.hp > 0) {
        g.projectiles.push({
          x: CW / 2, y: 270, tx: CW / 2, ty: 126,
          progress: 0, speed: 6.5, color: '#fde047', dmg: total,
          label: interrupted ? 'CORTE' : 'COMBO',
        });
        g.banner = interrupted ? `COMBO CORTADO: ${total} DMG` : `¡COMBO DETONADO: ${total} DMG!`;
      } else {
        sfx.comboBoom();
        g.score += total;
        spawnSparks(CW / 2, 140, '#fbbf24', 16, 150);
        addFloat(CW / 2, 136, `COMBO +${total}P`, '#fbbf24', 15);
        g.banner = `COMBO COBRADO: +${total} PTS`;
      }
    };

    const addCombo = (baseDmg: number, label: string, color: string) => {
      const routeMult = g.darkRoute ? 1.65 : 1.0;
      const casinoScale = 1 + (g.level - 1) * 0.12;
      g.comboCount += 1;
      const bonus = Math.round(baseDmg * casinoScale * routeMult * (1 + (g.comboCount - 1) * 0.25));
      g.comboBank += bonus;
      g.comboTimer = COMBO_DECAY_SEC;
      g.score += Math.round(bonus * 0.4);
      addFloat(CW / 2 + (Math.random() - 0.5) * 44, 212, `+${bonus} (${g.comboCount}x)`, color, 11);
      g.banner = `${label}: +${bonus} AL COMBO`;
    };

    const spawnBoss = () => {
      const tier = Math.floor((g.level - 1) / 20) + 1; // x2 scaling every 20 casinos across 100 casinos
      const subScale = 1 + ((g.level - 1) % 20) * 0.04;
      const maxHp = Math.round(BASE_BOSS_HP * Math.pow(BOSS_HP_MULT, tier - 1) * subScale);
      const dmg = Math.round((16 + Math.floor(g.level * 0.65)) * (g.pacifistBroken ? 1.35 : 1) * g.darkMult);
      const name = BOSS_NAMES[(g.level - 1) % BOSS_NAMES.length];

      g.inBoss = true;
      g.boss = {
        tier,
        name: `${name} · C${g.level}`,
        hp: maxHp,
        maxHp,
        baseDmg: dmg,
        phase2: false,
        lunge: 0,
        hitFlash: 0,
        attackTimer: 0,
        nextAttackDelay: Math.max(1.8, (g.reflexUnlocked ? 2.8 : 3.4) - tier * 0.15),
        curseName: null,
        curseTimer: 0,
        spinsSurvived: 0,
        noDmgTimer: 0,
      };
      g.activeSignal = null;
      sfx.bossIn();
      shake(9, 0.3);
      g.banner = `¡${name} (${maxHp} HP)!`;
      saveGame();
    };

    const takeDamage = (raw: number, source: string) => {
      // Counter Barrier from Reflejo item
      if (g.counterBarrier > 0) {
        g.counterBarrier -= 1;
        sfx.parry();
        shake(6, 0.18);
        addCombo(Math.round(raw * 2.2), 'REFLEJO', '#f472b6');
        spawnSparks(CW / 2, 165, '#f472b6', 16, 170);
        g.activeSignal = null;
        return;
      }

      // Reflex Parry / Dodge (ONLY IF UNLOCKED AFTER ANGEL!)
      if (g.reflexUnlocked && g.activeSignal) {
        if (g.parryActive > 0) {
          sfx.parry();
          g.hitstop = 0.055;
          shake(8, 0.22);
          addCombo(Math.round(raw * 3.4), '¡PARRY!', '#fde047');
          g.hp = Math.min(g.maxHp, g.hp + 10);
          spawnSparks(CW / 2, 165, '#fde047', 22, 220);
          g.activeSignal.resolved = true;
          g.activeSignal = null;
          return;
        }
        if (g.dodgeActive > 0) {
          sfx.dodge();
          addFloat(CW / 2, 165, '¡ESQUIVE!', '#38bdf8', 14);
          g.banner = 'GOLPE ESQUIVADO';
          g.activeSignal.resolved = true;
          g.activeSignal = null;
          return;
        }
      }

      let rem = Math.max(1, Math.round(raw));
      if (g.shield > 0) {
        const abs = Math.min(g.shield, rem);
        g.shield -= abs;
        rem -= abs;
        if (abs > 0) addFloat(100, 44, `-${abs} ESC`, '#38bdf8', 10);
      }
      if (rem > 0) {
        if (g.comboBank > 0) cashOutCombo(true);
        sfx.hurt();
        g.playerFlash = 0.2;
        shake(8, 0.22);
        g.hp = Math.max(0, g.hp - rem);
        addFloat(56, 44, `-${rem} HP`, '#ff1e42', 12);
        g.banner = `${source}: -${rem} HP`;
        if (g.hp <= 0) die(`ANIQUILADO POR ${source}`);
      } else {
        sfx.cool();
        shake(3, 0.12);
        g.banner = `${source}: BLOQUEADO POR ESCUDO`;
      }
    };

    const triggerDodge = (dir: 'LEFT' | 'RIGHT') => {
      if (!g.reflexUnlocked || g.screen !== 'PLAYING' || g.isPaused) return;
      if (g.dodgeCd > 0) return;

      g.dodgeActive = 0.32;
      g.dodgeCd = 0.28;
      sfx.dodge();

      if (g.activeSignal && !g.activeSignal.resolved) {
        const sig = g.activeSignal;
        if (sig.side === 'CENTER' || (sig.side === 'LEFT' && dir === 'RIGHT') || (sig.side === 'RIGHT' && dir === 'LEFT')) {
          sig.resolved = true;
          g.activeSignal = null;
          addFloat(CW / 2, 168, '¡ESQUIVE!', '#38bdf8', 14);
          g.banner = '¡ESQUIVE LIMPIO!';
          spawnSparks(dir === 'LEFT' ? 40 : 320, 170, '#38bdf8', 10, 120);
        }
      }
    };

    const triggerParry = () => {
      if (!g.reflexUnlocked || g.screen !== 'PLAYING' || g.isPaused) return;
      if (g.parryCd > 0) return;

      g.parryActive = 0.28;
      g.parryCd = 0.25;

      if (g.activeSignal && !g.activeSignal.resolved) {
        const sig = g.activeSignal;
        sig.resolved = true;
        g.activeSignal = null;
        sfx.parry();
        g.hitstop = 0.055;
        shake(8, 0.22);
        addCombo(Math.round(sig.dmg * 3.4), '¡PARRY!', '#fde047');
        g.hp = Math.min(g.maxHp, g.hp + 10);
        spawnSparks(CW / 2, 165, '#fde047', 22, 220);
      } else {
        sfx.cool();
      }
    };

    const useBackpackItem = (symbolId: string) => {
      if (g.screen !== 'PLAYING' || g.isPaused) return;
      const stackIdx = g.backpack.findIndex((b) => b.symbolId === symbolId && b.qty > 0);
      if (stackIdx < 0) return;
      const sym = SYMBOL_MAP[symbolId];
      if (!sym) return;

      g.backpack[stackIdx].qty -= 1;
      if (g.backpack[stackIdx].qty <= 0) g.backpack.splice(stackIdx, 1);

      if (sym.cat === 'ATAQUE') {
        sfx.hit();
        addCombo(sym.val, sym.name, '#fb7185');
        if (g.inBoss) {
          g.projectiles.push({
            x: CW / 2, y: 310, tx: CW / 2, ty: 126,
            progress: 0, speed: 6, color: '#e11d48', dmg: 0, label: sym.name,
          });
        }
      } else if (sym.cat === 'HABILIDAD') {
        if (Math.random() < (g.darkRoute ? 0.62 : 0.52)) {
          sfx.parry();
          addCombo(sym.val, `${sym.name} CARA`, '#c084fc');
        } else {
          takeDamage(14, `CRUZ (${sym.name})`);
        }
      } else if (sym.cat === 'DEFENSA') {
        sfx.cool();
        g.shield += sym.val;
        addFloat(95, 250, `+${sym.val} ESC`, '#38bdf8', 12);
        g.banner = `${sym.name}: +${sym.val} ESCUDO`;
      } else if (sym.cat === 'CONTRAS') {
        sfx.parry();
        g.counterBarrier += 1;
        addCombo(sym.val, sym.name, '#f472b6');
        g.banner = `${sym.name}: BARRERA CONTRAACTIVA`;
      } else if (sym.cat === 'CURACION') {
        sfx.cool();
        g.hp = Math.min(g.maxHp, g.hp + sym.val);
        addFloat(60, 250, `+${sym.val} HP`, '#22c55e', 12);
        g.banner = `${sym.name}: +${sym.val} HP`;
      } else if (sym.cat === 'FRIO') {
        sfx.cool();
        g.heat = Math.max(0, g.heat - sym.val);
        addFloat(290, 250, `-${sym.val}% CAL`, '#38bdf8', 12);
        g.banner = `ENFRIAMIENTO: -${sym.val}% CALOR`;
      } else if (sym.cat === 'LLAVE') {
        sfx.cool();
        if (g.jamTimer > 0) {
          g.jamTimer = 0;
          g.banner = '¡AVERÍA REPARADA CON LLAVE!';
        } else {
          g.wrenches += 1;
          g.banner = '+1 LLAVE DE TUERCA';
        }
      }
      g.lastItemInfo = `Usado: ${sym.name} (${sym.desc})`;
      saveGame();
    };

    const resolveSpinGrid = () => {
      g.grid = g.nextGrid.map((col) => [...col]);
      g.isSpinning = false;

      const centerRow = g.grid.map((c) => c[1]);
      let numCombo = 0;
      let lootNames: string[] = [];

      centerRow.forEach((sym, colIdx) => {
        if (sym.cat === 'NUM') {
          numCombo += sym.val;
          const sx = 57 + colIdx * 82;
          if (g.inBoss) {
            g.projectiles.push({
              x: sx, y: 387, tx: CW / 2, ty: 126,
              progress: 0, speed: 5.5, color: '#fbbf24', dmg: 0, label: '777',
            });
          }
        } else {
          // Store won items into MOCHILA! + small instant combat spark for pace
          addToBackpack(sym);
          lootNames.push(sym.name);
          if (sym.cat === 'ATAQUE') {
            numCombo += Math.round(sym.val * 0.45);
          }
        }
      });

      // Center row match bonus!
      const counts: Record<string, number> = {};
      centerRow.forEach((s) => { counts[s.id] = (counts[s.id] || 0) + 1; });
      const maxMatch = Math.max(...Object.values(counts));
      if (maxMatch >= 2) {
        numCombo = Math.round((numCombo + 45) * (maxMatch === 3 ? 1.8 : 1.35));
        addFloat(CW / 2, 286, `¡${maxMatch}x LÍNEA!`, '#fde047', 14);
        shake(5, 0.16);
      }

      if (numCombo > 0) addCombo(numCombo, '777', '#fbbf24');
      if (lootNames.length > 0) {
        sfx.loot();
        g.banner = `A MOCHILA: ${lootNames.slice(0, 2).join(', ')}`;
      }

      if (!g.inBoss && g.spinsToBoss >= SPINS_PER_BOSS) {
        spawnBoss();
      }
      saveGame();
    };

    const spin777 = () => {
      if (g.screen !== 'PLAYING' || g.isPaused || g.tab !== 'ROULETTE') return;

      if (g.jamTimer > 0) {
        g.jamTimer = Math.max(0, g.jamTimer - 0.7);
        sfx.hit();
        shake(3, 0.1);
        spawnSparks(CW / 2, 560, '#fbbf24', 8, 130);
        if (g.jamTimer <= 0) g.banner = '¡AVERÍA FORZADA!';
        return;
      }

      if (g.isSpinning) return;

      if (g.heat >= 100) {
        sfx.explode();
        shake(14, 0.45);
        spawnSparks(CW / 2, 390, '#ff1e42', 45, 260);
        die('EXPLOSIÓN LETAL POR SOBRECALENTAMIENTO DE LA 777');
        return;
      }

      if (g.inBoss && g.boss) {
        g.boss.spinsSurvived += 1;
        g.hp = Math.max(1, g.hp - 3); // Blood ante
      }

      // 25% breakdown risk without Wrench
      if (g.wrenches <= 0 && Math.random() < 0.25) {
        g.jamTimer = 2.2;
        sfx.jam();
        shake(6, 0.2);
        spawnSparks(CW / 2, 380, '#f97316', 16, 150);
        g.banner = '¡AVERÍA (25% SIN LLAVE)! ABRE MOCHILA O GOLPEA';
        return;
      } else if (g.wrenches > 0 && Math.random() < 0.10) {
        g.wrenches -= 1;
        g.banner = 'LLAVE EVITÓ AVERÍA (-1 LLAVE)';
      }

      const heatAdd = 14 + (g.boss?.curseName === 'HORNO MALDITO' ? 5 : 0);
      g.heat = Math.min(100, g.heat + heatAdd);
      if (g.heat >= 100) {
        sfx.explode();
        shake(14, 0.45);
        die('LA MÁQUINA 777 EXPLOTÓ POR SOBRECALENTAMIENTO');
        return;
      }

      sfx.spinStart();
      g.isSpinning = true;
      g.totalSpins += 1;
      g.spinsToBoss += 1;

      const bias = g.darkRoute ? 0.35 : 0;
      g.nextGrid = Array.from({ length: 4 }, () => [pickSymbol(bias), pickSymbol(bias), pickSymbol(bias)]);
      g.colSpinTimer = [...g.colSpinDur];
      g.colScrollPx = [0, 0, 0, 0];
      g.colScrollStep = [0, 0, 0, 0];
    };

    const startFresh = () => {
      g.level = 1;
      g.spinsToBoss = 0;
      g.totalSpins = 0;
      g.bossesDefeated = 0;
      g.score = 0;
      g.hp = BASE_PLAYER_HP;
      g.maxHp = BASE_PLAYER_HP;
      g.shield = 0;
      g.counterBarrier = 0;
      g.wrenches = 1;
      g.heat = 0;
      g.jamTimer = 0;
      g.backpack = getStarterBackpack();
      g.lastItemInfo = 'Toca un objeto de tu mochila para usarlo.';
      g.comboCount = 0;
      g.comboBank = 0;
      g.comboTimer = 0;
      g.angelSeen = false;
      g.darkRoute = false;
      g.darkMult = 1.0;
      g.darkBleedTimer = 0;
      g.pacifistIntact = true;
      g.pacifistBroken = false;
      g.reflexUnlocked = false;
      g.inBoss = false;
      g.boss = null;
      g.activeSignal = null;
      g.tab = 'ROULETTE';
      g.isSpinning = false;
      g.isPaused = false;
      g.confirmReset = 0;
      g.banner = 'CASINO 1/100 · JEFE EN 15 TIRADAS';
      g.screen = 'PLAYING';
      saveGame();
    };

    const resumeSaved = () => {
      if (!savedObj) return;
      const s = savedObj;
      g.level = Number(s.level) || 1;
      g.spinsToBoss = Number(s.spinsToBoss) || 0;
      g.totalSpins = Number(s.totalSpins) || 0;
      g.bossesDefeated = Number(s.bossesDefeated) || 0;
      g.score = Number(s.score) || 0;
      g.hp = Number(s.hp) || BASE_PLAYER_HP;
      g.maxHp = Number(s.maxHp) || BASE_PLAYER_HP;
      g.shield = Number(s.shield) || 0;
      g.counterBarrier = Number(s.counterBarrier) || 0;
      g.wrenches = Number(s.wrenches) || 0;
      g.heat = Number(s.heat) || 0;
      g.backpack = Array.isArray(s.backpack) ? (s.backpack as BackpackStack[]) : getStarterBackpack();
      g.angelSeen = Boolean(s.angelSeen);
      g.darkRoute = Boolean(s.darkRoute);
      g.darkMult = Number(s.darkMult) || 1.0;
      g.pacifistIntact = Boolean(s.pacifistIntact);
      g.pacifistBroken = Boolean(s.pacifistBroken);
      g.reflexUnlocked = Boolean(s.reflexUnlocked);
      g.inBoss = Boolean(s.inBoss);
      g.boss = (s.boss as BossState) || null;
      g.screen = 'PLAYING';
      g.banner = 'PACTO REANUDADO';
    };

    // --- Perfectly Centered Symmetric Pixel Icons (36x36 centered at cx, cy) ---
    const drawReelIcon = (icon: string, cx: number, cy: number, scale = 1) => {
      const sz = Math.round(36 * scale);
      const half = Math.round(sz / 2);
      const x = Math.round(cx - half);
      const y = Math.round(cy - half);
      const u = sz / 12; // 3px unit at scale 1

      ctx.save();
      if (icon.startsWith('num')) {
        const num = icon.replace('num', '');
        ctx.fillStyle = '#09070d';
        ctx.fillRect(x + u, y + u, sz - 2 * u, sz - 2 * u);
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + u, y + u, sz - 2 * u, sz - 2 * u);
        ctx.font = `bold ${Math.round(14 * scale)}px "Courier New", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fde047';
        ctx.fillText(num, Math.round(cx), Math.round(cy + 1));
      } else if (icon === 'apple') {
        ctx.fillStyle = '#22c55e'; ctx.fillRect(x + 5 * u, y + 1 * u, 3 * u, 2 * u);
        ctx.fillStyle = '#000000'; ctx.fillRect(x + 2 * u, y + 3 * u, 8 * u, 8 * u);
        ctx.fillStyle = '#e11d48'; ctx.fillRect(x + 3 * u, y + 4 * u, 6 * u, 6 * u);
        ctx.fillStyle = '#fda4af'; ctx.fillRect(x + 4 * u, y + 5 * u, 2 * u, 2 * u);
      } else if (icon === 'melon') {
        ctx.fillStyle = '#16a34a'; ctx.fillRect(x + 1 * u, y + 3.5 * u, 10 * u, 5 * u);
        ctx.fillStyle = '#ef4444'; ctx.fillRect(x + 2 * u, y + 3.5 * u, 8 * u, 3 * u);
        ctx.fillStyle = '#000000'; ctx.fillRect(x + 4 * u, y + 4.5 * u, u, u); ctx.fillRect(x + 7 * u, y + 4.5 * u, u, u);
      } else if (icon === 'drop') {
        ctx.fillStyle = '#0284c7'; ctx.fillRect(x + 3 * u, y + 2 * u, 6 * u, 8 * u);
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(x + 4 * u, y + 3 * u, 4 * u, 6 * u);
        ctx.fillStyle = '#e0f2fe'; ctx.fillRect(x + 5 * u, y + 4 * u, 2 * u, 2 * u);
      } else if (icon === 'spike') {
        ctx.fillStyle = '#e11d48'; ctx.fillRect(x + 2 * u, y + 2 * u, 8 * u, 8 * u);
        ctx.fillStyle = '#09070d'; ctx.fillRect(x + 4 * u, y + 4 * u, 4 * u, 4 * u);
        ctx.fillStyle = '#fbbf24'; ctx.fillRect(x + 5 * u, y + 5 * u, 2 * u, 2 * u);
      } else if (icon === 'sword') {
        ctx.fillStyle = '#94a3b8'; ctx.fillRect(x + 6 * u, y + 2 * u, 4 * u, 4 * u);
        ctx.fillRect(x + 4 * u, y + 4 * u, 4 * u, 4 * u);
        ctx.fillStyle = '#78350f'; ctx.fillRect(x + 2 * u, y + 7 * u, 3 * u, 3 * u);
      } else if (icon === 'arrow') {
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(x + 2 * u, y + 5 * u, 6 * u, 2 * u);
        ctx.fillRect(x + 7 * u, y + 3 * u, 3 * u, 6 * u);
      } else if (icon === 'jester') {
        ctx.fillStyle = '#e11d48'; ctx.fillRect(x + 2 * u, y + 2 * u, 4 * u, 4 * u);
        ctx.fillStyle = '#0284c7'; ctx.fillRect(x + 6 * u, y + 2 * u, 4 * u, 4 * u);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(x + 3 * u, y + 6 * u, 6 * u, 4 * u);
        ctx.fillStyle = '#000000'; ctx.fillRect(x + 4 * u, y + 7 * u, u, u); ctx.fillRect(x + 7 * u, y + 7 * u, u, u);
      } else if (icon === 'dice') {
        ctx.fillStyle = '#000000'; ctx.fillRect(x + 2 * u, y + 2 * u, 8 * u, 8 * u);
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(x + 3 * u, y + 3 * u, 6 * u, 6 * u);
        ctx.fillStyle = '#000000';
        ctx.fillRect(x + 4 * u, y + 4 * u, u, u); ctx.fillRect(x + 7 * u, y + 4 * u, u, u);
        ctx.fillRect(x + 4 * u, y + 7 * u, u, u); ctx.fillRect(x + 7 * u, y + 7 * u, u, u);
      } else if (icon === 'martini') {
        ctx.fillStyle = '#c084fc'; ctx.fillRect(x + 2 * u, y + 3 * u, 8 * u, 3 * u);
        ctx.fillRect(x + 5 * u, y + 6 * u, 2 * u, 3 * u);
        ctx.fillRect(x + 4 * u, y + 9 * u, 4 * u, u);
        ctx.fillStyle = '#22c55e'; ctx.fillRect(x + 5 * u, y + 4 * u, 2 * u, u);
      } else if (icon === 'smile') {
        ctx.fillStyle = '#f43f5e'; ctx.fillRect(x + 2 * u, y + 2 * u, 8 * u, 8 * u);
        ctx.fillStyle = '#000000'; ctx.fillRect(x + 4 * u, y + 4 * u, u, 2 * u); ctx.fillRect(x + 7 * u, y + 4 * u, u, 2 * u);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 4 * u, y + 7 * u, 4 * u, 2 * u);
      } else if (icon === 'wrench') {
        ctx.fillStyle = '#475569'; ctx.fillRect(x + 5 * u, y + 4 * u, 2 * u, 6 * u);
        ctx.fillStyle = '#fbbf24'; ctx.fillRect(x + 3 * u, y + 2 * u, 6 * u, 3 * u);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(x + 5 * u, y + 2 * u, 2 * u, u);
      } else {
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(x + 3 * u, y + 2 * u, 6 * u, 8 * u);
        ctx.fillStyle = '#e0f2fe'; ctx.fillRect(x + 4 * u, y + 4 * u, 4 * u, 4 * u);
      }
      ctx.restore();
    };

    const drawText = (t: string, x: number, y: number, c: string, sz = 11, al: CanvasTextAlign = 'left') => {
      ctx.font = `bold ${sz}px "Courier New", monospace`;
      ctx.textAlign = al;
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#000000';
      ctx.fillText(t, Math.round(x) + 1, Math.round(y) + 1);
      ctx.fillStyle = c;
      ctx.fillText(t, Math.round(x), Math.round(y));
    };

    let hitBoxes: HitBox[] = [];
    const btn = (x: number, y: number, w: number, h: number, onClick: () => void) => {
      hitBoxes.push({ x, y, w, h, onClick });
    };

    let rafId = 0;
    let lastTs = performance.now();

    const update = (dt: number) => {
      g.time += dt;
      if (g.shakeTimer > 0) { g.shakeTimer = Math.max(0, g.shakeTimer - dt); if (g.shakeTimer === 0) g.shakeMag = 0; }
      if (g.playerFlash > 0) g.playerFlash = Math.max(0, g.playerFlash - dt);
      if (g.confirmReset > 0) g.confirmReset = Math.max(0, g.confirmReset - dt);
      if (g.dodgeCd > 0) g.dodgeCd = Math.max(0, g.dodgeCd - dt);
      if (g.parryCd > 0) g.parryCd = Math.max(0, g.parryCd - dt);
      if (g.dodgeActive > 0) g.dodgeActive = Math.max(0, g.dodgeActive - dt);
      if (g.parryActive > 0) g.parryActive = Math.max(0, g.parryActive - dt);

      for (let i = g.particles.length - 1; i >= 0; i--) {
        const p = g.particles[i];
        p.vy += p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
        if (p.life <= 0) g.particles.splice(i, 1);
      }
      for (let i = g.floats.length - 1; i >= 0; i--) {
        const f = g.floats[i];
        f.y += f.vy * dt; f.vy += 80 * dt; f.life -= dt;
        if (f.life <= 0) g.floats.splice(i, 1);
      }

      if (g.hitstop > 0) { g.hitstop = Math.max(0, g.hitstop - dt); return; }
      if (g.screen !== 'PLAYING' || g.isPaused) return;

      // Projectiles flying into Boss
      for (let i = g.projectiles.length - 1; i >= 0; i--) {
        const pr = g.projectiles[i];
        pr.progress += pr.speed * dt;
        const cx = pr.x + (pr.tx - pr.x) * Math.min(1, pr.progress);
        const cy = pr.y + (pr.ty - pr.y) * Math.min(1, pr.progress);
        if (Math.random() < 0.7) {
          g.particles.push({ x: cx, y: cy, vx: 0, vy: 0, size: 3, color: pr.color, life: 0.14, maxLife: 0.14, grav: 0 });
        }
        if (pr.progress >= 1) {
          g.projectiles.splice(i, 1);
          if (pr.dmg > 0) applyBossDamage(pr.dmg, pr.label, false);
        }
      }

      // Passive Heat Cooling (cools MUCH faster when Mochila is open!)
      const coolRate = g.tab === 'BACKPACK' ? 15 : 4.2;
      if (!g.isSpinning && g.heat > 0) g.heat = Math.max(0, g.heat - coolRate * dt);
      if (g.jamTimer > 0) g.jamTimer = Math.max(0, g.jamTimer - dt);

      if (g.darkRoute) {
        g.darkMult = Math.min(3.5, g.darkMult + dt * 0.025);
        g.darkBleedTimer += dt;
        if (g.darkBleedTimer >= 3.8) {
          g.darkBleedTimer = 0;
          g.hp = Math.max(1, g.hp - Math.round(2 * g.darkMult));
        }
      }

      if (g.comboCount > 0 && g.comboTimer > 0) {
        g.comboTimer -= dt;
        if (g.comboTimer <= 0) cashOutCombo(false);
      }

      // Smooth Reel Column Animation (aligned with rowH = 70!)
      if (g.isSpinning) {
        let allDone = true;
        for (let c = 0; c < 4; c++) {
          if (g.colSpinTimer[c] > 0) {
            g.colSpinTimer[c] = Math.max(0, g.colSpinTimer[c] - dt);
            const prog = 1 - g.colSpinTimer[c] / g.colSpinDur[c];
            const speed = 960 * (1 - prog * 0.58);
            g.colScrollPx[c] += speed * dt;
            while (g.colScrollPx[c] >= 70) {
              g.colScrollPx[c] -= 70;
              g.colScrollStep[c] += 1;
            }
            if (g.colSpinTimer[c] === 0) {
              sfx.reelStop(c);
              g.grid[c] = [...g.nextGrid[c]];
              g.colScrollPx[c] = 0;
            } else {
              allDone = false;
            }
          }
        }
        if (allDone) resolveSpinGrid();
      }

      // Boss-only Combat: Attacks & Signals ONLY occur when a Boss fight is active
      if (g.inBoss && g.boss && g.boss.hp > 0) {
        const b = g.boss;
        if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);
        if (b.lunge > 0) b.lunge = Math.max(0, b.lunge - dt * 4.5);
        if (b.curseTimer > 0) {
          b.curseTimer -= dt;
          if (b.curseTimer <= 0) b.curseName = null;
        }
        if (g.pacifistIntact && b.hp >= Math.ceil(b.maxHp * 0.75)) {
          b.noDmgTimer = Math.min(15, (b.noDmgTimer || 0) + dt);
        }

        if (g.activeSignal && !g.activeSignal.resolved) {
          g.activeSignal.timer -= dt;
          if (g.activeSignal.timer <= 0) {
            const sig = g.activeSignal;
            g.activeSignal = null;
            b.lunge = 1;
            takeDamage(sig.dmg, sig.mode);
          }
        } else {
          b.attackTimer += dt;
          if (b.attackTimer >= b.nextAttackDelay) {
            b.attackTimer = 0;
            const p2Mult = b.phase2 ? 0.78 : 1.0;
            const baseInt = g.reflexUnlocked ? 2.7 : 3.3;
            b.nextAttackDelay = Math.max(1.55, (baseInt - b.tier * 0.08) * p2Mult * (0.85 + Math.random() * 0.35));

            const modes: AttackMode[] = ['MAGIA DE PACTO', 'MANO A MANO', 'PATRÓN CAÓTICO'];
            const mode = modes[Math.floor(Math.random() * modes.length)];
            const sides: FlashSide[] = mode === 'MANO A MANO' ? ['CENTER', 'LEFT', 'RIGHT'] : ['LEFT', 'RIGHT'];
            const side = sides[Math.floor(Math.random() * sides.length)];

            if (mode === 'MAGIA DE PACTO') {
              b.curseName = Math.random() < 0.5 ? 'HORNO MALDITO' : 'SANGRE DE PACTO';
              b.curseTimer = 4.5;
            }

            const reactMs = b.phase2 ? 0.62 : 0.85;
            g.activeSignal = {
              side,
              mode,
              dmg: Math.round(b.baseDmg * (b.phase2 ? 1.35 : 1.0)),
              timer: reactMs,
              maxTimer: reactMs,
              resolved: false,
            };
            sfx.alertBeep();
          }
        }
      }
    };

    const render = () => {
      hitBoxes = [];
      ctx.imageSmoothingEnabled = false;
      ctx.save();

      if (g.shakeTimer > 0 && g.shakeMag > 0) {
        ctx.translate(Math.round((Math.random() - 0.5) * 2 * g.shakeMag), Math.round((Math.random() - 0.5) * 2 * g.shakeMag));
      }

      ctx.fillStyle = '#09070d';
      ctx.fillRect(0, 0, CW, CH);

      if (g.screen === 'CONTRACT') {
        ctx.fillStyle = '#140c18';
        ctx.fillRect(10, 10, CW - 20, CH - 20);
        drawText(`RÉCORD CASINO ${g.records.bestLevel}/100 · ${g.records.bestScore}P`, 18, 18, '#fbbf24', 10);

        ctx.fillStyle = '#f5efe6';
        ctx.fillRect(24, 68, CW - 48, 456);
        ctx.strokeStyle = '#e11d48';
        ctx.lineWidth = 4;
        ctx.strokeRect(24, 68, CW - 48, 456);

        drawText('PACTO DEL DIABLO · 100 CASINOS', 36, 78, '#be123c', 10);
        drawText('LAST SPIN:', 36, 98, '#0b090e', 22);
        drawText('SURVIVE TO BET', 36, 124, '#0b090e', 16);
        if (logoReady) {
          ctx.drawImage(logoImg, 256, 78, 66, 66);
          ctx.strokeStyle = '#000000';
          ctx.lineWidth = 3;
          ctx.strokeRect(256, 78, 66, 66);
        }
        drawText('O LEES EL JUEGO O EL JUEGO TE LEE A TI', 36, 152, '#be123c', 9);

        ctx.fillStyle = '#140e1a';
        ctx.fillRect(34, 168, CW - 68, 2);

        drawText('· 100 casinos · Jefe cada 15 tiradas', 36, 182, '#1f1629', 10);
        drawText('· Jefes 1070+ HP (x2) sin piedad', 36, 200, '#1f1629', 10);
        drawText('· Objetos ganados van a tu MOCHILA', 36, 218, '#1f1629', 10);
        drawText('· Sin Llave: 25% riesgo · 100% Calor = MUERTE', 36, 236, '#be123c', 10);
        drawText('· Ángel en Casino 50 (Parry y Esquive)', 36, 254, '#1f1629', 10);

        ctx.fillStyle = '#be123c';
        ctx.fillRect(44, 326, CW - 88, 66);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.strokeRect(44, 326, CW - 88, 66);
        drawText('ESTAMPAR HUELLA Y APOSTAR', CW / 2, 344, '#ffffff', 12, 'center');
        drawText('[TOCA O ESPACIO]', CW / 2, 364, '#fecdd3', 10, 'center');
        btn(44, 326, CW - 88, 66, () => { sfx.hit(); startFresh(); });

        if (g.hasSave && savedObj) {
          ctx.fillStyle = '#231b2b';
          ctx.fillRect(44, 408, CW - 88, 38);
          drawText('CONTINUAR PARTIDA GUARDADA', CW / 2, 421, '#fbbf24', 11, 'center');
          btn(44, 408, CW - 88, 38, resumeSaved);
        }

        drawText('SIN REDES DE SEGURIDAD.', 36, 488, '#7c6f89', 9);
        drawText('SOBREVIVE', 324, 496, '#be123c', 11, 'right');
      } else if (g.screen === 'ANGEL_EVENT') {
        ctx.fillStyle = '#0f0c18';
        ctx.fillRect(0, 0, CW, CH);
        ctx.fillStyle = 'rgba(253, 224, 71, 0.14)';
        ctx.fillRect(90, 0, 180, 260);

        ctx.fillStyle = '#fef08a'; ctx.fillRect(156, 42, 48, 10);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(108, 68, 44, 60);
        ctx.fillRect(208, 68, 44, 60);
        ctx.fillRect(154, 64, 52, 86);
        ctx.fillStyle = '#fbbf24'; ctx.fillRect(166, 86, 28, 36);

        drawText('EL ENVIADO DEL UNIVERSO', CW / 2, 174, '#fde047', 14, 'center');
        drawText(`CASINO ${g.level}/100 · DETÉN LA MASACRE`, CW / 2, 194, '#f5efe6', 10, 'center');

        ctx.fillStyle = '#1e293b';
        ctx.fillRect(22, 232, CW - 44, 88);
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.strokeRect(22, 232, CW - 44, 88);
        drawText('1. FIRMAR CONTRATO DE REDENCIÓN', 32, 242, '#38bdf8', 11);
        drawText('Abandona el vicio y la ludopatía.', 32, 260, '#f5efe6', 10);
        drawText('Cortas con todo lo malo y terminas.', 32, 276, '#a89bb5', 10);
        btn(22, 232, CW - 44, 88, () => {
          g.ending = 'REDEMPTION';
          g.records.wins += 1;
          g.records.bestLevel = Math.max(g.records.bestLevel, g.level);
          saveRecords(g.records);
          clearSave();
          g.screen = 'ENDING';
        });

        ctx.fillStyle = '#3b0a14';
        ctx.fillRect(22, 336, CW - 44, 106);
        ctx.strokeStyle = '#e11d48'; ctx.lineWidth = 2; ctx.strokeRect(22, 336, CW - 44, 106);
        drawText('2. RASGAR CONTRATO Y MATAR AL ÁNGEL', 32, 346, '#ff2a4b', 11);
        drawText('Diablo sube dificultad hasta x3.5.', 32, 364, '#fda4af', 10);
        drawText('DESBLOQUEA PARRY Y ESQUIVE,', 32, 380, '#fde047', 10);
        drawText('más fuerza y sangrado si tardas.', 32, 396, '#fda4af', 10);
        btn(22, 336, CW - 44, 106, () => {
          sfx.comboBoom();
          shake(12, 0.4);
          g.darkRoute = true;
          g.darkMult = 1.8;
          g.reflexUnlocked = true; // Unlocked ONLY after the Angel Event!
          g.screen = 'PLAYING';
          g.banner = '¡PARRY Y ESQUIVE DESBLOQUEADOS!';
          saveGame();
        });

        ctx.fillStyle = g.pacifistIntact ? '#064e3b' : '#1a1116';
        ctx.fillRect(22, 458, CW - 44, 100);
        ctx.strokeStyle = g.pacifistIntact ? '#22c55e' : '#4c0519'; ctx.lineWidth = 2; ctx.strokeRect(22, 458, CW - 44, 100);
        drawText('3. IRSE EN PAZ (RUTA PACIFISTA)', 32, 468, g.pacifistIntact ? '#22c55e' : '#7f1d1d', 11);
        if (g.pacifistIntact) {
          drawText('No bajaste ningún jefe del 75% HP.', 32, 486, '#f5efe6', 10);
          drawText('Te vas débil ("a como vienes te vas").', 32, 502, '#a7f3d0', 10);
          btn(22, 458, CW - 44, 100, () => {
            g.ending = 'PACIFIST';
            g.records.wins += 1;
            saveRecords(g.records);
            clearSave();
            g.screen = 'ENDING';
          });
        } else {
          drawText('BLOQUEADO: bajaste a un jefe del 75%.', 32, 488, '#fb7185', 10);
          drawText('Los jefes saben que eres traicionero.', 32, 504, '#fda4af', 10);
        }
      } else if (g.screen === 'ENDING' || g.screen === 'YOU_DIED') {
        const isDead = g.screen === 'YOU_DIED';
        ctx.fillStyle = isDead ? '#120509' : '#0c1018';
        ctx.fillRect(0, 0, CW, CH);

        const title = isDead
          ? 'YOU DIED'
          : g.ending === 'REDEMPTION' ? 'CONTRATO FIRMADO'
            : g.ending === 'PACIFIST' ? 'SALIDA PACIFISTA'
              : 'REINO OSCURO (CASINO 100)';
        const col = isDead ? '#e11d48' : g.ending === 'REDEMPTION' ? '#38bdf8' : g.ending === 'PACIFIST' ? '#22c55e' : '#fbbf24';
        drawText(title, CW / 2, 110, col, 20, 'center');

        const sub = isDead
          ? g.deathReason
          : g.ending === 'REDEMPTION' ? 'Dejaste el vicio y cortaste el pacto.'
            : g.ending === 'PACIFIST' ? 'A como vienes te vas: débil pero limpio.'
              : 'Dominaste los 100 casinos del Infierno.';
        drawText(sub, CW / 2, 150, '#f5efe6', 10, 'center');

        ctx.fillStyle = '#16111c';
        ctx.fillRect(30, 200, CW - 60, 160);
        ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.strokeRect(30, 200, CW - 60, 160);
        drawText(`CASINO ALCANZADO: ${g.level} / 100`, 46, 220, '#fbbf24', 12);
        drawText(`PUNTUACIÓN: ${g.score}`, 46, 248, '#f5efe6', 12);
        drawText(`JEFES VENCIDOS: ${g.bossesDefeated}`, 46, 276, '#f5efe6', 12);
        drawText(`TIRADAS TOTALES: ${g.totalSpins}`, 46, 304, '#a89bb5', 11);
        drawText(`RUTA: ${g.darkRoute ? 'OSCURA x3.5' : g.pacifistIntact ? 'PACIFISTA' : 'TRAIDOR'}`, 46, 328, col, 11);

        ctx.fillStyle = '#be123c';
        ctx.fillRect(36, 420, CW - 72, 52);
        ctx.strokeStyle = '#000000'; ctx.lineWidth = 3; ctx.strokeRect(36, 420, CW - 72, 52);
        drawText('NUEVA PARTIDA', CW / 2, 438, '#ffffff', 14, 'center');
        btn(36, 420, CW - 72, 52, () => { g.screen = 'CONTRACT'; });
      } else {
        // ==========================================================
        // TOP HUD (y: 0..54)
        // ==========================================================
        ctx.fillStyle = '#16111c';
        ctx.fillRect(0, 0, CW, 54);
        ctx.fillStyle = '#463854';
        ctx.fillRect(0, 52, CW, 2);

        drawText(`CASINO ${g.level}/100`, 8, 6, '#fbbf24', 10);
        const pactTag = g.darkRoute ? `OSCURO x${g.darkMult.toFixed(1)}` : g.pacifistIntact ? 'PACIFISTA' : 'TRAIDOR';
        const pactCol = g.darkRoute ? '#ff2a4b' : g.pacifistIntact ? '#22c55e' : '#fb7185';
        drawText(pactTag, 96, 6, pactCol, 10);

        ctx.fillStyle = '#231b2b'; ctx.fillRect(216, 4, 34, 18);
        drawText(sfx.muted ? 'OFF' : 'SFX', 233, 8, '#a89bb5', 9, 'center');
        btn(216, 4, 34, 18, () => { sfx.muted = !sfx.muted; });

        ctx.fillStyle = g.confirmReset > 0 ? '#be123c' : '#231b2b';
        ctx.fillRect(254, 4, 56, 18);
        drawText(g.confirmReset > 0 ? '¿SEGURO?' : 'REINIC.', 282, 8, '#fda4af', 9, 'center');
        btn(254, 4, 56, 18, () => { if (g.confirmReset > 0) startFresh(); else g.confirmReset = 2.5; });

        ctx.fillStyle = '#fbbf24'; ctx.fillRect(314, 4, 38, 18);
        drawText('[II]', 333, 8, '#0b090e', 10, 'center');
        btn(314, 4, 38, 18, () => { g.isPaused = !g.isPaused; });

        const hpP = Math.max(0, g.hp / Math.max(1, g.maxHp));
        ctx.fillStyle = '#0b090e'; ctx.fillRect(8, 28, 84, 16);
        ctx.fillStyle = hpP <= 0.3 ? '#e11d48' : '#22c55e';
        ctx.fillRect(9, 29, Math.round(82 * hpP), 14);
        drawText(`${g.hp}/${g.maxHp}`, 50, 31, '#ffffff', 9, 'center');

        drawText(`E:${g.shield}`, 98, 31, '#38bdf8', 10);
        drawText(`LL:${g.wrenches}`, 144, 31, g.wrenches > 0 ? '#fbbf24' : '#ef4444', 10);
        drawText(g.inBoss ? 'JEFE!' : `${g.spinsToBoss}/${SPINS_PER_BOSS}`, 196, 31, '#f5efe6', 10);

        const heatPct = Math.min(1, g.heat / 100);
        ctx.fillStyle = '#0b090e'; ctx.fillRect(248, 28, 104, 16);
        ctx.fillStyle = g.heat >= 80 ? '#ff1e42' : g.heat >= 50 ? '#f97316' : '#38bdf8';
        ctx.fillRect(249, 29, Math.round(102 * heatPct), 14);
        drawText(`CALOR ${Math.round(g.heat)}%`, 300, 31, '#ffffff', 9, 'center');

        // ==========================================================
        // UPPER COMBAT ARENA (y: 54..242)
        // ==========================================================
        ctx.fillStyle = g.playerFlash ? '#4c0519' : g.heat >= 85 ? '#26080d' : '#120c18';
        ctx.fillRect(0, 54, CW, 188);

        if (g.inBoss && g.boss) {
          const b = g.boss;
          const bob = Math.sin(g.time * (b.phase2 ? 8 : 4)) * 4;
          const by = Math.round(126 + bob + b.lunge * 26);
          const bx = CW / 2;

          if (b.phase2) {
            ctx.fillStyle = Math.sin(g.time * 22) > 0 ? '#ff1e42' : '#f97316';
            ctx.fillRect(bx - 36, by - 30, 72, 60);
          }

          const hit = b.hitFlash > 0;
          ctx.fillStyle = hit ? '#ffffff' : b.phase2 ? '#e11d48' : '#7f1d1d';
          ctx.fillRect(bx - 30, by - 26, 60, 52);
          ctx.fillStyle = hit ? '#ffffff' : '#fbbf24';
          ctx.fillRect(bx - 16, by - 12, 10, 10);
          ctx.fillRect(bx + 6, by - 12, 10, 10);
          ctx.fillStyle = '#000000';
          ctx.fillRect(bx - 14, by + 6, 28, 6);

          drawText(b.name, CW / 2, 60, '#fb7185', 12, 'center');
          if (b.curseName) drawText(`MALDICIÓN: ${b.curseName}`, CW / 2, 74, '#c084fc', 9, 'center');

          const bp = Math.max(0, b.hp / b.maxHp);
          ctx.fillStyle = '#0b090e'; ctx.fillRect(36, 86, CW - 72, 14);
          ctx.fillStyle = b.phase2 ? '#ff1e42' : '#e11d48';
          ctx.fillRect(38, 88, Math.round((CW - 76) * bp), 10);
          ctx.fillStyle = '#22c55e';
          ctx.fillRect(38 + Math.round((CW - 76) * 0.75), 85, 2, 16);
          drawText(`${b.hp} / ${b.maxHp}`, CW / 2, 88, '#ffffff', 9, 'center');
          if (g.pacifistIntact) {
            const tPac = (b.noDmgTimer || 0).toFixed(1);
            drawText(
              (b.noDmgTimer || 0) >= 15 ? 'PACIFISTA LISTO (15.0s SIN DAÑO)' : `PACIFISTA: ${tPac}s / 15.0s SIN DAÑO`,
              CW / 2,
              164,
              '#22c55e',
              9,
              'center',
            );
          }
        } else {
          drawText('CASINO MALDITO', CW / 2, 70, '#a89bb5', 10, 'center');
          drawText(`JEFE EN ${SPINS_PER_BOSS - g.spinsToBoss} TIRADAS`, CW / 2, 90, '#fbbf24', 14, 'center');
          drawText(`PUNTOS: ${g.score}`, CW / 2, 114, '#f5efe6', 12, 'center');
          if (g.counterBarrier > 0) drawText(`BARRERA REFLEJO: ${g.counterBarrier}`, CW / 2, 134, '#f472b6', 10, 'center');
          if (g.wrenches <= 0) drawText('¡SIN LLAVE: 25% RIESGO AVERÍA!', CW / 2, 152, '#f97316', 10, 'center');
        }

        // Combo Accumulation Bar
        ctx.fillStyle = '#0b090e';
        ctx.fillRect(14, 184, CW - 28, 30);
        ctx.strokeStyle = g.comboCount > 0 ? '#fbbf24' : '#33283d';
        ctx.lineWidth = 2;
        ctx.strokeRect(14, 184, CW - 28, 30);
        if (g.comboCount > 0) {
          ctx.fillStyle = '#d97706';
          ctx.fillRect(16, 208, Math.round((CW - 32) * Math.max(0, g.comboTimer / COMBO_DECAY_SEC)), 4);
          drawText(`COMBO ${g.comboCount}x · ${g.comboBank} DMG`, 24, 191, '#fde047', 11);
          ctx.fillStyle = '#e11d48';
          ctx.fillRect(272, 185, 72, 26);
          drawText('COBRAR', 308, 193, '#ffffff', 10, 'center');
          btn(270, 184, 76, 30, () => cashOutCombo(false));
        } else {
          drawText('COMBO: 0x · GIRA O USA MOCHILA', CW / 2, 193, '#6d5d7e', 10, 'center');
        }

        drawText(g.banner.slice(0, 46), CW / 2, 222, '#f5efe6', 9, 'center');

        // Instant Side-Flash Signal (!) with Visible Countdown
        if (g.activeSignal && !g.activeSignal.resolved) {
          const s = g.activeSignal;
          const pct = Math.max(0, s.timer / Math.max(0.01, s.maxTimer));
          if (s.side === 'LEFT') {
            ctx.fillStyle = '#ff1e42'; ctx.fillRect(0, 54, 28, 188);
            ctx.fillStyle = '#fde047'; ctx.fillRect(2, 54 + Math.round(188 * (1 - pct)), 4, Math.round(188 * pct));
            drawText('!', 15, 130, '#ffffff', 28, 'center');
          } else if (s.side === 'RIGHT') {
            ctx.fillStyle = '#ff1e42'; ctx.fillRect(CW - 28, 54, 28, 188);
            ctx.fillStyle = '#fde047'; ctx.fillRect(CW - 6, 54 + Math.round(188 * (1 - pct)), 4, Math.round(188 * pct));
            drawText('!', CW - 15, 130, '#ffffff', 28, 'center');
          } else {
            ctx.strokeStyle = '#ff1e42'; ctx.lineWidth = 6; ctx.strokeRect(4, 56, CW - 8, 184);
            ctx.fillStyle = '#fde047'; ctx.fillRect(6, 58, Math.round((CW - 12) * pct), 4);
            drawText(g.reflexUnlocked ? '!! PARRY !!' : '!! IMPACTO !!', CW / 2, 152, '#fde047', 15, 'center');
          }
        }

        // ==========================================================
        // MIDDLE: TAB SWITCHER (777 RULETA vs MOCHILA) (y: 244..500)
        // ==========================================================
        ctx.fillStyle = '#1b1424';
        ctx.fillRect(0, 244, CW, 256);

        ctx.fillStyle = g.tab === 'ROULETTE' ? '#fbbf24' : '#231b2b';
        ctx.fillRect(14, 248, 160, 24);
        drawText('777 RULETA', 94, 255, g.tab === 'ROULETTE' ? '#0b090e' : '#f5efe6', 10, 'center');
        btn(14, 248, 160, 24, () => { g.tab = 'ROULETTE'; });

        const bagTotal = g.backpack.reduce((acc, b) => acc + b.qty, 0);
        const hotPulse = g.heat >= 75 && Math.sin(g.time * 12) > 0;
        ctx.fillStyle = g.tab === 'BACKPACK' ? '#38bdf8' : hotPulse ? '#be123c' : '#231b2b';
        ctx.fillRect(186, 248, 160, 24);
        drawText(`MOCHILA (${bagTotal})`, 266, 255, g.tab === 'BACKPACK' ? '#0b090e' : '#f5efe6', 10, 'center');
        btn(186, 248, 160, 24, () => { g.tab = 'BACKPACK'; });

        if (g.tab === 'ROULETTE') {
          // 4-COLUMN WHITE REEL GRID WITH PERFECTLY CENTERED ICONS!
          const gx = 16;
          const gy = 280;
          const gw = 328; // 4 cols * 82px
          const gh = 210; // 3 rows * 70px
          const colW = 82;
          const rowH = 70;

          ctx.save();
          ctx.beginPath();
          ctx.rect(gx, gy, gw, gh);
          ctx.clip();

          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(gx, gy, gw, gh);

          // Center Payline Band (row 1: y = gy+70 .. gy+140)
          ctx.fillStyle = 'rgba(251, 191, 36, 0.20)';
          ctx.fillRect(gx, gy + rowH, gw, rowH);

          for (let c = 0; c < 4; c++) {
            const cx = gx + c * colW + colW / 2; // exact horizontal center: +41
            const spinningCol = g.colSpinTimer[c] > 0;
            const offset = spinningCol ? g.colScrollPx[c] : 0;

            for (let r = -1; r <= 3; r++) {
              const sym = spinningCol
                ? REEL_SYMBOLS[(g.colScrollStep[c] - r + c * 4 + REEL_SYMBOLS.length * 10) % REEL_SYMBOLS.length]
                : g.grid[c][(r + 3) % 3];
              const cy = gy + rowH / 2 + r * rowH + offset; // exact vertical center: +35 + r*70
              drawReelIcon(sym.icon, cx, cy, 1.05);
            }
          }

          ctx.fillStyle = '#000000';
          for (let c = 1; c < 4; c++) {
            ctx.fillRect(gx + c * colW - 1, gy, 3, gh);
          }

          ctx.restore();

          // Bold Outer Frame & Payline Arrows
          ctx.strokeStyle = '#000000';
          ctx.lineWidth = 4;
          ctx.strokeRect(gx, gy, gw, gh);

          ctx.fillStyle = '#e11d48';
          ctx.fillRect(gx - 6, gy + 101, 8, 8);
          ctx.fillRect(gx + gw - 2, gy + 101, 8, 8);

          if (g.jamTimer > 0) {
            ctx.fillStyle = 'rgba(234, 88, 12, 0.85)';
            ctx.fillRect(gx + 10, gy + 78, gw - 20, 54);
            drawText(`¡AVERÍA! ${g.jamTimer.toFixed(1)}s`, CW / 2, gy + 90, '#ffffff', 14, 'center');
            drawText('USA LLAVE EN MOCHILA O GOLPEA GIRAR', CW / 2, gy + 110, '#fde047', 9, 'center');
          }
        } else {
          // ==========================================================
          // MOCHILA (12-SLOT PIXEL INVENTORY GRID)
          // ==========================================================
          drawText('MOCHILA DE OBJETOS · ENFRÍA LA 777', CW / 2, 278, '#38bdf8', 9, 'center');

          const cols = 4;
          const cellW = 78;
          const cellH = 60;
          const startX = 18;
          const startY = 294;

          for (let idx = 0; idx < 12; idx++) {
            const col = idx % cols;
            const row = Math.floor(idx / cols);
            const sx = startX + col * (cellW + 4);
            const sy = startY + row * (cellH + 4);
            const stack = g.backpack[idx];
            const sym = stack ? SYMBOL_MAP[stack.symbolId] : null;

            ctx.fillStyle = sym ? '#120c18' : '#0b0810';
            ctx.fillRect(sx, sy, cellW, cellH);
            ctx.strokeStyle = sym ? '#5e4c70' : '#2a2035';
            ctx.lineWidth = 2;
            ctx.strokeRect(sx, sy, cellW, cellH);

            if (sym && stack) {
              drawReelIcon(sym.icon, sx + cellW / 2, sy + 20, 0.78);
              drawText(sym.name.slice(0, 8), sx + cellW / 2, sy + 39, '#f5efe6', 8, 'center');
              const tag =
                sym.cat === 'CURACION' ? `+${sym.val}HP`
                : sym.cat === 'DEFENSA' ? `+${sym.val}ESC`
                : sym.cat === 'FRIO' ? `-${sym.val}%`
                : sym.cat === 'LLAVE' ? '+1 LL'
                : sym.cat === 'CONTRAS' ? 'REFL'
                : `+${sym.val}D`;
              const tagCol =
                sym.cat === 'CURACION' ? '#22c55e'
                : sym.cat === 'DEFENSA' || sym.cat === 'FRIO' ? '#38bdf8'
                : sym.cat === 'LLAVE' ? '#fbbf24'
                : '#fb7185';
              drawText(tag, sx + cellW / 2, sy + 49, tagCol, 8, 'center');
              // Qty badge
              ctx.fillStyle = '#fbbf24';
              ctx.fillRect(sx + cellW - 20, sy + 2, 18, 12);
              drawText(`x${stack.qty}`, sx + cellW - 11, sy + 4, '#0b090e', 8, 'center');

              btn(sx, sy, cellW, cellH, () => useBackpackItem(sym.id));
            }
          }

          drawText(g.lastItemInfo.slice(0, 46), CW / 2, 488, '#fbbf24', 9, 'center');
        }

        // ==========================================================
        // BOTTOM DECK: PARRY & ESQUIVE LOCKED UNTIL ANGEL EVENT!
        // ==========================================================
        ctx.fillStyle = '#120c18';
        ctx.fillRect(0, 500, CW, 140);

        const canPacifistExit =
          g.inBoss &&
          g.boss &&
          g.pacifistIntact &&
          g.boss.hp >= Math.ceil(g.boss.maxHp * 0.75) &&
          (g.boss.noDmgTimer || 0) >= 15;

        if (g.reflexUnlocked) {
          // Unlocked ONLY after tearing the Angel's contract!
          ctx.fillStyle = g.dodgeCd > 0 ? '#1e293b' : '#0284c7';
          ctx.fillRect(14, 506, 98, 40);
          drawText('[A] ESQ IZQ', 63, 520, '#ffffff', 10, 'center');
          btn(14, 506, 98, 40, () => triggerDodge('LEFT'));

          ctx.fillStyle = g.parryCd > 0 ? '#2e1065' : '#e11d48';
          ctx.fillRect(120, 506, 120, 40);
          drawText('[E] PARRY', 180, 520, '#fde047', 11, 'center');
          btn(120, 506, 120, 40, triggerParry);

          ctx.fillStyle = g.dodgeCd > 0 ? '#1e293b' : '#0284c7';
          ctx.fillRect(248, 506, 98, 40);
          drawText('[D] ESQ DER', 297, 520, '#ffffff', 10, 'center');
          btn(248, 506, 98, 40, () => triggerDodge('RIGHT'));
        } else {
          // Before Angel Event: Parry/Dodge are NOT available!
          ctx.fillStyle = '#191321';
          ctx.fillRect(14, 508, CW - 28, 36);
          ctx.strokeStyle = '#33283d';
          ctx.lineWidth = 2;
          ctx.strokeRect(14, 508, CW - 28, 36);
          drawText('PARRY Y ESQUIVE: BLOQUEADOS HASTA EL ÁNGEL', CW / 2, 520, '#7c6f89', 9, 'center');
        }

        if (canPacifistExit) {
          ctx.fillStyle = '#16a34a';
          ctx.fillRect(14, 554, CW - 28, 72);
          ctx.strokeStyle = '#000000'; ctx.lineWidth = 4; ctx.strokeRect(14, 554, CW - 28, 72);
          drawText('RETIRARSE LIMPIO (PACIFISTA)', CW / 2, 574, '#ffffff', 13, 'center');
          drawText('O sigue girando para arriesgarte', CW / 2, 594, '#dcfce7', 10, 'center');
          btn(14, 554, CW - 28, 72, () => {
            sfx.cool();
            advanceCasino(true);
          });
        } else {
          const spinCol = g.jamTimer > 0 ? '#ea580c' : g.heat >= 85 ? '#be123c' : g.isSpinning ? '#1e293b' : '#0e7490';
          ctx.fillStyle = spinCol;
          ctx.fillRect(70, 556, 220, 68);
          ctx.strokeStyle = '#000000';
          ctx.lineWidth = 4;
          ctx.strokeRect(70, 556, 220, 68);
          ctx.strokeStyle = '#06b6d4';
          ctx.lineWidth = 2;
          ctx.strokeRect(74, 560, 212, 60);

          const gLabel = g.jamTimer > 0 ? '¡GOLPEA!' : g.heat >= 100 ? '¡EXPLOTA!' : g.tab === 'BACKPACK' ? 'IR A 777' : 'GIRAR';
          drawText(gLabel, CW / 2, 576, '#ffffff', 24, 'center');
          btn(70, 556, 220, 68, () => {
            if (g.tab === 'BACKPACK') g.tab = 'ROULETTE';
            else spin777();
          });
        }
      }

      // Projectiles
      for (const pr of g.projectiles) {
        const cx = pr.x + (pr.tx - pr.x) * Math.min(1, pr.progress);
        const cy = pr.y + (pr.ty - pr.y) * Math.min(1, pr.progress);
        ctx.fillStyle = pr.color;
        ctx.fillRect(Math.round(cx - 5), Math.round(cy - 5), 10, 10);
      }

      // Particles & Floating Texts
      for (const p of g.particles) {
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;
      for (const f of g.floats) {
        ctx.globalAlpha = Math.max(0, Math.min(1, f.life * 1.4));
        drawText(f.text, f.x, f.y, f.color, f.size, 'center');
      }
      ctx.globalAlpha = 1;

      if (g.isPaused) {
        ctx.fillStyle = 'rgba(9, 7, 13, 0.9)';
        ctx.fillRect(0, 54, CW, CH - 54);
        drawText('PAUSA', CW / 2, 210, '#fbbf24', 24, 'center');
        ctx.fillStyle = '#22c55e'; ctx.fillRect(70, 270, CW - 140, 44);
        drawText('REANUDAR', CW / 2, 285, '#0b090e', 14, 'center');
        btn(70, 270, CW - 140, 44, () => { g.isPaused = false; });

        ctx.fillStyle = '#be123c'; ctx.fillRect(70, 330, CW - 140, 40);
        drawText('VOLVER AL PACTO', CW / 2, 344, '#ffffff', 12, 'center');
        btn(70, 330, CW - 140, 40, () => { g.isPaused = false; g.screen = 'CONTRACT'; });
      }

      ctx.restore();
    };

    const loop = (now: number) => {
      try {
        const dt = Math.min(Math.max((now - lastTs) / 1000, 0), 0.05);
        lastTs = now;
        update(dt);
        render();
      } catch (e) {
        setErrMsg(`Error recuperado: ${String(e)}`);
        g.isSpinning = false;
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * CW;
      const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * CH;
      for (let i = hitBoxes.length - 1; i >= 0; i--) {
        const b = hitBoxes[i];
        if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
          b.onClick();
          break;
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (g.screen === 'CONTRACT' && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault(); sfx.hit(); startFresh();
      } else if (g.screen === 'PLAYING') {
        if (e.key === ' ') { e.preventDefault(); spin777(); }
        else if (g.reflexUnlocked && (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft')) triggerDodge('LEFT');
        else if (g.reflexUnlocked && (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight')) triggerDodge('RIGHT');
        else if (g.reflexUnlocked && (e.key === 'e' || e.key === 'E' || e.key === 'w' || e.key === 'W')) triggerParry();
        else if (e.key === 'c' || e.key === 'C') cashOutCombo(false);
        else if (e.key === 'Tab') { e.preventDefault(); g.tab = g.tab === 'ROULETTE' ? 'BACKPACK' : 'ROULETTE'; }
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <div className="min-h-[100dvh] w-full bg-[#050407] flex flex-col items-center justify-center p-0 sm:p-2 select-none overflow-hidden">
      {errMsg && (
        <div className="w-full max-w-[430px] bg-[#7f1d1d] text-white text-xs px-3 py-1 flex justify-between">
          <span className="truncate">{errMsg}</span>
          <button type="button" onClick={() => setErrMsg(null)} className="font-bold ml-2">[X]</button>
        </div>
      )}
      <canvas
        ref={canvasRef}
        width={CW}
        height={CH}
        className="w-full max-w-[430px] aspect-[9/16] max-h-[100dvh] sm:max-h-[95dvh] border-x-2 sm:border-4 border-[#463854] bg-[#09070d] pixelated touch-none cursor-pointer"
      />
    </div>
  );
}

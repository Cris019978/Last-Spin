import { BossState, CasinoDef, LineConfig, SlotItemDef } from '../types/game';

/**
 * Bloque inicial exacto de 25 elementos variados repartidos en las 5 categorías:
 * - Ataque (difícil/raro)
 * - Habilidad (difícil/raro, cara o cruz: si sale bien pega duro, si falla castiga)
 * - Defensa
 * - Contras
 * - Curación
 */
export const INITIAL_25_ITEMS: SlotItemDef[] = [
  // 1. ATAQUE (5 elementos — difíciles/raros)
  {
    id: 'atk_navaja',
    name: 'Navaja Oxidada',
    category: 'ATAQUE',
    rarity: 'RARO',
    weight: 3,
    iconKey: 'knife',
    description: 'Corte sucio: 20 daño al jefe o +25 pts.',
    damage: 20,
  },
  {
    id: 'atk_dardo',
    name: 'Dardo Tóxico',
    category: 'ATAQUE',
    rarity: 'RARO',
    weight: 2.5,
    iconKey: 'dart',
    description: 'Impacto rápido: 26 daño directo.',
    damage: 26,
  },
  {
    id: 'atk_ficha',
    name: 'Ficha Afilada',
    category: 'ATAQUE',
    rarity: 'RARO',
    weight: 2.2,
    iconKey: 'razor_chip',
    description: 'Borde de acero: 30 daño directo.',
    damage: 30,
  },
  {
    id: 'atk_puno',
    name: 'Puño de Hierro',
    category: 'ATAQUE',
    rarity: 'RARO',
    weight: 1.8,
    iconKey: 'knuckles',
    description: 'Golpe seco: 36 daño brutal.',
    damage: 36,
  },
  {
    id: 'atk_canon',
    name: 'Cañón 777',
    category: 'ATAQUE',
    rarity: 'RARO',
    weight: 1.2,
    iconKey: 'cannon',
    description: 'Artillería trucada: 48 daño masivo.',
    damage: 48,
  },

  // 2. HABILIDAD (5 elementos — difíciles/raros, a cara o cruz)
  {
    id: 'hab_moneda',
    name: 'Moneda Maldita',
    category: 'HABILIDAD',
    rarity: 'RARO',
    weight: 2.8,
    iconKey: 'cursed_coin',
    description: 'Cara: 54 daño · Cruz: pierdes 12 HP.',
    winDamage: 54,
    failSelfDamage: 12,
  },
  {
    id: 'hab_ruleta',
    name: 'Ruleta Rusa',
    category: 'HABILIDAD',
    rarity: 'RARO',
    weight: 2.0,
    iconKey: 'revolver',
    description: 'Cara: 74 daño · Cruz: pierdes 18 HP.',
    winDamage: 74,
    failSelfDamage: 18,
  },
  {
    id: 'hab_doble',
    name: 'Doble o Nada',
    category: 'HABILIDAD',
    rarity: 'RARO',
    weight: 2.4,
    iconKey: 'double_dice',
    description: 'Cara: 58 daño y +35 pts · Cruz: -14 HP.',
    winDamage: 58,
    winScore: 35,
    failSelfDamage: 14,
  },
  {
    id: 'hab_tahur',
    name: 'Corte del Tahúr',
    category: 'HABILIDAD',
    rarity: 'RARO',
    weight: 2.5,
    iconKey: 'ace_blade',
    description: 'Cara: 48 daño · Cruz: pierdes 10 HP.',
    winDamage: 48,
    failSelfDamage: 10,
  },
  {
    id: 'hab_pacto',
    name: 'Pacto Croupier',
    category: 'HABILIDAD',
    rarity: 'RARO',
    weight: 1.3,
    iconKey: 'skull_contract',
    description: 'Cara: 90 daño brutal · Cruz: -22 HP.',
    winDamage: 90,
    failSelfDamage: 22,
  },

  // 3. DEFENSA (5 elementos)
  {
    id: 'def_ficha',
    name: 'Ficha Blindada',
    category: 'DEFENSA',
    rarity: 'COMUN',
    weight: 7,
    iconKey: 'shield_chip',
    description: 'Otorga +12 de Escudo protector.',
    shield: 12,
  },
  {
    id: 'def_chaleco',
    name: 'Chaleco Fieltro',
    category: 'DEFENSA',
    rarity: 'COMUN',
    weight: 6.5,
    iconKey: 'vest',
    description: 'Otorga +16 de Escudo.',
    shield: 16,
  },
  {
    id: 'def_mesa',
    name: 'Mesa Volcada',
    category: 'DEFENSA',
    rarity: 'COMUN',
    weight: 5.5,
    iconKey: 'table_cover',
    description: 'Cobertura de casino: +20 Escudo.',
    shield: 20,
  },
  {
    id: 'def_dados',
    name: 'Muro de Dados',
    category: 'DEFENSA',
    rarity: 'COMUN',
    weight: 4.5,
    iconKey: 'dice_wall',
    description: 'Barrera sólida: +24 Escudo.',
    shield: 24,
  },
  {
    id: 'def_caja',
    name: 'Caja Fuerte',
    category: 'DEFENSA',
    rarity: 'COMUN',
    weight: 3.5,
    iconKey: 'safe_box',
    description: 'Blindaje pesado: +30 Escudo.',
    shield: 30,
  },

  // 4. CONTRAS (5 elementos)
  {
    id: 'ctr_espejo',
    name: 'Espejo Roto',
    category: 'CONTRAS',
    rarity: 'COMUN',
    weight: 5.5,
    iconKey: 'mirror',
    description: 'Bloquea 1 golpe y devuelve 22 daño.',
    counterDamage: 22,
  },
  {
    id: 'ctr_trampa',
    name: 'Trampa de Oso',
    category: 'CONTRAS',
    rarity: 'COMUN',
    weight: 5.0,
    iconKey: 'bear_trap',
    description: 'Bloquea 1 golpe y muerde por 28 daño.',
    counterDamage: 28,
  },
  {
    id: 'ctr_carta',
    name: 'Carta Marcada',
    category: 'CONTRAS',
    rarity: 'COMUN',
    weight: 4.5,
    iconKey: 'marked_card',
    description: 'Anula el próximo ataque y pega 24.',
    counterDamage: 24,
  },
  {
    id: 'ctr_rebote',
    name: 'Rebote Acero',
    category: 'CONTRAS',
    rarity: 'COMUN',
    weight: 4.0,
    iconKey: 'ricochet',
    description: 'Bloquea 1 golpe y refleja 34 daño.',
    counterDamage: 34,
  },
  {
    id: 'ctr_desvio',
    name: 'Desvío Sucio',
    category: 'CONTRAS',
    rarity: 'COMUN',
    weight: 4.0,
    iconKey: 'smoke_parry',
    description: 'Esquiva 1 ataque y contraataca 30.',
    counterDamage: 30,
  },

  // 5. CURACIÓN (5 elementos)
  {
    id: 'cur_whisky',
    name: 'Whisky Barato',
    category: 'CURACION',
    rarity: 'COMUN',
    weight: 7,
    iconKey: 'whisky',
    description: 'Trago rápido: recupera +12 HP.',
    heal: 12,
  },
  {
    id: 'cur_venda',
    name: 'Vendaje Sucio',
    category: 'CURACION',
    rarity: 'COMUN',
    weight: 6.5,
    iconKey: 'bandage',
    description: 'Cura de emergencia: +16 HP.',
    heal: 16,
  },
  {
    id: 'cur_pildora',
    name: 'Píldora Roja',
    category: 'CURACION',
    rarity: 'COMUN',
    weight: 5.5,
    iconKey: 'pill',
    description: 'Subidón cardíaco: +20 HP.',
    heal: 20,
  },
  {
    id: 'cur_botiquin',
    name: 'Botiquín VIP',
    category: 'CURACION',
    rarity: 'COMUN',
    weight: 4.2,
    iconKey: 'medkit',
    description: 'Parche completo: +26 HP.',
    heal: 26,
  },
  {
    id: 'cur_adrenalina',
    name: 'Adrenalina 777',
    category: 'CURACION',
    rarity: 'COMUN',
    weight: 3.5,
    iconKey: 'syringe',
    description: 'Chute letal: +18 HP y +8 Escudo.',
    heal: 18,
    shield: 8,
  },
];

export const CASINOS: CasinoDef[] = [
  {
    index: 0,
    name: 'EL SÓTANO DE NEÓN',
    subtitle: 'Tragamonedas oxidadas · Apuesta mínima',
    accentColor: '#e11d48',
    bossName: 'EL CROUPIER MANCO',
    bossTitle: 'Vigilante del Primer Piso',
    bossSpriteKey: 'croupier',
  },
  {
    index: 1,
    name: 'SALÓN DE PÓKER ARDIENTE',
    subtitle: 'Fichas marcadas · Calor asfixiante',
    accentColor: '#f97316',
    bossName: 'LA DAMA DE PICAS',
    bossTitle: 'Reina del Azar Trucado',
    bossSpriteKey: 'spade_queen',
  },
  {
    index: 2,
    name: 'BÓVEDA DE ORO SUCIO',
    subtitle: 'Cámara blindada · Cero piedad',
    accentColor: '#eab308',
    bossName: 'EL BANQUERO BLINDADO',
    bossTitle: 'Cobrador de Contratos',
    bossSpriteKey: 'banker',
  },
  {
    index: 3,
    name: 'PALACIO DEL COLMILLO',
    subtitle: 'Salón VIP · Sangre en el fieltro',
    accentColor: '#a855f7',
    bossName: 'EL TIBURÓN 777',
    bossTitle: 'Devorador de Deudores',
    bossSpriteKey: 'shark',
  },
  {
    index: 4,
    name: 'INFIERNO DEL JACKPOT',
    subtitle: 'La Casa Suprema · Última apuesta',
    accentColor: '#ef4444',
    bossName: 'LA CASA SUPREMA',
    bossTitle: 'Máquina Madre 777',
    bossSpriteKey: 'house_god',
  },
];

export const SPINS_PER_BOSS = 10;
export const BASE_BOSS_HP = 320; // > 300 HP base
export const BOSS_SCALE_FACTOR = 1.5;

export function getInitialLinesConfig(): LineConfig[] {
  return [
    { id: 'l1', label: 'LÍNEA 1', min: 1, max: 3 },
    { id: 'l2', label: 'LÍNEA 2', min: 1, max: 3 },
    { id: 'l3', label: 'LÍNEA 3', min: 1, max: 3 },
    { id: 'l4', label: 'LÍNEA 4', min: 1, max: 3 },
  ];
}

/**
 * Mutación exacta tras derrotar a un jefe:
 * - Línea 1: hasta 4 elementos
 * - Línea 2: hasta 3 elementos
 * - Línea 3: hasta 2 elementos
 * - Nueva línea 4/extra: 1 elemento
 * Si se vencen más jefes, añade una nueva línea extra de 1 elemento.
 */
export function mutateLinesOnBossDefeat(bossesDefeatedCount: number): LineConfig[] {
  const base: LineConfig[] = [
    { id: 'l1', label: 'LÍNEA 1', min: 1, max: 4, mutated: true },
    { id: 'l2', label: 'LÍNEA 2', min: 1, max: 3, mutated: true },
    { id: 'l3', label: 'LÍNEA 3', min: 1, max: 2, mutated: true },
    { id: 'l4', label: 'LÍNEA 4', min: 1, max: 1, mutated: true },
  ];

  // Si ha vencido 2 o más jefes, agrega nuevas líneas extra de 1 elemento
  const extraCount = Math.min(2, Math.max(0, bossesDefeatedCount - 1));
  for (let i = 0; i < extraCount; i++) {
    base.push({
      id: `l_extra_${i + 5}`,
      label: `EXTRA ${i + 5}`,
      min: 1,
      max: 1,
      mutated: true,
    });
  }

  return base;
}

export function getCasinoMeta(casinoIndex: number): CasinoDef {
  if (casinoIndex < CASINOS.length) {
    return CASINOS[casinoIndex];
  }
  const base = CASINOS[casinoIndex % CASINOS.length];
  const loopTier = Math.floor(casinoIndex / CASINOS.length) + 1;
  return {
    ...base,
    index: casinoIndex,
    name: `${base.name} (NIVEL ${casinoIndex + 1})`,
    subtitle: `Modo Abismo ×${loopTier} · Sin salida`,
    bossName: `${base.bossName} MK.${loopTier}`,
  };
}

export function createBossForCasino(casinoIndex: number): BossState {
  const meta = getCasinoMeta(casinoIndex);
  const scale = Math.pow(BOSS_SCALE_FACTOR, casinoIndex);
  const maxHp = Math.round(BASE_BOSS_HP * scale);
  const baseDamage = Math.round(13 * Math.pow(1.25, casinoIndex));
  const baseAttackIntervalMs = Math.max(1750, Math.round(3100 - casinoIndex * 220));

  return {
    casinoIndex,
    name: meta.bossName,
    title: meta.bossTitle,
    spriteKey: meta.bossSpriteKey,
    hp: maxHp,
    maxHp,
    phase2: false,
    baseAttackIntervalMs,
    baseDamage,
    attackProgressMs: 0,
    isWindingUp: false,
    hitFlashUntil: 0,
  };
}

export function rollWeightedItem(luck: number): SlotItemDef {
  // Luck gently increases weight of rare (Ataque / Habilidad) items
  const weighted = INITIAL_25_ITEMS.map((item) => {
    const luckBoost = item.rarity === 'RARO' ? 1 + (luck - 1) * 0.25 : 1;
    return {
      item,
      w: item.weight * luckBoost,
    };
  });

  const totalWeight = weighted.reduce((acc, entry) => acc + entry.w, 0);
  let r = Math.random() * totalWeight;
  for (const entry of weighted) {
    r -= entry.w;
    if (r <= 0) return entry.item;
  }
  return INITIAL_25_ITEMS[0];
}

export function rollNumberValue(luck: number, casinoIndex: number): number {
  const pool = [8, 10, 12, 14, 16, 18, 22, 27, 35, 77];
  const luckBias = Math.min(0.45, (luck - 1) * 0.12);
  let idx = Math.floor(Math.random() * pool.length);
  if (Math.random() < luckBias && idx < pool.length - 1) {
    idx += 1;
  }
  const bonus = casinoIndex * 2;
  return pool[idx] + bonus;
}

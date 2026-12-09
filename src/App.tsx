import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CasinoMapModal } from './components/CasinoMapModal';
import { CatalogModal } from './components/CatalogModal';
import { ContractScreen } from './components/ContractScreen';
import { MiniShooterCanvas } from './components/MiniShooterCanvas';
import { PauseModal } from './components/PauseModal';
import { PixelBossSprite, PixelIcon } from './components/PixelArt';
import { YouDiedScreen } from './components/YouDiedScreen';
import {
  SPINS_PER_BOSS,
  createBossForCasino,
  getCasinoMeta,
  getInitialLinesConfig,
  mutateLinesOnBossDefeat,
  rollNumberValue,
  rollWeightedItem,
} from './data/gameData';
import {
  ActiveRunSave,
  BossState,
  FloatingText,
  GameScreen,
  LineConfig,
  PersistentRecords,
  RolledElement,
} from './types/game';
import { sound } from './utils/sound';
import {
  clearActiveRun,
  loadActiveRun,
  loadRecords,
  saveActiveRun,
  saveRecords,
} from './utils/storage';

const INITIAL_HP = 120;

function makeUid(): string {
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const [screen, setScreen] = useState<GameScreen>('CONTRACT');
  const [records, setRecords] = useState<PersistentRecords>(() => loadRecords());
  const [savedRun, setSavedRun] = useState<ActiveRunSave | null>(() => loadActiveRun());
  const [muted, setMuted] = useState(false);

  // Core Run State
  const [hp, setHp] = useState(INITIAL_HP);
  const [maxHp, setMaxHp] = useState(INITIAL_HP);
  const [shield, setShield] = useState(0);
  const [counterCharges, setCounterCharges] = useState(0);
  const [counterReflectDmg, setCounterReflectDmg] = useState(0);
  const [score, setScore] = useState(0);
  const [spinsInCasino, setSpinsInCasino] = useState(0);
  const [totalSpins, setTotalSpins] = useState(0);
  const [casinoIndex, setCasinoIndex] = useState(0);
  const [bossesDefeated, setBossesDefeated] = useState(0);
  const [destroyedCasinos, setDestroyedCasinos] = useState<number[]>([]);
  const [luck, setLuck] = useState(1.0);
  const [pauseBroken, setPauseBroken] = useState(false);
  const [linesConfig, setLinesConfig] = useState<LineConfig[]>(() => getInitialLinesConfig());

  // Combat & Slot Machine State
  const [inBossFight, setInBossFight] = useState(false);
  const [boss, setBoss] = useState<BossState | null>(null);
  const [rolledLines, setRolledLines] = useState<RolledElement[][]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [miniShooterActive, setMiniShooterActive] = useState(false);

  // Modals & UI Feedback
  const [isPaused, setIsPaused] = useState(false);
  const [showCatalog, setShowCatalog] = useState(false);
  const [shakeLevel, setShakeLevel] = useState<'none' | 'sm' | 'lg'>('none');
  const [playerFlash, setPlayerFlash] = useState(false);
  const [lastEvent, setLastEvent] = useState<string>('Gira la 777 para empezar tu deuda.');
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);

  // Refs for real-time combat loop
  const stateRef = useRef({
    screen,
    hp,
    maxHp,
    shield,
    counterCharges,
    counterReflectDmg,
    score,
    inBossFight,
    boss,
    miniShooterActive,
    isPaused,
    bossesDefeated,
    destroyedCasinos,
    casinoIndex,
    luck,
    totalSpins,
  });
  stateRef.current = {
    screen,
    hp,
    maxHp,
    shield,
    counterCharges,
    counterReflectDmg,
    score,
    inBossFight,
    boss,
    miniShooterActive,
    isPaused,
    bossesDefeated,
    destroyedCasinos,
    casinoIndex,
    luck,
    totalSpins,
  };

  const triggerShake = useCallback((level: 'sm' | 'lg') => {
    setShakeLevel('none');
    requestAnimationFrame(() => {
      setShakeLevel(level);
    });
    setTimeout(() => setShakeLevel('none'), level === 'lg' ? 300 : 200);
  }, []);

  const addFloat = useCallback((text: string, color: string, x = 50, y = 40) => {
    const id = makeUid();
    setFloatingTexts((prev) => [...prev.slice(-7), { id, text, color, x, y }]);
    setTimeout(() => {
      setFloatingTexts((prev) => prev.filter((f) => f.id !== id));
    }, 760);
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      sound.setMuted(next);
      return next;
    });
  }, []);

  // Persist active run to localStorage automatically
  useEffect(() => {
    if (screen === 'PLAYING' || screen === 'CASINO_MAP') {
      const snapshot: ActiveRunSave = {
        hp,
        maxHp,
        shield,
        counterCharges,
        counterReflectDmg,
        score,
        spinsInCasino,
        totalSpins,
        casinoIndex,
        bossesDefeated,
        destroyedCasinos,
        luck,
        pauseBroken,
        linesConfig,
        inBossFight,
        boss,
      };
      saveActiveRun(snapshot);
      setSavedRun(snapshot);
    }
  }, [
    screen,
    hp,
    maxHp,
    shield,
    counterCharges,
    counterReflectDmg,
    score,
    spinsInCasino,
    totalSpins,
    casinoIndex,
    bossesDefeated,
    destroyedCasinos,
    luck,
    pauseBroken,
    linesConfig,
    inBossFight,
    boss,
  ]);

  const handlePlayerDeath = useCallback(() => {
    const s = stateRef.current;
    sound.playDeath();
    clearActiveRun();
    setSavedRun(null);
    setMiniShooterActive(false);
    setIsPaused(false);
    setShowCatalog(false);

    const updated: PersistentRecords = {
      ...records,
      bestScore: Math.max(records.bestScore, s.score),
      mostCasinosDestroyed: Math.max(records.mostCasinosDestroyed, s.destroyedCasinos.length),
      totalDeaths: records.totalDeaths + 1,
    };
    setRecords(updated);
    saveRecords(updated);
    setScreen('YOU_DIED');
  }, [records]);

  const handleBossVictory = useCallback(
    (defeatedBoss: BossState) => {
      sound.playBossDefeat();
      triggerShake('lg');
      setMiniShooterActive(false);
      setInBossFight(false);
      setBoss(null);

      const newDefeated = stateRef.current.bossesDefeated + 1;
      const newLuck = Number((stateRef.current.luck + 0.5).toFixed(1));
      const newDestroyed = stateRef.current.destroyedCasinos.includes(defeatedBoss.casinoIndex)
        ? stateRef.current.destroyedCasinos
        : [...stateRef.current.destroyedCasinos, defeatedBoss.casinoIndex];
      const bonusScore = 250 * (defeatedBoss.casinoIndex + 1);
      const nextScore = stateRef.current.score + bonusScore;

      setBossesDefeated(newDefeated);
      setLuck(newLuck);
      setDestroyedCasinos(newDestroyed);
      setLinesConfig(mutateLinesOnBossDefeat(newDefeated));
      setScore(nextScore);
      setRolledLines([]);
      setLastEvent(
        `¡${defeatedBoss.name} ELIMINADO! +0.5 SUERTE · LÍNEAS MUTADAS · CASINO DESTRUIDO.`
      );

      const updated: PersistentRecords = {
        ...records,
        bestScore: Math.max(records.bestScore, nextScore),
        mostCasinosDestroyed: Math.max(records.mostCasinosDestroyed, newDestroyed.length),
      };
      setRecords(updated);
      saveRecords(updated);
      setScreen('CASINO_MAP');
    },
    [records, triggerShake]
  );

  const damageBoss = useCallback(
    (amount: number, sourceLabel: string) => {
      if (amount <= 0) return;
      setBoss((prev) => {
        if (!prev || prev.hp <= 0) return prev;
        const nextHp = Math.max(0, prev.hp - amount);
        const enteredPhase2 = !prev.phase2 && nextHp > 0 && nextHp < prev.maxHp * 0.5;

        if (enteredPhase2) {
          sound.playPhase2();
          triggerShake('lg');
          setLastEvent(`¡${prev.name} ENTRA EN FASE 2! ATAQUES MÁS RÁPIDOS Y LETALES.`);
          addFloat('¡FASE 2!', '#ff2a4b', 50, 20);
        } else {
          sound.playHit();
          triggerShake('sm');
          addFloat(`-${amount} HP`, '#fbbf24', 44 + Math.random() * 14, 28);
          setLastEvent(`${sourceLabel}: -${amount} HP al jefe.`);
        }

        const updatedBoss: BossState = {
          ...prev,
          hp: nextHp,
          phase2: prev.phase2 || enteredPhase2,
          hitFlashUntil: performance.now() + 110,
        };

        if (nextHp <= 0) {
          setTimeout(() => handleBossVictory(updatedBoss), 80);
        }
        return updatedBoss;
      });
    },
    [addFloat, handleBossVictory, triggerShake]
  );

  const damagePlayer = useCallback(
    (rawDmg: number, pierceShield = false, reason = 'Golpe del jefe') => {
      if (rawDmg <= 0) return;
      let remaining = rawDmg;

      if (!pierceShield && stateRef.current.shield > 0) {
        const absorbed = Math.min(stateRef.current.shield, remaining);
        remaining -= absorbed;
        setShield((s) => Math.max(0, s - absorbed));
        if (absorbed > 0) {
          addFloat(`-${absorbed} ESC`, '#38bdf8', 22, 68);
        }
      }

      if (remaining > 0) {
        sound.playPlayerHurt();
        triggerShake('lg');
        setPlayerFlash(true);
        setTimeout(() => setPlayerFlash(false), 160);
        addFloat(`-${remaining} HP`, '#ef4444', 30, 58);
        setLastEvent(`${reason}: pierdes ${remaining} HP.`);

        setHp((prevHp) => {
          const next = Math.max(0, prevHp - remaining);
          if (next <= 0) {
            setTimeout(() => handlePlayerDeath(), 60);
          }
          return next;
        });
      } else {
        sound.playShield();
        triggerShake('sm');
        setLastEvent(`${reason}: ¡bloqueado por tu escudo!`);
      }
    },
    [addFloat, handlePlayerDeath, triggerShake]
  );

  // Real-time Boss Attack Loop (NO turns, relentless real-time pressure)
  useEffect(() => {
    if (screen !== 'PLAYING' || !inBossFight || !boss || miniShooterActive || isPaused) {
      return;
    }

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const rawDt = now - lastTs;
      lastTs = now;
      const dtMs = Math.min(rawDt, 50);

      setBoss((prev) => {
        if (!prev || prev.hp <= 0) return prev;
        const interval = prev.phase2
          ? prev.baseAttackIntervalMs * 0.62
          : prev.baseAttackIntervalMs;
        let nextProg = prev.attackProgressMs + dtMs;
        const windup = nextProg >= interval * 0.72;

        if (nextProg >= interval) {
          nextProg = 0;
          const strikeDmg = prev.phase2
            ? Math.round(prev.baseDamage * 1.38)
            : prev.baseDamage;

          // Check Counter stance!
          if (stateRef.current.counterCharges > 0) {
            const reflect = stateRef.current.counterReflectDmg;
            setCounterCharges((c) => Math.max(0, c - 1));
            if (stateRef.current.counterCharges <= 1) {
              setCounterReflectDmg(0);
            }
            sound.playCounter();
            triggerShake('sm');
            addFloat('¡CONTRA!', '#f472b6', 50, 48);
            setTimeout(() => {
              damageBoss(reflect, 'Contraataque');
            }, 0);
          } else {
            setTimeout(() => {
              damagePlayer(strikeDmg, false, prev.name);
            }, 0);
          }
        }

        return {
          ...prev,
          attackProgressMs: nextProg,
          isWindingUp: windup,
        };
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    screen,
    inBossFight,
    boss?.casinoIndex,
    miniShooterActive,
    isPaused,
    addFloat,
    damageBoss,
    damagePlayer,
    triggerShake,
  ]);

  // Start a fresh run from the Contract Screen
  const startNewRun = useCallback(() => {
    const nextRecords: PersistentRecords = {
      ...records,
      totalRuns: records.totalRuns + 1,
    };
    setRecords(nextRecords);
    saveRecords(nextRecords);

    setHp(INITIAL_HP);
    setMaxHp(INITIAL_HP);
    setShield(0);
    setCounterCharges(0);
    setCounterReflectDmg(0);
    setScore(0);
    setSpinsInCasino(0);
    setTotalSpins(0);
    setCasinoIndex(0);
    setBossesDefeated(0);
    setDestroyedCasinos([]);
    setLuck(1.0);
    setPauseBroken(false);
    setLinesConfig(getInitialLinesConfig());
    setInBossFight(false);
    setBoss(null);
    setRolledLines([]);
    setIsSpinning(false);
    setMiniShooterActive(false);
    setIsPaused(false);
    setShowCatalog(false);
    setLastEvent('Contrato firmado. Tienes 10 tiradas antes del Jefe.');
    setScreen('PLAYING');
  }, [records]);

  const continueSavedRun = useCallback(() => {
    if (!savedRun) return;
    setHp(savedRun.hp);
    setMaxHp(savedRun.maxHp);
    setShield(savedRun.shield);
    setCounterCharges(savedRun.counterCharges);
    setCounterReflectDmg(savedRun.counterReflectDmg);
    setScore(savedRun.score);
    setSpinsInCasino(savedRun.spinsInCasino);
    setTotalSpins(savedRun.totalSpins);
    setCasinoIndex(savedRun.casinoIndex);
    setBossesDefeated(savedRun.bossesDefeated);
    setDestroyedCasinos(savedRun.destroyedCasinos);
    setLuck(savedRun.luck);
    setPauseBroken(savedRun.pauseBroken);
    setLinesConfig(savedRun.linesConfig);
    setInBossFight(savedRun.inBossFight);
    setBoss(savedRun.boss);
    setRolledLines([]);
    setIsSpinning(false);
    setMiniShooterActive(false);
    setIsPaused(false);
    setLastEvent('Contrato retomado desde memoria local.');
    setScreen('PLAYING');
  }, [savedRun]);

  // Trigger Boss Encounter on 10th Spin
  const triggerBossEncounter = useCallback(
    (targetCasinoIndex: number) => {
      const newBoss = createBossForCasino(targetCasinoIndex);
      setInBossFight(true);
      setBoss(newBoss);
      setPauseBroken(true);
      setIsPaused(false);
      setShowCatalog(false);
      sound.playBossAppear();
      setTimeout(() => sound.playPauseShatter(), 160);
      triggerShake('lg');
      setLastEvent(
        `¡APARECE ${newBoss.name} (${newBoss.maxHp} HP)! ¡DESTRUYÓ EL BOTÓN DE PAUSA! ¡GIRA RÁPIDO!`
      );
    },
    [triggerShake]
  );

  // Spin the 777 Machine
  const handleSpin = useCallback(() => {
    if (isSpinning || miniShooterActive || isPaused || screen !== 'PLAYING') return;

    sound.playSpinStart();
    setIsSpinning(true);

    const nextSpinInCasino = spinsInCasino + 1;
    const nextTotalSpins = totalSpins + 1;
    setSpinsInCasino(nextSpinInCasino);
    setTotalSpins(nextTotalSpins);

    // Roll lines after crisp 260ms mechanical spin
    setTimeout(() => {
      let shooterSpawned = false;
      let repairSpawned = false;

      const linesResult: RolledElement[][] = linesConfig.map((lineCfg, lineIdx) => {
        const count =
          lineCfg.min + Math.floor(Math.random() * (lineCfg.max - lineCfg.min + 1));
        const elements: RolledElement[] = [];

        for (let c = 0; c < count; c++) {
          // Special random trigger: Mini Shooter (only in boss fight, never player-triggered)
          if (
            inBossFight &&
            !shooterSpawned &&
            Math.random() < Math.min(0.11, 0.055 + (luck - 1) * 0.015)
          ) {
            shooterSpawned = true;
            elements.push({
              uid: makeUid(),
              kind: 'MINI_SHOOTER',
              used: true,
            });
            continue;
          }

          // Special random recovery: Repair Pause button
          if (
            pauseBroken &&
            !repairSpawned &&
            Math.random() < Math.min(0.1, 0.045 + (luck - 1) * 0.015)
          ) {
            repairSpawned = true;
            elements.push({
              uid: makeUid(),
              kind: 'REPAIR_PAUSE',
              used: true,
            });
            continue;
          }

          // Balance ~48% Numbers, ~52% Items from the 25-item hopper
          if (Math.random() < 0.48) {
            elements.push({
              uid: makeUid(),
              kind: 'NUMBER',
              numberValue: rollNumberValue(luck, casinoIndex),
              used: true,
            });
          } else {
            elements.push({
              uid: makeUid(),
              kind: 'ITEM',
              item: rollWeightedItem(luck),
              used: false,
            });
          }
        }

        sound.playReelStop(lineIdx);
        return elements;
      });

      setRolledLines(linesResult);
      setIsSpinning(false);

      // Auto-resolve Numbers & Special Symbols
      let totalNumberSum = 0;
      for (const line of linesResult) {
        for (const el of line) {
          if (el.kind === 'NUMBER' && el.numberValue) {
            totalNumberSum += el.numberValue;
          }
        }
      }

      if (totalNumberSum > 0) {
        if (inBossFight) {
          damageBoss(totalNumberSum, 'Números 777');
        } else {
          sound.playCoin();
          setScore((s) => s + totalNumberSum);
          addFloat(`+${totalNumberSum} PTS`, '#fbbf24', 52, 62);
          setLastEvent(`Números 777: +${totalNumberSum} puntos. Usa los símbolos o gira.`);
        }
      }

      if (repairSpawned) {
        setPauseBroken(false);
        sound.playPauseRepair();
        addFloat('¡PAUSA REPARADA!', '#22c55e', 80, 14);
        setLastEvent('¡Símbolo [II] obtenido! El botón de PAUSA vuelve a funcionar.');
      }

      if (shooterSpawned && inBossFight) {
        sound.playPhase2();
        setLastEvent('¡SÍMBOLO MINI SHOOTER! Fase de disparo automático activada.');
        setTimeout(() => {
          setMiniShooterActive(true);
        }, 180);
      }

      // Trigger Boss every 10 spins
      if (!inBossFight && nextSpinInCasino >= SPINS_PER_BOSS) {
        setTimeout(() => {
          triggerBossEncounter(casinoIndex);
        }, 280);
      }
    }, 260);
  }, [
    isSpinning,
    miniShooterActive,
    isPaused,
    screen,
    spinsInCasino,
    totalSpins,
    linesConfig,
    inBossFight,
    luck,
    pauseBroken,
    casinoIndex,
    damageBoss,
    addFloat,
    triggerBossEncounter,
  ]);

  // Activate a rolled Item symbol (Ataque, Habilidad, Defensa, Contras, Curación)
  const activateElement = useCallback(
    (lineIdx: number, elUid: string) => {
      if (isSpinning || miniShooterActive || isPaused) return;

      const targetLine = rolledLines[lineIdx];
      if (!targetLine) return;
      const target = targetLine.find((e) => e.uid === elUid);
      if (!target || target.used || target.kind !== 'ITEM' || !target.item) return;

      const item = target.item;
      let coinResult: 'CARA' | 'CRUZ' | undefined;

      if (item.category === 'ATAQUE' && item.damage) {
        if (inBossFight) {
          damageBoss(item.damage, item.name);
        } else {
          const pts = item.damage;
          sound.playCoin();
          setScore((s) => s + pts);
          addFloat(`+${pts} PTS`, '#fb7185', 48, 60);
          setLastEvent(`${item.name}: +${pts} puntos (sin jefe activo).`);
        }
      } else if (item.category === 'HABILIDAD') {
        const winChance = Math.min(0.75, 0.5 + (luck - 1) * 0.08);
        const won = Math.random() < winChance;
        coinResult = won ? 'CARA' : 'CRUZ';
        sound.playCoinFlip(won);

        if (won) {
          const dmg = item.winDamage || 50;
          const bonusPts = item.winScore || 0;
          if (bonusPts > 0) setScore((s) => s + bonusPts);
          if (inBossFight) {
            damageBoss(dmg, `${item.name} [CARA]`);
          } else {
            const pts = dmg + bonusPts;
            setScore((s) => s + pts);
            addFloat(`CARA +${pts}`, '#c084fc', 50, 56);
            setLastEvent(`¡CARA en ${item.name}! +${pts} puntos.`);
          }
        } else {
          const penalty = item.failSelfDamage || 12;
          damagePlayer(penalty, true, `CRUZ en ${item.name}`);
        }
      } else if (item.category === 'DEFENSA' && item.shield) {
        sound.playShield();
        setShield((s) => s + item.shield!);
        addFloat(`+${item.shield} ESC`, '#38bdf8', 25, 68);
        setLastEvent(`${item.name}: +${item.shield} de Escudo.`);
      } else if (item.category === 'CONTRAS' && item.counterDamage) {
        sound.playCounter();
        setCounterCharges((c) => c + 1);
        setCounterReflectDmg((d) => Math.max(d, item.counterDamage!));
        addFloat('CONTRA LISTA', '#f472b6', 35, 60);
        setLastEvent(
          `${item.name}: bloqueo y contraataque (${item.counterDamage} daño) preparados.`
        );
      } else if (item.category === 'CURACION') {
        sound.playHeal();
        const healAmt = item.heal || 0;
        const extraShield = item.shield || 0;
        if (healAmt > 0) {
          setHp((prev) => Math.min(maxHp, prev + healAmt));
          addFloat(`+${healAmt} HP`, '#22c55e', 20, 62);
        }
        if (extraShield > 0) {
          setShield((s) => s + extraShield);
        }
        setLastEvent(
          `${item.name}: recuperas +${healAmt} HP${
            extraShield > 0 ? ` y +${extraShield} Escudo` : ''
          }.`
        );
      }

      setRolledLines((prev) =>
        prev.map((line, idx) =>
          idx === lineIdx
            ? line.map((el) => (el.uid === elUid ? { ...el, used: true, coinResult } : el))
            : line
        )
      );
    },
    [
      isSpinning,
      miniShooterActive,
      isPaused,
      rolledLines,
      inBossFight,
      luck,
      maxHp,
      damageBoss,
      damagePlayer,
      addFloat,
    ]
  );

  // Quick-activate all non-gamble safe items (Defensa, Curación, Contras, Ataque) with Q
  const activateSafeSymbols = useCallback(() => {
    rolledLines.forEach((line, lIdx) => {
      line.forEach((el) => {
        if (!el.used && el.kind === 'ITEM' && el.item && el.item.category !== 'HABILIDAD') {
          activateElement(lIdx, el.uid);
        }
      });
    });
  }, [rolledLines, activateElement]);

  // Keyboard shortcuts during PLAYING
  useEffect(() => {
    if (screen !== 'PLAYING' || miniShooterActive) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' && !isPaused && !showCatalog) {
        e.preventDefault();
        handleSpin();
      } else if (e.key === 'Escape') {
        if (showCatalog) {
          setShowCatalog(false);
        } else if (!pauseBroken) {
          setIsPaused((p) => !p);
        } else {
          sound.playPauseShatter();
          triggerShake('sm');
          setLastEvent('¡PAUSA DESTRUIDA! Saca el símbolo [II] en la 777.');
        }
      } else if (['1', '2', '3', '4', '5', '6'].includes(e.key) && !isPaused) {
        const lineIdx = Number(e.key) - 1;
        const line = rolledLines[lineIdx];
        if (line) {
          const firstAvailable = line.find((el) => !el.used && el.kind === 'ITEM');
          if (firstAvailable) {
            activateElement(lineIdx, firstAvailable.uid);
          }
        }
      } else if ((e.key === 'q' || e.key === 'Q') && !isPaused) {
        activateSafeSymbols();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    miniShooterActive,
    isPaused,
    showCatalog,
    pauseBroken,
    rolledLines,
    handleSpin,
    activateElement,
    activateSafeSymbols,
    triggerShake,
  ]);

  // Advance to next Casino from Map
  const handleAdvanceNextCasino = useCallback(() => {
    sound.playCoin();
    setCasinoIndex((c) => c + 1);
    setSpinsInCasino(0);
    setInBossFight(false);
    setBoss(null);
    setRolledLines([]);
    setLastEvent(
      `Bienvenido al Casino ${casinoIndex + 2}. Sobrevive 10 tiradas hasta el próximo jefe.`
    );
    setScreen('PLAYING');
  }, [casinoIndex]);

  // Finish Mini Shooter phase
  const handleMiniShooterFinish = useCallback(
    (dealt: number, taken: number) => {
      setMiniShooterActive(false);
      if (taken > 0) {
        damagePlayer(taken, false, 'Fuego del jefe (Mini Shooter)');
      }
      if (dealt > 0) {
        damageBoss(dealt, 'Mini Shooter 777');
      } else {
        setLastEvent('Mini Shooter finalizado.');
      }
    },
    [damageBoss, damagePlayer]
  );

  // Render Contract Screen
  if (screen === 'CONTRACT') {
    return (
      <ContractScreen
        records={records}
        savedRun={savedRun}
        onStartNewRun={startNewRun}
        onContinueRun={continueSavedRun}
        muted={muted}
        onToggleMute={toggleMute}
      />
    );
  }

  // Render YOU DIED Screen
  if (screen === 'YOU_DIED') {
    const casinoMeta = getCasinoMeta(casinoIndex);
    return (
      <YouDiedScreen
        score={score}
        totalSpins={totalSpins}
        bossesDefeated={bossesDefeated}
        destroyedCount={destroyedCasinos.length}
        luck={luck}
        casinoName={casinoMeta.name}
        records={records}
        onRestartContract={() => setScreen('CONTRACT')}
      />
    );
  }

  const casinoMeta = getCasinoMeta(casinoIndex);
  const hpPct = Math.max(0, Math.round((hp / maxHp) * 100));
  const bossInterval = boss
    ? boss.phase2
      ? boss.baseAttackIntervalMs * 0.62
      : boss.baseAttackIntervalMs
    : 1;
  const bossAttackPct = boss
    ? Math.min(100, Math.round((boss.attackProgressMs / bossInterval) * 100))
    : 0;
  const bossHpPct = boss ? Math.max(0, Math.round((boss.hp / boss.maxHp) * 100)) : 0;
  const bossIsHit = boss ? performance.now() < boss.hitFlashUntil : false;

  const hasUnusedSafe = rolledLines.some((line) =>
    line.some((el) => !el.used && el.kind === 'ITEM' && el.item?.category !== 'HABILIDAD')
  );

  return (
    <div
      className={`min-h-screen w-full bg-[#0b090e] text-[#f5efe6] flex flex-col relative overflow-x-hidden ${
        shakeLevel === 'lg'
          ? 'animate-shake-lg'
          : shakeLevel === 'sm'
          ? 'animate-shake-sm'
          : ''
      }`}
    >
      <div className="pointer-events-none fixed inset-0 pixel-scanlines opacity-25 z-40" />

      {/* Top HUD Bar */}
      <header className="w-full bg-[#16111c] border-b-4 border-[#463854] px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 z-20">
        {/* Casino & Spin Loop Progress */}
        <div className="flex items-center gap-3">
          <div>
            <div className="text-[11px] font-bold text-[#fbbf24]">
              CASINO {casinoIndex + 1} · {casinoMeta.name}
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs font-black tabular-nums">
                {inBossFight
                  ? '¡COMBATE DE JEFE!'
                  : `TIRADA ${spinsInCasino}/${SPINS_PER_BOSS}`}
              </span>
              {!inBossFight && (
                <div className="flex gap-1" aria-hidden="true">
                  {Array.from({ length: SPINS_PER_BOSS }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`w-2 h-2.5 border border-black ${
                        idx < spinsInCasino
                          ? idx >= 8
                            ? 'bg-[#e11d48]'
                            : 'bg-[#fbbf24]'
                          : 'bg-[#231b2b]'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Player Vitals */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-xs tabular-nums">
          <div className="flex items-center gap-2">
            <span className="text-[#a89bb5] font-bold">HP</span>
            <div className="w-24 sm:w-28 h-4 bg-[#0b090e] border-2 border-[#463854] relative">
              <div
                className={`h-full transition-all duration-75 ${
                  hpPct <= 30 ? 'bg-[#e11d48]' : 'bg-[#22c55e]'
                }`}
                style={{ width: `${hpPct}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-white drop-shadow-[1px_1px_0px_#000]">
                {hp}/{maxHp}
              </span>
            </div>
          </div>

          <div>
            <span className="text-[#a89bb5]">ESCUDO </span>
            <strong className="text-[#38bdf8]">{shield}</strong>
          </div>

          <div>
            <span className="text-[#a89bb5]">CONTRAS </span>
            <strong className="text-[#f472b6]">{counterCharges}</strong>
          </div>

          <div>
            <span className="text-[#a89bb5]">SUERTE </span>
            <strong className="text-[#fbbf24]">{luck.toFixed(1)}x</strong>
          </div>

          <div>
            <span className="text-[#a89bb5]">PTS </span>
            <strong className="text-[#f5efe6]">{score}</strong>
          </div>
        </div>

        {/* Controls: Catalog, Audio, Breakable Pause */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (inBossFight) {
                setLastEvent('¡Sin tregua durante el jefe! No puedes abrir el catálogo.');
                triggerShake('sm');
                return;
              }
              setShowCatalog(true);
            }}
            className={`pixel-btn px-2.5 py-1.5 text-[11px] font-bold cursor-pointer whitespace-nowrap ${
              inBossFight
                ? 'bg-[#1c1524] text-[#6d5d7e] opacity-60'
                : 'bg-[#231b2b] text-[#f5efe6]'
            }`}
          >
            25 FICHAS
          </button>

          <button
            type="button"
            onClick={toggleMute}
            className="pixel-btn bg-[#231b2b] text-[#f5efe6] px-2.5 py-1.5 text-[11px] font-bold cursor-pointer whitespace-nowrap"
          >
            {muted ? 'VOZ: OFF' : 'VOZ: ON'}
          </button>

          <button
            type="button"
            onClick={() => {
              if (pauseBroken) {
                sound.playPauseShatter();
                triggerShake('sm');
                setLastEvent('¡BOTÓN DE PAUSA ROTO! Saca el símbolo [II] en la 777 para repararlo.');
              } else {
                setIsPaused(true);
              }
            }}
            className={`pixel-btn px-3 py-1.5 text-[11px] font-black cursor-pointer whitespace-nowrap ${
              pauseBroken
                ? 'bg-[#4c0519] text-[#fda4af] border-[#e11d48]'
                : 'bg-[#fbbf24] text-[#0b090e]'
            }`}
          >
            {pauseBroken ? '[XX] PAUSA ROTA' : '[II] PAUSA'}
          </button>
        </div>
      </header>

      {/* Main Game Container */}
      <main className="flex-1 w-full max-w-6xl mx-auto p-3 sm:p-4 flex flex-col gap-3 relative z-10">
        {/* Floating Combat / Score Numbers */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-30">
          {floatingTexts.map((f) => (
            <div
              key={f.id}
              className="absolute text-sm sm:text-base font-black animate-float-snap tabular-nums"
              style={{
                left: `${f.x}%`,
                top: `${f.y}%`,
                color: f.color,
                textShadow: '2px 2px 0px #000000',
              }}
            >
              {f.text}
            </div>
          ))}
        </div>

        {/* STAGE 1: Casino Floor / Boss Arena / Mini Shooter */}
        <section
          className={`w-full pixel-box p-3 sm:p-4 transition-colors duration-75 ${
            playerFlash
              ? 'bg-[#4c0519]'
              : inBossFight && boss?.phase2
              ? 'bg-[#240a14]'
              : 'bg-[#16111c]'
          }`}
        >
          {miniShooterActive && boss ? (
            <MiniShooterCanvas
              bossName={boss.name}
              bossHp={boss.hp}
              bossMaxHp={boss.maxHp}
              phase2={boss.phase2}
              onFinish={handleMiniShooterFinish}
            />
          ) : inBossFight && boss ? (
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {/* Boss Pixel Portrait */}
              <div className="bg-[#0b090e] border-2 border-[#be123c] p-2 shrink-0 relative">
                <PixelBossSprite
                  spriteKey={boss.spriteKey}
                  phase2={boss.phase2}
                  isWindingUp={boss.isWindingUp}
                  isHit={bossIsHit}
                  size={104}
                />
                {boss.phase2 && (
                  <div className="absolute -top-2 -right-2 bg-[#e11d48] text-white text-[10px] font-black px-1.5 py-0.5 border border-black">
                    FASE 2
                  </div>
                )}
              </div>

              {/* Boss Bars & Relentless Telegraph */}
              <div className="flex-1 w-full space-y-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-[#fb7185]">
                      {boss.name}
                    </h2>
                    <div className="text-[11px] text-[#a89bb5]">
                      {boss.title} · {boss.phase2 ? 'FURIA <50% HP' : 'SIN TURNOS NI PAUSA'}
                    </div>
                  </div>
                  <div className="text-xs font-black tabular-nums text-[#f5efe6]">
                    HP: <span className="text-[#fb7185]">{boss.hp}</span> / {boss.maxHp}
                  </div>
                </div>

                {/* Boss HP Bar */}
                <div className="w-full h-5 bg-[#0b090e] border-2 border-[#463854] relative">
                  <div
                    className={`h-full transition-all duration-75 ${
                      boss.phase2 ? 'bg-[#ff2a4b]' : 'bg-[#e11d48]'
                    }`}
                    style={{ width: `${bossHpPct}%` }}
                  />
                  {/* 50% Phase 2 marker */}
                  <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-[#fbbf24]" />
                </div>

                {/* Boss Real-time Attack Charge Bar */}
                <div>
                  <div className="flex justify-between text-[11px] mb-1 tabular-nums">
                    <span
                      className={
                        boss.isWindingUp
                          ? 'text-[#fbbf24] font-black'
                          : 'text-[#a89bb5]'
                      }
                    >
                      {boss.isWindingUp
                        ? '¡ATAQUE INMINENTE! USA DEFENSA O CONTRAS'
                        : 'PRÓXIMO ATAQUE EN TIEMPO REAL'}
                    </span>
                    <span className="font-bold text-[#fda4af]">
                      DAÑO:{' '}
                      {boss.phase2
                        ? Math.round(boss.baseDamage * 1.38)
                        : boss.baseDamage}
                    </span>
                  </div>
                  <div className="w-full h-3 bg-[#0b090e] border-2 border-[#463854]">
                    <div
                      className={`h-full ${
                        boss.isWindingUp ? 'bg-[#fbbf24]' : 'bg-[#f97316]'
                      }`}
                      style={{ width: `${bossAttackPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Normal Pre-Boss Casino Floor Stage */
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold text-[#fbbf24]">
                  SALA DE APUESTAS · {casinoMeta.subtitle}
                </div>
                <h2 className="text-lg sm:text-xl font-black text-[#f5efe6] mt-0.5">
                  {SPINS_PER_BOSS - spinsInCasino <= 2
                    ? `¡ALERTA! JEFE EN ${SPINS_PER_BOSS - spinsInCasino} TIRADAS`
                    : `FALTAN ${SPINS_PER_BOSS - spinsInCasino} TIRADAS PARA EL JEFE`}
                </h2>
                <p className="text-xs text-[#a89bb5] mt-1">
                  Los números suman puntuación. Prepara Escudo, Contras y HP antes de la tirada 10.
                </p>
              </div>
              <div className="bg-[#0b090e] border-2 border-[#463854] px-4 py-2 text-center shrink-0">
                <div className="text-[10px] text-[#a89bb5]">PRÓXIMO JEFE</div>
                <div className="text-xs font-black text-[#fb7185] mt-0.5">
                  {casinoMeta.bossName}
                </div>
                <div className="text-[11px] text-[#fbbf24] tabular-nums">
                  {Math.round(320 * Math.pow(1.5, casinoIndex))} HP
                </div>
              </div>
            </div>
          )}
        </section>

        {/* STAGE 2: La Máquina Tragamonedas 777 */}
        <section className="flex-1 pixel-box-gold bg-[#1b1424] p-3 sm:p-4 flex flex-col justify-between gap-3">
          {/* Cabinet Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#463854] pb-2">
            <div className="flex items-center gap-2">
              <span className="bg-[#e11d48] text-white text-xs font-black px-2 py-0.5 border-2 border-black">
                777
              </span>
              <span className="text-xs sm:text-sm font-black text-[#fbbf24]">
                MÁQUINA TRUCADA · {linesConfig.length} LÍNEAS
              </span>
            </div>
            <div className="text-xs text-[#f5efe6] font-bold truncate max-w-md">
              {lastEvent}
            </div>
          </div>

          {/* Slot Lines */}
          <div className="space-y-2 flex-1 flex flex-col justify-center">
            {linesConfig.map((lineCfg, lineIdx) => {
              const items = rolledLines[lineIdx] || [];
              return (
                <div
                  key={lineCfg.id}
                  className="bg-[#0f0b14] border-2 border-[#463854] p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
                >
                  {/* Line Label & Mutation Capacity */}
                  <div className="sm:w-28 shrink-0 flex sm:flex-col justify-between sm:justify-center border-b sm:border-b-0 sm:border-r border-[#33283d] pb-1 sm:pb-0 sm:pr-2">
                    <span className="text-xs font-black text-[#f5efe6]">
                      [{lineIdx + 1}] {lineCfg.label}
                    </span>
                    <span className="text-[10px] font-bold text-[#fbbf24] tabular-nums">
                      {lineCfg.min === lineCfg.max
                        ? `${lineCfg.max} elem.`
                        : `1-${lineCfg.max} elem.`}
                      {lineCfg.mutated ? ' · MUT' : ''}
                    </span>
                  </div>

                  {/* Line Rolled Elements */}
                  <div className="flex-1 flex flex-wrap items-center gap-2 min-h-[52px]">
                    {isSpinning ? (
                      <div className="flex gap-2 w-full">
                        {Array.from({ length: lineCfg.max }).map((_, idx) => (
                          <div
                            key={idx}
                            className="h-12 flex-1 max-w-[140px] bg-[#231b2b] border-2 border-[#5e4c70] flex items-center justify-center text-sm font-black text-[#fbbf24] animate-reel-spin"
                          >
                            7 · 7 · 7
                          </div>
                        ))}
                      </div>
                    ) : items.length === 0 ? (
                      <div className="text-xs text-[#6d5d7e] italic px-2">
                        Pulsa GIRAR 777 para lanzar esta línea...
                      </div>
                    ) : (
                      items.map((el) => {
                        if (el.kind === 'NUMBER') {
                          return (
                            <div
                              key={el.uid}
                              className="h-12 px-3 bg-[#281d0f] border-2 border-[#d97706] flex items-center gap-2 shrink-0"
                            >
                              <span className="text-base font-black text-[#fde047] tabular-nums">
                                {el.numberValue}
                              </span>
                              <span className="text-[10px] font-bold text-[#fcd34d]">
                                {inBossFight ? 'DAÑO' : 'PTS'}
                              </span>
                            </div>
                          );
                        }

                        if (el.kind === 'MINI_SHOOTER') {
                          return (
                            <div
                              key={el.uid}
                              className="h-12 px-3 bg-[#4c0519] border-2 border-[#fbbf24] flex items-center gap-2 shrink-0"
                            >
                              <PixelIcon iconKey="mini_shooter" size={22} />
                              <div className="leading-tight">
                                <div className="text-[11px] font-black text-[#fbbf24]">
                                  MINI SHOOTER
                                </div>
                                <div className="text-[9px] text-[#fecdd3]">AUTO-ACTIVO</div>
                              </div>
                            </div>
                          );
                        }

                        if (el.kind === 'REPAIR_PAUSE') {
                          return (
                            <div
                              key={el.uid}
                              className="h-12 px-3 bg-[#14532d] border-2 border-[#22c55e] flex items-center gap-2 shrink-0"
                            >
                              <PixelIcon iconKey="repair_pause" size={22} />
                              <div className="leading-tight">
                                <div className="text-[11px] font-black text-[#dcfce7]">
                                  PAUSA [II]
                                </div>
                                <div className="text-[9px] text-[#86efac]">REPARADA</div>
                              </div>
                            </div>
                          );
                        }

                        const item = el.item!;
                        const catStyle =
                          item.category === 'ATAQUE'
                            ? 'border-[#e11d48] bg-[#2a0f18]'
                            : item.category === 'HABILIDAD'
                            ? 'border-[#a855f7] bg-[#221133]'
                            : item.category === 'DEFENSA'
                            ? 'border-[#0284c7] bg-[#0f2233]'
                            : item.category === 'CONTRAS'
                            ? 'border-[#db2777] bg-[#2b1024]'
                            : 'border-[#16a34a] bg-[#0e2919]';

                        const badgeText =
                          item.category === 'ATAQUE'
                            ? `ATQ ${item.damage}`
                            : item.category === 'HABILIDAD'
                            ? el.coinResult
                              ? `${el.coinResult}!`
                              : 'CARA/CRUZ'
                            : item.category === 'DEFENSA'
                            ? `DEF +${item.shield}`
                            : item.category === 'CONTRAS'
                            ? `CTR ${item.counterDamage}`
                            : `CUR +${item.heal}`;

                        return (
                          <button
                            key={el.uid}
                            type="button"
                            disabled={el.used}
                            onClick={() => activateElement(lineIdx, el.uid)}
                            title={item.description}
                            className={`min-h-[48px] px-2.5 py-1 border-2 flex items-center gap-2 text-left transition-transform duration-75 ${catStyle} ${
                              el.used
                                ? 'opacity-40 cursor-default'
                                : 'cursor-pointer hover:-translate-y-0.5 active:translate-y-0.5'
                            }`}
                          >
                            <PixelIcon iconKey={item.iconKey} size={22} />
                            <div className="leading-tight">
                              <div className="text-[11px] font-black text-[#f5efe6] whitespace-nowrap">
                                {item.name}
                              </div>
                              <div className="text-[10px] font-bold text-[#fbbf24] whitespace-nowrap">
                                {el.used ? `USADO (${badgeText})` : badgeText}
                              </div>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Slot Machine Controls Deck */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t-2 border-[#463854]">
            <div className="text-[11px] text-[#a89bb5]">
              <span className="text-[#f5efe6] font-bold">[ESPACIO]</span> Girar ·{' '}
              <span className="text-[#f5efe6] font-bold">[1-4]</span> Activar línea ·{' '}
              <span className="text-[#f5efe6] font-bold">[Q]</span> Usar seguros
            </div>

            <div className="flex items-center gap-2">
              {hasUnusedSafe && (
                <button
                  type="button"
                  onClick={activateSafeSymbols}
                  className="pixel-btn bg-[#231b2b] text-[#38bdf8] px-3 py-3 text-xs font-black cursor-pointer whitespace-nowrap"
                >
                  [Q] USAR SEGUROS
                </button>
              )}

              <button
                type="button"
                onClick={handleSpin}
                disabled={isSpinning || miniShooterActive}
                className={`pixel-btn px-6 py-3 text-sm sm:text-base font-black tracking-wide cursor-pointer whitespace-nowrap ${
                  inBossFight
                    ? 'bg-[#e11d48] text-white'
                    : 'bg-[#fbbf24] text-[#0b090e]'
                }`}
              >
                {isSpinning ? 'GIRANDO 777...' : '[ESPACIO] GIRAR 777'}
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Modals */}
      {screen === 'CASINO_MAP' && (
        <CasinoMapModal
          currentCasinoIndex={casinoIndex}
          destroyedCasinos={destroyedCasinos}
          luck={luck}
          pauseBroken={pauseBroken}
          linesConfig={linesConfig}
          onAdvanceNextCasino={handleAdvanceNextCasino}
        />
      )}

      {showCatalog && <CatalogModal onClose={() => setShowCatalog(false)} />}

      {isPaused && !pauseBroken && (
        <PauseModal
          casinoName={casinoMeta.name}
          score={score}
          luck={luck}
          onResume={() => setIsPaused(false)}
          onAbandon={() => {
            setIsPaused(false);
            setScreen('CONTRACT');
          }}
        />
      )}
    </div>
  );
}

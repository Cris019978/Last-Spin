import React, { useEffect, useRef, useState } from 'react';
import { sound } from '../utils/sound';

interface MiniShooterCanvasProps {
  bossName: string;
  bossHp: number;
  bossMaxHp: number;
  phase2: boolean;
  onFinish: (totalDamageDealt: number, totalDamageTaken: number) => void;
}

interface Bullet {
  x: number;
  y: number;
  vy: number;
  fromPlayer: boolean;
  dmg: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

const CANVAS_W = 320;
const CANVAS_H = 190;
const DURATION_MS = 5200;

export const MiniShooterCanvas: React.FC<MiniShooterCanvasProps> = ({
  bossName,
  bossHp,
  bossMaxHp,
  phase2,
  onFinish,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [timeLeftMs, setTimeLeftMs] = useState(DURATION_MS);
  const [dealtDisplay, setDealtDisplay] = useState(0);
  const [localBossHp, setLocalBossHp] = useState(bossHp);

  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let elapsedMs = 0;
    let finished = false;

    let playerX = CANVAS_W / 2;
    const playerY = CANVAS_H - 18;
    let playerHitFlash = 0;

    let bossX = CANVAS_W / 2;
    let bossDir = phase2 ? 115 : 82;
    const bossY = 26;
    let bossFlash = 0;
    let currentBossHp = bossHp;

    let fireCooldown = 0;
    let bossFireCooldown = 0.45;
    let damageDealt = 0;
    let damageTaken = 0;

    const bullets: Bullet[] = [];
    const sparks: Spark[] = [];
    const keys = { left: false, right: false };
    let pointerX: number | null = null;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
    };

    const handleBlur = () => {
      keys.left = false;
      keys.right = false;
      pointerX = null;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0) return;
      const normX = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
      pointerX = Math.max(16, Math.min(CANVAS_W - 16, normX));
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    canvas.addEventListener('pointermove', handlePointerMove);

    const spawnSparks = (x: number, y: number, color: string, count = 6) => {
      for (let i = 0; i < count; i++) {
        sparks.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 140,
          vy: (Math.random() - 0.5) * 140,
          life: 0.22 + Math.random() * 0.15,
          color,
        });
      }
    };

    const finishGame = () => {
      if (finished) return;
      finished = true;
      onFinishRef.current(damageDealt, damageTaken);
    };

    const step = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(rawDt, 0.05);

      elapsedMs += dt * 1000;
      const remaining = Math.max(0, DURATION_MS - elapsedMs);
      setTimeLeftMs(remaining);

      // Player movement
      const speed = 195;
      if (keys.left) {
        playerX -= speed * dt;
        pointerX = null;
      }
      if (keys.right) {
        playerX += speed * dt;
        pointerX = null;
      }
      if (pointerX !== null) {
        const diff = pointerX - playerX;
        playerX += diff * Math.min(1, dt * 16);
      }
      playerX = Math.max(14, Math.min(CANVAS_W - 14, playerX));

      // Auto-fire crisp pixel shots upward
      fireCooldown -= dt;
      if (fireCooldown <= 0) {
        fireCooldown = 0.13;
        bullets.push({
          x: playerX,
          y: playerY - 8,
          vy: -250,
          fromPlayer: true,
          dmg: 6,
        });
        sound.playLaser();
      }

      // Boss horizontal movement
      bossX += bossDir * dt;
      if (bossX > CANVAS_W - 24) {
        bossX = CANVAS_W - 24;
        bossDir = -Math.abs(bossDir);
      } else if (bossX < 24) {
        bossX = 24;
        bossDir = Math.abs(bossDir);
      }

      // Boss fires downward hazards
      bossFireCooldown -= dt;
      if (bossFireCooldown <= 0) {
        bossFireCooldown = phase2 ? 0.38 : 0.58;
        bullets.push({
          x: bossX + (Math.random() - 0.5) * 14,
          y: bossY + 14,
          vy: phase2 ? 145 : 115,
          fromPlayer: false,
          dmg: phase2 ? 7 : 5,
        });
      }

      if (bossFlash > 0) bossFlash -= dt;
      if (playerHitFlash > 0) playerHitFlash -= dt;

      // Update bullets
      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.y += b.vy * dt;

        if (b.y < -8 || b.y > CANVAS_H + 8) {
          bullets.splice(i, 1);
          continue;
        }

        if (b.fromPlayer) {
          if (Math.abs(b.x - bossX) <= 18 && Math.abs(b.y - bossY) <= 14) {
            bullets.splice(i, 1);
            damageDealt += b.dmg;
            currentBossHp = Math.max(0, currentBossHp - b.dmg);
            bossFlash = 0.08;
            setDealtDisplay(damageDealt);
            setLocalBossHp(currentBossHp);
            spawnSparks(b.x, b.y, '#fbbf24', 5);
            if (currentBossHp <= 0) {
              finishGame();
              return;
            }
          }
        } else {
          if (Math.abs(b.x - playerX) <= 10 && Math.abs(b.y - playerY) <= 9) {
            bullets.splice(i, 1);
            damageTaken += b.dmg;
            playerHitFlash = 0.14;
            sound.playHit();
            spawnSparks(playerX, playerY, '#e11d48', 7);
          }
        }
      }

      // Update sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
        if (s.life <= 0) sparks.splice(i, 1);
      }

      // Render crisp pixel frame
      ctx.fillStyle = '#0b090e';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Pixel grid floor lines
      ctx.fillStyle = '#181121';
      for (let gx = 0; gx < CANVAS_W; gx += 16) {
        ctx.fillRect(gx, 0, 1, CANVAS_H);
      }
      for (let gy = 0; gy < CANVAS_H; gy += 16) {
        ctx.fillRect(0, gy, CANVAS_W, 1);
      }

      // Draw Boss Pixel Target
      const bx = Math.round(bossX - 16);
      const by = Math.round(bossY - 12);
      ctx.fillStyle = bossFlash > 0 ? '#ffffff' : phase2 ? '#e11d48' : '#7f1d1d';
      ctx.fillRect(bx, by, 32, 22);
      ctx.fillStyle = bossFlash > 0 ? '#ffffff' : '#fbbf24';
      ctx.fillRect(bx + 6, by + 6, 5, 5);
      ctx.fillRect(bx + 21, by + 6, 5, 5);
      ctx.fillStyle = '#000000';
      ctx.fillRect(bx + 8, by + 15, 16, 3);

      // Draw Player Pixel Gunner
      const px = Math.round(playerX - 10);
      const py = Math.round(playerY - 6);
      ctx.fillStyle = playerHitFlash > 0 ? '#ef4444' : '#38bdf8';
      ctx.fillRect(px, py + 4, 20, 8);
      ctx.fillStyle = playerHitFlash > 0 ? '#ffffff' : '#fbbf24';
      ctx.fillRect(px + 7, py, 6, 6);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(px + 9, py - 3, 2, 4);

      // Draw Bullets
      for (const b of bullets) {
        if (b.fromPlayer) {
          ctx.fillStyle = '#fde047';
          ctx.fillRect(Math.round(b.x - 1), Math.round(b.y - 4), 3, 7);
        } else {
          ctx.fillStyle = '#ff2a4b';
          ctx.fillRect(Math.round(b.x - 3), Math.round(b.y - 3), 6, 6);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(Math.round(b.x - 1), Math.round(b.y - 1), 2, 2);
        }
      }

      // Draw Sparks
      for (const s of sparks) {
        ctx.fillStyle = s.color;
        ctx.fillRect(Math.round(s.x), Math.round(s.y), 3, 3);
      }

      if (remaining <= 0) {
        finishGame();
        return;
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      canvas.removeEventListener('pointermove', handlePointerMove);
    };
  }, [bossHp, phase2]);

  const pctTime = Math.round((timeLeftMs / DURATION_MS) * 100);
  const pctBoss = Math.max(0, Math.round((localBossHp / bossMaxHp) * 100));

  return (
    <div className="pixel-box-gold bg-[#140e1a] p-3 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="font-black text-[#fbbf24]">
          ¡MINI SHOOTER ACTIVADO POR AZAR!
        </div>
        <div className="text-[#f5efe6] tabular-nums font-bold">
          DAÑO: <span className="text-[#22c55e]">-{dealtDisplay} HP</span> · {(timeLeftMs / 1000).toFixed(1)}s
        </div>
      </div>

      {/* Time & Boss HP Mini Bars */}
      <div className="grid grid-cols-2 gap-2 text-[11px]">
        <div className="bg-[#0b090e] border-2 border-[#463854] p-1">
          <div className="flex justify-between mb-1">
            <span className="text-[#a89bb5]">{bossName}</span>
            <span className="tabular-nums font-bold text-[#fb7185]">{localBossHp}/{bossMaxHp}</span>
          </div>
          <div className="h-2 bg-[#231b2b]">
            <div className="h-full bg-[#e11d48]" style={{ width: `${pctBoss}%` }} />
          </div>
        </div>
        <div className="bg-[#0b090e] border-2 border-[#463854] p-1">
          <div className="flex justify-between mb-1">
            <span className="text-[#a89bb5]">TIEMPO DE FUEGO</span>
            <span className="tabular-nums font-bold text-[#fbbf24]">{pctTime}%</span>
          </div>
          <div className="h-2 bg-[#231b2b]">
            <div className="h-full bg-[#fbbf24]" style={{ width: `${pctTime}%` }} />
          </div>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={CANVAS_W}
        height={CANVAS_H}
        className="w-full h-52 sm:h-60 bg-[#0b090e] border-2 border-[#463854] pixelated cursor-crosshair touch-none"
      />

      <div className="text-[11px] text-center text-[#a89bb5]">
        Mueve con <span className="text-[#f5efe6] font-bold">A / D</span>, Flechas o Ratón · Esquiva las fichas rojas
      </div>
    </div>
  );
};

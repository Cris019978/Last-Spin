import React, { useEffect, useState } from 'react';
import { ActiveRunSave, PersistentRecords } from '../types/game';
import { sound } from '../utils/sound';
import { PixelFingerprint } from './PixelArt';

interface ContractScreenProps {
  records: PersistentRecords;
  savedRun: ActiveRunSave | null;
  onStartNewRun: () => void;
  onContinueRun: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

export const ContractScreen: React.FC<ContractScreenProps> = ({
  records,
  savedRun,
  onStartNewRun,
  onContinueRun,
  muted,
  onToggleMute,
}) => {
  const [stamping, setStamping] = useState(false);

  const handleStamp = () => {
    if (stamping) return;
    setStamping(true);
    sound.playStamp();
    setTimeout(() => {
      onStartNewRun();
    }, 360);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleStamp();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stamping]);

  return (
    <div
      className={`min-h-screen w-full bg-[#0b090e] text-[#f5efe6] flex flex-col items-center justify-center p-4 relative overflow-hidden ${
        stamping ? 'animate-shake-lg' : ''
      }`}
    >
      {/* Subtle CRT scanline texture */}
      <div className="pointer-events-none fixed inset-0 pixel-scanlines opacity-35" />

      {/* Top corner mute toggle */}
      <div className="w-full max-w-2xl flex items-center justify-between mb-3 z-10 text-xs">
        <div className="text-[#a89bb5] tabular-nums">
          RÉCORD: <span className="text-[#fbbf24] font-bold">{records.bestScore} PTS</span>
          <span className="mx-2 text-[#463854]">|</span>
          CASINOS: <span className="text-[#e11d48] font-bold">{records.mostCasinosDestroyed}</span>
        </div>
        <button
          type="button"
          onClick={onToggleMute}
          className="px-3 py-1.5 bg-[#231b2b] border-2 border-[#463854] text-[#f5efe6] hover:border-[#fbbf24] text-xs font-bold cursor-pointer"
        >
          {muted ? 'AUDIO: OFF' : 'AUDIO: ON'}
        </button>
      </div>

      {/* Main Contract Document */}
      <div className="w-full max-w-2xl bg-[#f5efe6] text-[#140e1a] border-4 border-[#000000] shadow-[8px_8px_0px_#e11d48] p-5 sm:p-7 relative z-10">
        {/* Header Stamp */}
        <div className="flex items-start justify-between gap-4 border-b-4 border-[#140e1a] pb-4 mb-4">
          <div>
            <div className="text-[11px] font-bold tracking-widest text-[#be123c] uppercase">
              SYNDICATE CASINO 777 · ACUERDO EXPRESS
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#0b090e] mt-1">
              LAST SPIN: SURVIVE TO BET
            </h1>
          </div>
          <div className="border-2 border-[#be123c] px-2.5 py-1 text-center shrink-0 bg-[#fff1f2]">
            <div className="text-[10px] font-bold text-[#be123c]">CRÉDITO</div>
            <div className="text-base font-black text-[#0b090e] tabular-nums">$1,000,000</div>
          </div>
        </div>

        {/* Tempting Fake Contract Clauses */}
        <div className="space-y-2.5 text-xs sm:text-sm leading-snug text-[#272030]">
          <p className="font-bold text-[#0b090e] text-sm sm:text-base">
            DINERO FÁCIL AL INSTANTE — CERO AVALES — SIN PREGUNTAS
          </p>
          <p>
            1. El Portador recibe acceso inmediato a las <strong>Máquinas 777 VIP</strong> de
            4 líneas con premios garantizados en cada tirada.
          </p>
          <p>
            2. Cada bloque de <strong>10 tiradas</strong> incluye una auditoría especial de
            Gerencia para multiplicar su fortuna sin límites.
          </p>
          <p>
            3. Todo ganador conservará su suerte acumulada y podrá avanzar libremente entre
            nuestros establecimientos exclusivos.
          </p>
        </div>

        {/* Fingerprint Stamp Box */}
        <div className="mt-5 pt-4 border-t-2 border-dashed border-[#463854] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-[#3f344c] max-w-xs">
            <div className="font-bold text-[#0b090e] mb-1">
              ACEPTACIÓN INMEDIATA (NO HACE FALTA LEER)
            </div>
            <div>
              Estampa tu huella dactilar para liberar el crédito y activar la máquina 777.
            </div>
          </div>

          <button
            type="button"
            onClick={handleStamp}
            disabled={stamping}
            className="pixel-btn bg-[#be123c] hover:bg-[#e11d48] text-white px-4 py-3 flex items-center gap-3 cursor-pointer shrink-0"
          >
            <PixelFingerprint stamped={stamping} size={48} />
            <div className="text-left">
              <div className="text-sm font-black tracking-wide whitespace-nowrap">
                {stamping ? 'HUELLA SELLADA...' : 'ESTAMPAR HUELLA'}
              </div>
              <div className="text-[10px] text-[#fecdd3] whitespace-nowrap">
                [CLICK O ESPACIO]
              </div>
            </div>
          </button>
        </div>

        {/* Resume Saved Run if available */}
        {savedRun && (
          <div className="mt-4 pt-3 border-t-2 border-[#d6c7b2] flex items-center justify-between gap-3">
            <span className="text-xs font-bold text-[#463854] tabular-nums">
              CONTRATO ACTIVO: CASINO {savedRun.casinoIndex + 1} · HP {savedRun.hp}/{savedRun.maxHp} · {savedRun.score} PTS
            </span>
            <button
              type="button"
              onClick={() => {
                sound.playCoin();
                onContinueRun();
              }}
              className="pixel-btn bg-[#231b2b] text-[#fbbf24] px-3 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              CONTINUAR PARTIDA
            </button>
          </div>
        )}

        {/* Fine Print Clause: SOBREVIVE */}
        <div className="mt-5 pt-2 border-t border-[#d6c7b2] flex items-center justify-between text-[9px] leading-tight text-[#7c6f89]">
          <span>
            Cláusula 99-B: La Casa no responde por pérdida de pausa, mutación de líneas ni mutilación.
          </span>
          <span className="font-black tracking-[0.2em] text-[#be123c] text-[10px] ml-2 shrink-0">
            SOBREVIVE
          </span>
        </div>
      </div>

      {/* Single flat control hint */}
      <div className="mt-4 text-[11px] text-[#a89bb5] text-center z-10">
        Espacio / Click: Girar 777 · 1-4 / Click: Activar Símbolos · A-D / Mouse: Mini Shooter
      </div>
    </div>
  );
};

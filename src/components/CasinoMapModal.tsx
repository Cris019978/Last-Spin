import React from 'react';
import { CASINOS, getCasinoMeta } from '../data/gameData';
import { LineConfig } from '../types/game';
import { PixelCasinoBuilding } from './PixelArt';

interface CasinoMapModalProps {
  currentCasinoIndex: number;
  destroyedCasinos: number[];
  luck: number;
  pauseBroken: boolean;
  linesConfig: LineConfig[];
  onAdvanceNextCasino: () => void;
}

export const CasinoMapModal: React.FC<CasinoMapModalProps> = ({
  currentCasinoIndex,
  destroyedCasinos,
  luck,
  pauseBroken,
  linesConfig,
  onAdvanceNextCasino,
}) => {
  const nextIndex = currentCasinoIndex + 1;
  const nextCasino = getCasinoMeta(nextIndex);

  // Show the 5 core casinos (or slide window if playing endless loop)
  const nodesToDisplay =
    nextIndex < CASINOS.length
      ? CASINOS.map((c) => c.index)
      : [nextIndex - 3, nextIndex - 2, nextIndex - 1, nextIndex, nextIndex + 1];

  return (
    <div className="fixed inset-0 z-50 bg-[#0b090e]/95 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl pixel-box bg-[#16111c] p-5 sm:p-6 flex flex-col gap-5 max-h-[92vh] overflow-y-auto">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#463854] pb-3">
          <div>
            <div className="text-xs font-bold text-[#ef4444]">CASINO DESTRUIDO</div>
            <h2 className="text-xl sm:text-2xl font-black text-[#f5efe6]">
              MAPA DE CASINOS · SIGUIENTE APUESTA
            </h2>
          </div>
          <div className="text-right text-xs tabular-nums">
            <div className="text-[#fbbf24] font-bold">SUERTE: {luck.toFixed(1)}x (+0.5)</div>
            <div className={pauseBroken ? 'text-[#fb7185] font-bold' : 'text-[#22c55e] font-bold'}>
              {pauseBroken ? 'PAUSA: ROTA (SACA [II])' : 'PAUSA: OPERATIVA'}
            </div>
          </div>
        </div>

        {/* Pixel Art Casino Progression Map */}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {nodesToDisplay.map((idx) => {
            const meta = getCasinoMeta(idx);
            const isDestroyed = destroyedCasinos.includes(idx);
            const isNext = idx === nextIndex;

            return (
              <div
                key={idx}
                className={`p-3 border-2 flex flex-col items-center text-center gap-2 ${
                  isNext
                    ? 'border-[#fbbf24] bg-[#2a1d35]'
                    : isDestroyed
                    ? 'border-[#7f1d1d] bg-[#1a0d12]'
                    : 'border-[#33283d] bg-[#120d17] opacity-70'
                }`}
              >
                <PixelCasinoBuilding
                  destroyed={isDestroyed}
                  active={isNext}
                  size={56}
                />
                <div className="text-[11px] font-black leading-tight text-[#f5efe6]">
                  {idx + 1}. {meta.name}
                </div>
                <div
                  className={`text-[10px] font-bold px-1.5 py-0.5 ${
                    isDestroyed
                      ? 'bg-[#7f1d1d] text-[#fecdd3]'
                      : isNext
                      ? 'bg-[#d97706] text-[#0b090e]'
                      : 'bg-[#231b2b] text-[#a89bb5]'
                  }`}
                >
                  {isDestroyed ? 'DESTRUIDO' : isNext ? 'OBJETIVO' : 'BLOQUEADO'}
                </div>
              </div>
            );
          })}
        </div>

        {/* Mutated Lines Summary */}
        <div className="bg-[#0b090e] border-2 border-[#463854] p-3">
          <div className="text-xs font-bold text-[#c084fc] mb-2">
            MUTACIÓN DE LÍNEAS EN LA MÁQUINA 777:
          </div>
          <div className="flex flex-wrap gap-2">
            {linesConfig.map((line) => (
              <div
                key={line.id}
                className="px-2.5 py-1 bg-[#231b2b] border border-[#463854] text-xs font-bold tabular-nums"
              >
                {line.label}:{' '}
                <span className="text-[#fbbf24]">
                  {line.min === line.max ? `${line.max} elem.` : `1-${line.max} elem.`}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Next Target Callout + CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t-2 border-[#463854]">
          <div className="text-xs text-[#a89bb5]">
            <div>
              Próximo Jefe: <strong className="text-[#f5efe6]">{nextCasino.bossName}</strong>
            </div>
            <div className="tabular-nums">
              Escalado de dificultad ×1.5 · 10 tiradas antes de la pelea
            </div>
          </div>

          <button
            type="button"
            onClick={onAdvanceNextCasino}
            className="pixel-btn bg-[#e11d48] text-white px-5 py-3 text-sm font-black cursor-pointer whitespace-nowrap"
          >
            ENTRAR AL CASINO {nextIndex + 1}
          </button>
        </div>
      </div>
    </div>
  );
};

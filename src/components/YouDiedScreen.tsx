import React from 'react';
import { PersistentRecords } from '../types/game';
import { PixelSkull } from './PixelArt';

interface YouDiedScreenProps {
  score: number;
  totalSpins: number;
  bossesDefeated: number;
  destroyedCount: number;
  luck: number;
  casinoName: string;
  records: PersistentRecords;
  onRestartContract: () => void;
}

export const YouDiedScreen: React.FC<YouDiedScreenProps> = ({
  score,
  totalSpins,
  bossesDefeated,
  destroyedCount,
  luck,
  casinoName,
  records,
  onRestartContract,
}) => {
  return (
    <div className="min-h-screen w-full bg-[#090407] text-[#f5efe6] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="pointer-events-none fixed inset-0 pixel-scanlines opacity-50" />

      <div className="w-full max-w-xl pixel-box-red bg-[#14080d] p-6 sm:p-8 flex flex-col items-center text-center gap-5 relative z-10">
        <PixelSkull size={72} />

        <div>
          <h1
            className="text-4xl sm:text-6xl font-black tracking-[0.18em] text-[#e11d48]"
            style={{ textShadow: '4px 4px 0px #000000' }}
          >
            YOU DIED
          </h1>
          <p className="text-xs text-[#fda4af] mt-2">
            EL CONTRATO SE HA COBRADO TU DEUDA EN {casinoName}
          </p>
        </div>

        {/* Summary Grid */}
        <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-2 text-left bg-[#0b0508] border-2 border-[#4c0519] p-3">
          <div>
            <div className="text-[10px] text-[#a89bb5]">PUNTUACIÓN</div>
            <div className="text-base font-black text-[#fbbf24] tabular-nums">{score}</div>
          </div>
          <div>
            <div className="text-[10px] text-[#a89bb5]">CASINOS DESTRUIDOS</div>
            <div className="text-base font-black text-[#e11d48] tabular-nums">{destroyedCount}</div>
          </div>
          <div>
            <div className="text-[10px] text-[#a89bb5]">JEFES VENCIDOS</div>
            <div className="text-base font-black text-[#f5efe6] tabular-nums">{bossesDefeated}</div>
          </div>
          <div>
            <div className="text-[10px] text-[#a89bb5]">TIRADAS TOTALES</div>
            <div className="text-base font-black text-[#f5efe6] tabular-nums">{totalSpins}</div>
          </div>
          <div>
            <div className="text-[10px] text-[#a89bb5]">SUERTE FINAL</div>
            <div className="text-base font-black text-[#22c55e] tabular-nums">{luck.toFixed(1)}x</div>
          </div>
          <div>
            <div className="text-[10px] text-[#a89bb5]">MEJOR RÉCORD</div>
            <div className="text-base font-black text-[#fbbf24] tabular-nums">{records.bestScore}</div>
          </div>
        </div>

        <button
          type="button"
          onClick={onRestartContract}
          className="pixel-btn bg-[#be123c] hover:bg-[#e11d48] text-white px-6 py-3.5 text-sm font-black tracking-wide cursor-pointer w-full sm:w-auto"
        >
          FIRMAR NUEVO CONTRATO
        </button>
      </div>
    </div>
  );
};

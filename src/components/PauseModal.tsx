import React from 'react';

interface PauseModalProps {
  casinoName: string;
  score: number;
  luck: number;
  onResume: () => void;
  onAbandon: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  casinoName,
  score,
  luck,
  onResume,
  onAbandon,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-[#0b090e]/90 flex items-center justify-center p-4">
      <div className="w-full max-w-md pixel-box bg-[#16111c] p-6 flex flex-col gap-4 text-center">
        <div className="text-xs font-bold text-[#fbbf24]">BOTÓN DE PAUSA OPERATIVO</div>
        <h2 className="text-2xl font-black text-[#f5efe6]">JUEGO EN PAUSA</h2>
        <div className="bg-[#0b090e] border-2 border-[#463854] p-3 text-xs space-y-1 tabular-nums">
          <div className="text-[#a89bb5]">{casinoName}</div>
          <div>
            PUNTUACIÓN: <strong className="text-[#fbbf24]">{score}</strong> · SUERTE:{' '}
            <strong className="text-[#22c55e]">{luck.toFixed(1)}x</strong>
          </div>
        </div>
        <div className="flex flex-col gap-2 pt-2">
          <button
            type="button"
            onClick={onResume}
            className="pixel-btn bg-[#22c55e] text-[#0b090e] py-2.5 text-sm font-black cursor-pointer"
          >
            REANUDAR PARTIDA
          </button>
          <button
            type="button"
            onClick={onAbandon}
            className="pixel-btn bg-[#231b2b] text-[#fb7185] py-2 text-xs font-bold cursor-pointer"
          >
            VOLVER AL CONTRATO
          </button>
        </div>
      </div>
    </div>
  );
};

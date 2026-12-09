import React from 'react';
import { INITIAL_25_ITEMS } from '../data/gameData';
import { SymbolCategory } from '../types/game';
import { PixelIcon } from './PixelArt';

interface CatalogModalProps {
  onClose: () => void;
}

const CATEGORIES: { key: SymbolCategory; label: string; color: string; desc: string }[] = [
  {
    key: 'ATAQUE',
    label: 'ATAQUE (RARO)',
    color: 'text-[#fb7185] border-[#be123c]',
    desc: 'Daño directo fuerte contra el jefe.',
  },
  {
    key: 'HABILIDAD',
    label: 'HABILIDAD (RARO · CARA O CRUZ)',
    color: 'text-[#c084fc] border-[#7e22ce]',
    desc: 'Moneda al aire: si sale CARA pega duro; si sale CRUZ te castiga.',
  },
  {
    key: 'DEFENSA',
    label: 'DEFENSA',
    color: 'text-[#38bdf8] border-[#0284c7]',
    desc: 'Acumula escudo para absorber golpes del jefe.',
  },
  {
    key: 'CONTRAS',
    label: 'CONTRAS',
    color: 'text-[#f472b6] border-[#db2777]',
    desc: 'Anula el próximo ataque del jefe y devuelve daño.',
  },
  {
    key: 'CURACION',
    label: 'CURACIÓN',
    color: 'text-[#22c55e] border-[#15803d]',
    desc: 'Recupera HP perdido en combate o antes del jefe.',
  },
];

export const CatalogModal: React.FC<CatalogModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-[#0b090e]/90 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl pixel-box bg-[#16111c] p-5 flex flex-col gap-4 max-h-[88vh]">
        <div className="flex items-center justify-between border-b-2 border-[#463854] pb-3">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-[#fbbf24]">
              CATÁLOGO DE LA 777 (25 ELEMENTOS INICIALES)
            </h2>
            <p className="text-xs text-[#a89bb5]">
              Números: suman puntos fuera de jefe y hacen daño directo durante el combate contra jefe.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn bg-[#231b2b] text-[#f5efe6] px-3 py-1.5 text-xs font-bold cursor-pointer"
          >
            CERRAR
          </button>
        </div>

        <div className="overflow-y-auto pr-1 space-y-4">
          {CATEGORIES.map((cat) => {
            const items = INITIAL_25_ITEMS.filter((i) => i.category === cat.key);
            return (
              <div key={cat.key} className="border-2 border-[#33283d] bg-[#100c14] p-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                  <span className={`text-xs font-black ${cat.color.split(' ')[0]}`}>
                    {cat.label} ({items.length})
                  </span>
                  <span className="text-[11px] text-[#a89bb5]">{cat.desc}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="bg-[#1b1424] border border-[#463854] p-2 flex flex-col gap-1"
                    >
                      <div className="flex items-center gap-2">
                        <PixelIcon iconKey={item.iconKey} size={20} />
                        <span className="text-xs font-bold text-[#f5efe6] leading-tight">
                          {item.name}
                        </span>
                      </div>
                      <p className="text-[10px] text-[#a89bb5] leading-snug">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

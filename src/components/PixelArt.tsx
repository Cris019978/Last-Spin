import React from 'react';

interface PixelIconProps {
  iconKey: string;
  size?: number;
  className?: string;
}

/**
 * Hand-crafted crisp-edge 12x12 pixel art icons using grid-aligned <rect> primitives.
 */
export const PixelIcon: React.FC<PixelIconProps> = ({
  iconKey,
  size = 24,
  className = '',
}) => {
  const renderArt = () => {
    switch (iconKey) {
      // ATAQUE
      case 'knife':
        return (
          <>
            <rect x="8" y="1" width="3" height="2" fill="#e2e8f0" />
            <rect x="7" y="3" width="3" height="2" fill="#cbd5e1" />
            <rect x="6" y="5" width="3" height="2" fill="#94a3b8" />
            <rect x="4" y="6" width="4" height="2" fill="#b45309" />
            <rect x="3" y="8" width="2" height="2" fill="#78350f" />
            <rect x="2" y="9" width="2" height="2" fill="#451a03" />
            <rect x="9" y="2" width="1" height="2" fill="#ef4444" />
          </>
        );
      case 'dart':
        return (
          <>
            <rect x="9" y="2" width="2" height="1" fill="#22c55e" />
            <rect x="7" y="3" width="3" height="2" fill="#94a3b8" />
            <rect x="5" y="5" width="3" height="2" fill="#e11d48" />
            <rect x="3" y="7" width="3" height="2" fill="#fbbf24" />
            <rect x="1" y="8" width="3" height="3" fill="#be123c" />
          </>
        );
      case 'razor_chip':
        return (
          <>
            <rect x="3" y="2" width="6" height="8" fill="#e11d48" />
            <rect x="2" y="3" width="8" height="6" fill="#e11d48" />
            <rect x="4" y="4" width="4" height="4" fill="#f8fafc" />
            <rect x="5" y="5" width="2" height="2" fill="#0f172a" />
            <rect x="1" y="5" width="1" height="2" fill="#cbd5e1" />
            <rect x="10" y="5" width="1" height="2" fill="#cbd5e1" />
            <rect x="5" y="1" width="2" height="1" fill="#cbd5e1" />
            <rect x="5" y="10" width="2" height="1" fill="#cbd5e1" />
          </>
        );
      case 'knuckles':
        return (
          <>
            <rect x="2" y="3" width="8" height="4" fill="#fbbf24" />
            <rect x="3" y="4" width="1" height="2" fill="#0b090e" />
            <rect x="5" y="4" width="1" height="2" fill="#0b090e" />
            <rect x="7" y="4" width="1" height="2" fill="#0b090e" />
            <rect x="9" y="4" width="1" height="2" fill="#0b090e" />
            <rect x="3" y="7" width="6" height="2" fill="#d97706" />
            <rect x="4" y="9" width="4" height="1" fill="#78350f" />
          </>
        );
      case 'cannon':
        return (
          <>
            <rect x="2" y="4" width="8" height="4" fill="#475569" />
            <rect x="9" y="3" width="2" height="6" fill="#1e293b" />
            <rect x="1" y="5" width="2" height="2" fill="#f59e0b" />
            <rect x="3" y="8" width="2" height="3" fill="#78350f" />
            <rect x="6" y="8" width="2" height="3" fill="#78350f" />
            <rect x="10" y="5" width="1" height="2" fill="#ef4444" />
          </>
        );

      // HABILIDAD
      case 'cursed_coin':
        return (
          <>
            <rect x="3" y="2" width="6" height="8" fill="#f59e0b" />
            <rect x="2" y="3" width="8" height="6" fill="#fbbf24" />
            <rect x="4" y="4" width="4" height="4" fill="#7c2d12" />
            <rect x="5" y="5" width="2" height="2" fill="#c084fc" />
          </>
        );
      case 'revolver':
        return (
          <>
            <rect x="3" y="3" width="7" height="2" fill="#cbd5e1" />
            <rect x="4" y="5" width="4" height="2" fill="#64748b" />
            <rect x="2" y="5" width="2" height="5" fill="#78350f" />
            <rect x="5" y="7" width="2" height="2" fill="#94a3b8" />
            <rect x="10" y="3" width="1" height="1" fill="#f43f5e" />
          </>
        );
      case 'double_dice':
        return (
          <>
            <rect x="1" y="2" width="5" height="5" fill="#f8fafc" />
            <rect x="2" y="3" width="1" height="1" fill="#e11d48" />
            <rect x="4" y="5" width="1" height="1" fill="#e11d48" />
            <rect x="6" y="5" width="5" height="5" fill="#c084fc" />
            <rect x="7" y="6" width="1" height="1" fill="#ffffff" />
            <rect x="9" y="8" width="1" height="1" fill="#ffffff" />
          </>
        );
      case 'ace_blade':
        return (
          <>
            <rect x="3" y="1" width="6" height="10" fill="#f8fafc" />
            <rect x="5" y="3" width="2" height="2" fill="#0f172a" />
            <rect x="4" y="5" width="4" height="2" fill="#0f172a" />
            <rect x="5" y="7" width="2" height="2" fill="#e11d48" />
          </>
        );
      case 'skull_contract':
        return (
          <>
            <rect x="3" y="2" width="6" height="6" fill="#e2e8f0" />
            <rect x="4" y="4" width="1" height="2" fill="#c084fc" />
            <rect x="7" y="4" width="1" height="2" fill="#c084fc" />
            <rect x="4" y="8" width="4" height="2" fill="#cbd5e1" />
            <rect x="5" y="9" width="1" height="1" fill="#0f172a" />
          </>
        );

      // DEFENSA
      case 'shield_chip':
      case 'vest':
      case 'table_cover':
      case 'dice_wall':
      case 'safe_box':
        return (
          <>
            <rect x="2" y="2" width="8" height="4" fill="#38bdf8" />
            <rect x="3" y="6" width="6" height="3" fill="#0284c7" />
            <rect x="4" y="9" width="4" height="2" fill="#0369a1" />
            <rect x="4" y="3" width="4" height="3" fill="#e0f2fe" />
            <rect x="5" y="4" width="2" height="3" fill="#0284c7" />
          </>
        );

      // CONTRAS
      case 'mirror':
      case 'bear_trap':
      case 'marked_card':
      case 'ricochet':
      case 'smoke_parry':
        return (
          <>
            <rect x="2" y="4" width="4" height="2" fill="#c084fc" />
            <rect x="6" y="2" width="4" height="2" fill="#f472b6" />
            <rect x="8" y="4" width="2" height="4" fill="#a855f7" />
            <rect x="2" y="7" width="5" height="2" fill="#e879f9" />
            <rect x="1" y="5" width="2" height="3" fill="#f0abfc" />
            <rect x="5" y="9" width="4" height="1" fill="#7e22ce" />
          </>
        );

      // CURACION
      case 'whisky':
      case 'bandage':
      case 'pill':
      case 'medkit':
      case 'syringe':
        return (
          <>
            <rect x="2" y="2" width="8" height="8" fill="#10b981" />
            <rect x="5" y="3" width="2" height="6" fill="#ecfdf5" />
            <rect x="3" y="5" width="6" height="2" fill="#ecfdf5" />
          </>
        );

      // MINI SHOOTER
      case 'mini_shooter':
        return (
          <>
            <rect x="5" y="1" width="2" height="2" fill="#fbbf24" />
            <rect x="4" y="3" width="4" height="3" fill="#f43f5e" />
            <rect x="2" y="6" width="8" height="3" fill="#e11d48" />
            <rect x="1" y="8" width="2" height="2" fill="#fbbf24" />
            <rect x="9" y="8" width="2" height="2" fill="#fbbf24" />
            <rect x="5" y="7" width="2" height="3" fill="#fef08a" />
          </>
        );

      // REPARAR PAUSA
      case 'repair_pause':
        return (
          <>
            <rect x="2" y="2" width="8" height="8" fill="#f59e0b" />
            <rect x="3" y="3" width="6" height="6" fill="#1c1917" />
            <rect x="4" y="4" width="1" height="4" fill="#fde047" />
            <rect x="7" y="4" width="1" height="4" fill="#fde047" />
          </>
        );

      default:
        return (
          <>
            <rect x="3" y="2" width="6" height="8" fill="#fbbf24" />
            <rect x="4" y="3" width="4" height="6" fill="#78350f" />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {renderArt()}
    </svg>
  );
};

interface BossSpriteProps {
  spriteKey: string;
  phase2: boolean;
  isWindingUp: boolean;
  isHit: boolean;
  size?: number;
}

export const PixelBossSprite: React.FC<BossSpriteProps> = ({
  spriteKey,
  phase2,
  isWindingUp,
  isHit,
  size = 128,
}) => {
  const eyeColor = isHit ? '#ffffff' : phase2 ? '#ff1e42' : '#fbbf24';
  const bodyPrimary = isHit
    ? '#ffffff'
    : spriteKey === 'croupier'
    ? '#1e293b'
    : spriteKey === 'spade_queen'
    ? '#4c1d95'
    : spriteKey === 'banker'
    ? '#78350f'
    : spriteKey === 'shark'
    ? '#334155'
    : '#7f1d1d';

  const bodyAccent = isHit
    ? '#ffffff'
    : phase2
    ? '#e11d48'
    : spriteKey === 'banker'
    ? '#fbbf24'
    : '#be123c';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`transition-transform duration-75 ${
        isWindingUp ? 'scale-110 -translate-y-1' : 'scale-100'
      }`}
      aria-hidden="true"
    >
      {/* Phase 2 aura pixels */}
      {phase2 && !isHit && (
        <>
          <rect x="2" y="1" width="1" height="2" fill="#ff2a4b" />
          <rect x="13" y="1" width="1" height="2" fill="#ff2a4b" />
          <rect x="1" y="5" width="1" height="3" fill="#fb7185" />
          <rect x="14" y="5" width="1" height="3" fill="#fb7185" />
        </>
      )}

      {/* Hat / Crown */}
      <rect x="4" y="1" width="8" height="2" fill={bodyAccent} />
      <rect x="3" y="3" width="10" height="1" fill="#000000" />

      {/* Head */}
      <rect x="4" y="4" width="8" height="5" fill={isHit ? '#ffffff' : '#d6c7b2'} />
      <rect x="3" y="5" width="1" height="3" fill={isHit ? '#ffffff' : '#a89984'} />
      <rect x="12" y="5" width="1" height="3" fill={isHit ? '#ffffff' : '#a89984'} />

      {/* Eyes */}
      <rect x="5" y="5" width="2" height="2" fill="#0b090e" />
      <rect x="9" y="5" width="2" height="2" fill="#0b090e" />
      <rect x="5" y="6" width="1" height="1" fill={eyeColor} />
      <rect x="10" y="6" width="1" height="1" fill={eyeColor} />

      {/* Snarl / Teeth */}
      <rect x="5" y="8" width="6" height="1" fill="#0b090e" />
      <rect x="6" y="8" width="1" height="1" fill="#f8fafc" />
      <rect x="9" y="8" width="1" height="1" fill="#f8fafc" />

      {/* Suit Torso */}
      <rect x="3" y="9" width="10" height="6" fill={bodyPrimary} />
      <rect x="7" y="9" width="2" height="5" fill={bodyAccent} />

      {/* Arms / Windup Claws */}
      {isWindingUp ? (
        <>
          <rect x="1" y="7" width="2" height="4" fill={bodyAccent} />
          <rect x="13" y="7" width="2" height="4" fill={bodyAccent} />
          <rect x="1" y="6" width="2" height="1" fill="#fbbf24" />
          <rect x="13" y="6" width="2" height="1" fill="#fbbf24" />
        </>
      ) : (
        <>
          <rect x="1" y="10" width="2" height="4" fill={bodyPrimary} />
          <rect x="13" y="10" width="2" height="4" fill={bodyPrimary} />
        </>
      )}
    </svg>
  );
};

export const PixelFingerprint: React.FC<{ stamped?: boolean; size?: number }> = ({
  stamped = false,
  size = 72,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect width="16" height="16" fill={stamped ? '#4c0519' : '#1c1524'} />
    <rect x="5" y="2" width="6" height="1" fill={stamped ? '#fb7185' : '#e11d48'} />
    <rect x="3" y="3" width="2" height="1" fill={stamped ? '#fb7185' : '#e11d48'} />
    <rect x="11" y="3" width="2" height="1" fill={stamped ? '#fb7185' : '#e11d48'} />
    <rect x="2" y="4" width="1" height="7" fill={stamped ? '#fb7185' : '#e11d48'} />
    <rect x="13" y="4" width="1" height="7" fill={stamped ? '#fb7185' : '#e11d48'} />
    <rect x="4" y="4" width="8" height="1" fill={stamped ? '#fda4af' : '#be123c'} />
    <rect x="4" y="6" width="1" height="5" fill={stamped ? '#fb7185' : '#e11d48'} />
    <rect x="11" y="6" width="1" height="5" fill={stamped ? '#fb7185' : '#e11d48'} />
    <rect x="6" y="6" width="4" height="1" fill={stamped ? '#fecdd3' : '#e11d48'} />
    <rect x="6" y="8" width="1" height="4" fill={stamped ? '#fb7185' : '#e11d48'} />
    <rect x="9" y="8" width="1" height="4" fill={stamped ? '#fb7185' : '#e11d48'} />
    <rect x="7" y="9" width="2" height="4" fill={stamped ? '#fecdd3' : '#f43f5e'} />
    <rect x="4" y="13" width="8" height="1" fill={stamped ? '#fb7185' : '#be123c'} />
  </svg>
);

export const PixelCasinoBuilding: React.FC<{
  destroyed: boolean;
  active: boolean;
  size?: number;
}> = ({ destroyed, active, size = 64 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {destroyed ? (
      <>
        {/* Ruined burning casino */}
        <rect x="2" y="10" width="12" height="5" fill="#27272a" />
        <rect x="3" y="8" width="3" height="2" fill="#3f3f46" />
        <rect x="10" y="9" width="4" height="1" fill="#3f3f46" />
        <rect x="4" y="12" width="2" height="3" fill="#09090b" />
        <rect x="10" y="11" width="2" height="2" fill="#09090b" />
        {/* Pixel flames */}
        <rect x="5" y="6" width="2" height="3" fill="#ef4444" />
        <rect x="6" y="4" width="1" height="2" fill="#fbbf24" />
        <rect x="9" y="7" width="2" height="2" fill="#f97316" />
        <rect x="10" y="5" width="1" height="2" fill="#fde047" />
        {/* Rubble */}
        <rect x="1" y="14" width="2" height="1" fill="#52525b" />
        <rect x="13" y="14" width="2" height="1" fill="#52525b" />
      </>
    ) : (
      <>
        {/* Standing neon casino */}
        <rect x="4" y="1" width="8" height="3" fill={active ? '#e11d48' : '#3f3f46'} />
        <rect x="5" y="2" width="6" height="1" fill={active ? '#fde047' : '#71717a'} />
        <rect x="2" y="4" width="12" height="11" fill={active ? '#231b2b' : '#18181b'} />
        <rect x="4" y="6" width="2" height="2" fill={active ? '#fbbf24' : '#52525b'} />
        <rect x="10" y="6" width="2" height="2" fill={active ? '#fbbf24' : '#52525b'} />
        <rect x="4" y="9" width="2" height="2" fill={active ? '#38bdf8' : '#52525b'} />
        <rect x="10" y="9" width="2" height="2" fill={active ? '#38bdf8' : '#52525b'} />
        <rect x="7" y="11" width="2" height="4" fill={active ? '#f43f5e' : '#27272a'} />
      </>
    )}
  </svg>
);

export const PixelSkull: React.FC<{ size?: number }> = ({ size = 64 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="4" y="2" width="8" height="2" fill="#f5efe6" />
    <rect x="3" y="4" width="10" height="6" fill="#f5efe6" />
    <rect x="4" y="6" width="3" height="2" fill="#0b090e" />
    <rect x="9" y="6" width="3" height="2" fill="#0b090e" />
    <rect x="5" y="7" width="1" height="1" fill="#e11d48" />
    <rect x="10" y="7" width="1" height="1" fill="#e11d48" />
    <rect x="7" y="8" width="2" height="1" fill="#0b090e" />
    <rect x="4" y="10" width="8" height="3" fill="#d6c7b2" />
    <rect x="5" y="11" width="1" height="2" fill="#0b090e" />
    <rect x="7" y="11" width="1" height="2" fill="#0b090e" />
    <rect x="9" y="11" width="1" height="2" fill="#0b090e" />
    <rect x="11" y="11" width="1" height="2" fill="#0b090e" />
  </svg>
);

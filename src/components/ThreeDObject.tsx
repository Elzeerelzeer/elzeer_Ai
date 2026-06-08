import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { playTapSound } from '../utils/audio';

interface ThreeDObjectProps {
  type: 'cube' | 'sphere' | 'pyramid';
  color: 'gold' | 'emerald' | 'crimson' | 'indigo' | 'amber';
  label: string;
  index: number;
  isCounted: boolean;
  onCount: () => void;
}

const COLOR_MAP = {
  gold: {
    base: 'bg-amber-400 border-amber-300',
    front: 'bg-amber-400/90 text-amber-950 border border-amber-300/40',
    back: 'bg-amber-600 border border-amber-700/50',
    left: 'bg-amber-500 border border-amber-600/50',
    right: 'bg-amber-500 border border-amber-400/50',
    top: 'bg-amber-300 border border-amber-200/50',
    bottom: 'bg-amber-700 border border-amber-800/50',
    glow: 'shadow-[0_0_20px_rgba(245,158,11,0.55)]',
    radial: 'from-amber-300 via-amber-500 to-amber-700',
  },
  emerald: {
    base: 'bg-emerald-400 border-emerald-300',
    front: 'bg-emerald-400/90 text-emerald-950 border border-emerald-300/40',
    back: 'bg-emerald-600 border border-emerald-700/50',
    left: 'bg-emerald-500 border border-emerald-600/50',
    right: 'bg-emerald-500 border border-emerald-400/50',
    top: 'bg-emerald-300 border border-emerald-200/50',
    bottom: 'bg-emerald-700 border border-emerald-800/50',
    glow: 'shadow-[0_0_20px_rgba(16,185,129,0.55)]',
    radial: 'from-emerald-300 via-emerald-500 to-emerald-700',
  },
  crimson: {
    base: 'bg-rose-400 border-rose-300',
    front: 'bg-rose-400/90 text-rose-950 border border-rose-300/40',
    back: 'bg-rose-600 border border-rose-700/30',
    left: 'bg-rose-500 border border-rose-600/40',
    right: 'bg-rose-500 border border-rose-400/40',
    top: 'bg-rose-300 border border-rose-200/50',
    bottom: 'bg-rose-700 border border-rose-800/40',
    glow: 'shadow-[0_0_20px_rgba(244,63,94,0.55)]',
    radial: 'from-rose-400 via-rose-500 to-rose-700',
  },
  indigo: {
    base: 'bg-indigo-400 border-indigo-300',
    front: 'bg-indigo-400/90 text-indigo-950 border border-indigo-300/40',
    back: 'bg-indigo-600 border border-indigo-700/30',
    left: 'bg-indigo-500 border border-indigo-600/40',
    right: 'bg-indigo-500 border border-indigo-400/40',
    top: 'bg-indigo-300 border border-indigo-200/50',
    bottom: 'bg-indigo-700 border border-indigo-800/40',
    glow: 'shadow-[0_0_20px_rgba(99,102,241,0.55)]',
    radial: 'from-indigo-300 via-indigo-500 to-indigo-700',
  },
  amber: {
    base: 'bg-orange-400 border-orange-300',
    front: 'bg-orange-400/90 text-orange-950 border border-orange-300/40',
    back: 'bg-orange-600 border border-orange-700/30',
    left: 'bg-orange-500 border border-orange-600/40',
    right: 'bg-orange-500 border border-orange-400/40',
    top: 'bg-orange-300 border border-orange-200/50',
    bottom: 'bg-orange-700 border border-orange-800/40',
    glow: 'shadow-[0_0_20px_rgba(249,115,22,0.55)]',
    radial: 'from-orange-300 via-orange-500 to-orange-700',
  },
};

export const ThreeDObject: React.FC<ThreeDObjectProps> = ({
  type,
  color,
  label,
  index,
  isCounted,
  onCount,
}) => {
  const [spinMultiplier, setSpinMultiplier] = useState(1);
  const colorScheme = COLOR_MAP[color] || COLOR_MAP.gold;

  const handleClick = () => {
    // Play tone based on count index for harmonic melody reinforcement
    playTapSound(index);
    setSpinMultiplier((prev) => prev + 1.5);
    setTimeout(() => {
      setSpinMultiplier((prev) => Math.max(1, prev - 1.5));
    }, 1200);
    onCount();
  };

  // Cube Style definitions
  const cubeFaceStyle = "absolute w-full h-full flex items-center justify-center rounded-xl text-lg font-bold select-none backface-hidden transition-all duration-300";

  return (
    <div className="relative w-20 h-20 flex items-center justify-center m-3">
      {/* Tap visual ripple */}
      <AnimatePresence>
        {isCounted && (
          <motion.div
            initial={{ scale: 0.6, opacity: 0.8 }}
            animate={{ scale: 1.8, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className={`absolute inset-0 rounded-full border-4 border-current pointer-events-none z-10 ${
              color === 'gold' ? 'text-amber-400' :
              color === 'emerald' ? 'text-emerald-400' :
              color === 'crimson' ? 'text-rose-400' :
              color === 'indigo' ? 'text-indigo-400' : 'text-orange-400'
            }`}
          />
        )}
      </AnimatePresence>

      {/* Floating 3D Anchor */}
      <motion.div
        className="w-16 h-16 cursor-pointer relative style-3d scene-container"
        onClick={handleClick}
        whileHover={{ scale: 1.12 }}
        whileTap={{ scale: 0.9 }}
        style={{ perspective: '800px' }}
      >
        {/* Shape-specific rendering using neat CSS-3D or custom 3D intersections */}
        <motion.div
          className="w-full h-full threed-object-wrapper relative"
          animate={{
            rotateY: (isCounted ? 360 : 0) + (spinMultiplier > 1 ? spinMultiplier * 180 : 0),
            y: [0, -6, 0]
          }}
          transition={{
            rotateY: { type: 'spring', stiffness: 120, damping: 15 },
            y: { repeat: Infinity, duration: 3 + (index % 3), ease: "easeInOut" }
          }}
        >
          {/* CUBE (مكعب ثلاثي الأبعاد) */}
          {type === 'cube' && (
            <div className="w-full h-full relative" style={{ transformStyle: 'preserve-3d' }}>
              {/* Front Face */}
              <div
                className={`${cubeFaceStyle} ${colorScheme.front} ${isCounted ? colorScheme.glow : 'shadow-md'} shadow-inner`}
                style={{ transform: 'translateZ(32px)' }}
              >
                <span className="text-xl font-extrabold select-none">{isCounted ? label : '❓'}</span>
              </div>
              {/* Back Face */}
              <div
                className={`${cubeFaceStyle} ${colorScheme.back}`}
                style={{ transform: 'rotateY(180deg) translateZ(32px)' }}
              >
                🔢
              </div>
              {/* Left Face */}
              <div
                className={`${cubeFaceStyle} ${colorScheme.left}`}
                style={{ transform: 'rotateY(-90deg) translateZ(32px)' }}
              />
              {/* Right Face */}
              <div
                className={`${cubeFaceStyle} ${colorScheme.right}`}
                style={{ transform: 'rotateY(90deg) translateZ(32px)' }}
              />
              {/* Top Face */}
              <div
                className={`${cubeFaceStyle} ${colorScheme.top}`}
                style={{ transform: 'rotateX(90deg) translateZ(32px)' }}
              />
              {/* Bottom Face */}
              <div
                className={`${cubeFaceStyle} ${colorScheme.bottom}`}
                style={{ transform: 'rotateX(-90deg) translateZ(32px)' }}
              />
            </div>
          )}

          {/* SPHERE/APPLE (تفاحة/كرة ثلاثية الأبعاد تفاعلية) */}
          {type === 'sphere' && (
            <div className="w-full h-full relative" style={{ transformStyle: 'preserve-3d' }}>
              {/* Stem and Leaf */}
              <div className="absolute top-[-10px] left-1/2 transform -translate-x-1/2 z-20 pointer-events-none">
                <div className="w-1.5 h-3.5 bg-amber-800 rounded-sm transform rotate-12 origin-bottom" />
                <div className="w-4.5 h-2.5 bg-emerald-500 rounded-full absolute -top-1 left-1.5 transform rotate-[-15deg]" />
              </div>
              
              {/* Cross-section circle X */}
              <div
                className={`absolute inset-0 rounded-full bg-gradient-to-br ${colorScheme.radial} border-2 border-white/20 flex items-center justify-center ${isCounted ? colorScheme.glow : 'shadow-lg'}`}
                style={{ transform: 'translateZ(0px)', backfaceVisibility: 'visible' }}
              >
                <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center font-extrabold text-white text-xl">
                  {isCounted ? label : '🍎'}
                </div>
              </div>

              {/* Cross-section circle Y (Intersection) */}
              <div
                className={`absolute inset-0 rounded-full bg-gradient-to-br ${colorScheme.radial} border border-black/10 opacity-70`}
                style={{ transform: 'rotateY(90deg)' }}
              />
              
              {/* Cross-section circle Z (Intersection horizontal) */}
              <div
                className={`absolute inset-0 rounded-full bg-gradient-to-br ${colorScheme.radial} border border-black/10 opacity-50`}
                style={{ transform: 'rotateX(90deg)' }}
              />
            </div>
          )}

          {/* PYRAMID (أهرامات وجواهر) */}
          {type === 'pyramid' && (
            <div className="w-full h-full relative" style={{ transformStyle: 'preserve-3d', transform: 'translateY(6px)' }}>
              {/* Face 1: Front */}
              <div
                className={`absolute inset-x-0 bottom-0 h-16 origin-bottom border-b border-white/20 bg-gradient-to-t ${colorScheme.radial} ${isCounted ? colorScheme.glow : ''}`}
                style={{
                  clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
                  transform: 'rotateX(30deg) translateZ(0px)',
                  transformStyle: 'preserve-3d',
                }}
              >
                <div className="absolute inset-0 flex items-end justify-center pb-2 text-white font-black text-lg">
                  {isCounted ? label : '💎'}
                </div>
              </div>

              {/* Face 2: Left */}
              <div
                className={`absolute inset-x-0 bottom-0 h-16 origin-bottom bg-gradient-to-t ${colorScheme.radial} opacity-90`}
                style={{
                  clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
                  transform: 'rotateY(-90deg) rotateX(30deg)',
                  transformStyle: 'preserve-3d',
                }}
              />

              {/* Face 3: Right */}
              <div
                className={`absolute inset-x-0 bottom-0 h-16 origin-bottom bg-gradient-to-t ${colorScheme.radial} opacity-85`}
                style={{
                  clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
                  transform: 'rotateY(90deg) rotateX(30deg)',
                  transformStyle: 'preserve-3d',
                }}
              />

              {/* Face 4: Back */}
              <div
                className={`absolute inset-x-0 bottom-0 h-16 origin-bottom bg-gradient-to-t ${colorScheme.radial} opacity-75`}
                style={{
                  clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
                  transform: 'rotateY(180deg) rotateX(30deg)',
                  transformStyle: 'preserve-3d',
                }}
              />

              {/* Base */}
              <div
                className="absolute inset-0 w-16 h-16 bg-black/40 rounded-sm"
                style={{ transform: 'rotateX(90deg) translateZ(-8px)' }}
              />
            </div>
          )}
        </motion.div>
      </motion.div>

      {/* Floating active label under the item to match game engine standard */}
      {isCounted && (
        <motion.div
          initial={{ opacity: 0, y: 15, scale: 0.5 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className={`absolute bottom-[-16px] px-2 py-0.5 rounded-full text-[11px] font-black leading-none ${
            color === 'gold' ? 'bg-amber-950/80 text-amber-300 border border-amber-800' :
            color === 'emerald' ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800' :
            color === 'crimson' ? 'bg-rose-950/80 text-rose-300 border border-rose-800' :
            color === 'indigo' ? 'bg-indigo-950/80 text-indigo-300 border border-indigo-800' :
            'bg-orange-950/80 text-orange-300 border border-orange-850'
          }`}
        >
          {label}
        </motion.div>
      )}
    </div>
  );
};

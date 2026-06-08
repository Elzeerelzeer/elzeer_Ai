import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Rotate3d, RefreshCw, Layers } from 'lucide-react';
import { ThreeDObject } from './ThreeDObject';
import { ShapeType } from '../types';

interface ThreeDPlaygroundProps {
  num1: number;
  num2: number;
  shapeType: ShapeType;
  primaryColor: 'gold' | 'emerald' | 'crimson' | 'indigo' | 'amber';
  secondaryColor: 'gold' | 'emerald' | 'crimson' | 'indigo' | 'amber';
  onAllCounted?: (allDone: boolean) => void;
  resetTrigger: number;
}

export const ThreeDPlayground: React.FC<ThreeDPlaygroundProps> = ({
  num1,
  num2,
  shapeType,
  primaryColor,
  secondaryColor,
  onAllCounted,
  resetTrigger,
}) => {
  // Drag-to-rotate values for interactive true 3D sandbox
  const [rotation, setRotation] = useState({ x: 18, y: -16 });
  const [isRotating, setIsRotating] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const dragStart = useRef({ x: 0, y: 0 });
  const originalRotation = useRef({ x: 18, y: -16 });

  // Stateful counts for each side to keep child counting and learning
  const [countedLeft, setCountedLeft] = useState<boolean[]>([]);
  const [countedRight, setCountedRight] = useState<boolean[]>([]);

  // Initialize counting state whenever numbers or reset triggers change
  useEffect(() => {
    setCountedLeft(new Array(num1).fill(false));
    setCountedRight(new Array(num2).fill(false));
  }, [num1, num2, resetTrigger]);

  // Pass completion alert to parent if all items are ticked
  const totalCounted = countedLeft.filter(Boolean).length + countedRight.filter(Boolean).length;
  const targetTotal = num1 + num2;

  useEffect(() => {
    if (onAllCounted) {
      onAllCounted(totalCounted === targetTotal);
    }
  }, [totalCounted, targetTotal, onAllCounted]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsRotating(true);
    setAutoRotate(false); // Stop auto-rotation once user interacts
    dragStart.current = { x: e.clientX, y: e.clientY };
    originalRotation.current = { ...rotation };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isRotating) return;
    const deltaX = e.clientX - dragStart.current.x;
    const deltaY = e.clientY - dragStart.current.y;

    setRotation({
      x: Math.max(-45, Math.min(60, originalRotation.current.x - deltaY * 0.35)),
      y: originalRotation.current.y + deltaX * 0.35,
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsRotating(false);
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  };

  const handleLeftClick = (idx: number) => {
    setCountedLeft((prev) => {
      const copy = [...prev];
      copy[idx] = !copy[idx];
      return copy;
    });
  };

  const handleRightClick = (idx: number) => {
    setCountedRight((prev) => {
      const copy = [...prev];
      copy[idx] = !copy[idx];
      return copy;
    });
  };

  const handleResetCounter = () => {
    setCountedLeft(new Array(num1).fill(false));
    setCountedRight(new Array(num2).fill(false));
  };

  // Continuous auto spin when state is active
  useEffect(() => {
    if (!autoRotate) return;
    let frameId: number;
    const tick = () => {
      setRotation((prev) => ({
        ...prev,
        y: prev.y + 0.3,
      }));
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [autoRotate]);

  return (
    <div className="w-full flex flex-col items-center select-none">
      {/* Visual Instruction Banner */}
      <div className="w-full max-w-2xl bg-slate-900/80 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-slate-800/85 flex flex-wrap items-center justify-between gap-3 mb-6 transition-all">
        <div className="flex items-center gap-2.5">
          <span className="p-2.5 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/20">
            <Layers className="w-5 h-5" />
          </span>
          <div className="text-right">
            <h4 className="font-bold text-slate-100 text-sm">المس المجسمات لعدّها وسماع النغمة التفاعلية</h4>
            <p className="text-slate-400 text-xs">تم عدّ <span className="font-extrabold text-blue-400 text-sm glowing-text-blue">{totalCounted}</span> من أصل <span className="font-bold text-slate-200 text-sm">{targetTotal}</span> مجسمات ثلاثية</p>
          </div>
        </div>
        
        {/* Helper controllers */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAutoRotate(!autoRotate)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all ${
              autoRotate 
                ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30 shadow-[0_0_12px_rgba(59,130,246,0.15)]' 
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
            }`}
          >
            <Rotate3d className="w-3.5 h-3.5" />
            {autoRotate ? 'إيقاف الدوران' : 'دوران تلقائي'}
          </button>
          
          <button
            onClick={handleResetCounter}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 active:scale-95 rounded-xl transition-all"
            title="إعادة تصفير العداد"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main 3D Viewport Sandbox */}
      <div 
        className="w-full relative min-h-[420px] bg-gradient-to-b from-[#111827] via-[#1e293b] to-[#0f172a] rounded-3xl border border-slate-800 shadow-[inset_0_4px_30px_rgba(0,0,0,0.8)] flex items-center justify-center overflow-hidden touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        {/* Holographic grid scan lines overlays */}
        <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-[0.06]" />

        {/* Interactivity Indicator */}
        <div className="absolute top-4 left-4 bg-slate-950/90 backdrop-blur-md px-3.5 py-1.5 rounded-full text-[10px] sm:text-xs text-slate-300/95 flex items-center gap-1.5 pointer-events-none font-medium border border-slate-800">
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse shadow-[0_0_10px_#3b82f6]" />
          اسحب الفأرة بجميع الاتجاهات لتدوير المسرح 3D 📐
        </div>

        {/* The 3D Arena Plane */}
        <div 
          className="style-3d w-full max-w-4xl px-4 flex flex-col md:flex-row items-center justify-center gap-6 sm:gap-12 grow transition-transform duration-100"
          style={{
            transform: `perspective(1200px) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Group 1 Sandbox */}
          <div 
            className="flex flex-col items-center glass-platform p-6 min-w-[210px] border border-blue-500/10"
            style={{ transformStyle: 'preserve-3d', transform: 'translateZ(10px)' }}
          >
            <div className="text-xs font-bold text-blue-400 mb-4 tracking-wider glowing-text-blue" style={{ transform: 'translateZ(20px)' }}>
              المجموعة الأولى ({num1})
            </div>
            
            {/* Array Grid */}
            <div className="grid grid-cols-3 gap-3" style={{ transformStyle: 'preserve-3d' }}>
              {countedLeft.map((val, idx) => (
                <ThreeDObject
                  key={`left-${idx}`}
                  type={shapeType}
                  color={primaryColor}
                  label={String(idx + 1)}
                  index={idx}
                  isCounted={val}
                  onCount={() => handleLeftClick(idx)}
                />
              ))}
            </div>
          </div>

          {/* Plus Sign */}
          <div 
            className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-700 border-2 border-blue-400/30 text-white flex items-center justify-center text-4xl font-extrabold shadow-[0_0_25px_rgba(59,130,246,0.5)] shrink-0 my-2 md:my-0 select-none animate-bounce"
            style={{ transform: 'translateZ(40px) rotateX(-5deg)' }}
          >
            +
          </div>

          {/* Group 2 Sandbox */}
          <div 
            className="flex flex-col items-center glass-platform p-6 min-w-[210px] border border-rose-500/10"
            style={{ transformStyle: 'preserve-3d', transform: 'translateZ(10px)' }}
          >
            <div className="text-xs font-bold text-rose-450 mb-4 tracking-wider glowing-text-rose" style={{ transform: 'translateZ(20px)' }}>
              المجموعة الثانية ({num2})
            </div>

            {/* Array Grid */}
            <div className="grid grid-cols-3 gap-3" style={{ transformStyle: 'preserve-3d' }}>
              {countedRight.map((val, idx) => (
                <ThreeDObject
                  key={`right-${idx}`}
                  type={shapeType}
                  color={secondaryColor}
                  label={String(num1 + idx + 1)}
                  index={num1 + idx}
                  isCounted={val}
                  onCount={() => handleRightClick(idx)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Dynamic equations underlay for fast mathematical reinforcement */}
        <div className="absolute bottom-4 right-4 bg-slate-950/85 backdrop-blur-md px-4 py-2 border border-slate-800 rounded-2xl flex items-center gap-2 text-xs text-slate-350 font-bold pointer-events-none shadow-md">
          <span className="text-lg text-blue-400 glowing-text-blue font-display">{num1}</span>
          <span className="text-slate-500">+</span>
          <span className="text-lg text-rose-400 glowing-text-rose font-display">{num2}</span>
          <span className="text-slate-500">=</span>
          <span className="text-xl text-emerald-400 glowing-text-emerald font-black font-display">{targetTotal}</span>
        </div>
      </div>
    </div>
  );
};


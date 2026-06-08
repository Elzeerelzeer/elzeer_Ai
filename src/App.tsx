import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Sparkles, 
  Gamepad2, 
  ChevronRight, 
  Rotate3d, 
  Award, 
  Apple, 
  Box, 
  Gem, 
  Undo2, 
  Lightbulb, 
  Volume2, 
  Star,
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import { ThreeDPlayground } from './components/ThreeDPlayground';
import { GameLevel, Question, ShapeType, Achievement } from './types';
import { playSuccessSound, playFailureSound, playConfettiPopSound } from './utils/audio';

// Dynamic levels definition
const LEVELS: GameLevel[] = [
  { id: 'beginner', name: 'مبتدئ (١ - ٥)', minVal: 1, maxVal: 4, description: 'أرقام صغيرة للمتعلمين الصغار' },
  { id: 'easy', name: 'سهل (١ - ١٠)', minVal: 2, maxVal: 5, description: 'مثالي للتدريب على مهارات الجمع الأساسية' },
  { id: 'medium', name: 'متوسط (١ - ١٥)', minVal: 3, maxVal: 7, description: 'أرقام أكبر تحدياً للذكاء الممتع' },
  { id: 'hard', name: 'بطل الجمع (١ - ٢٠)', minVal: 5, maxVal: 10, description: 'تحدي الأبطال وعشاق الأرقام' },
];

export default function App() {
  // Gameplay state
  const [level, setLevel] = useState<GameLevel>(LEVELS[0]);
  const [question, setQuestion] = useState<Question | null>(null);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);
  const [questionNumber, setQuestionNumber] = useState<number>(1);
  const [shape, setShape] = useState<ShapeType>('cube');
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Interaction feedback states
  const [selectedAns, setSelectedAns] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showEvaluation, setShowEvaluation] = useState<boolean>(false);
  const [hasVisitedShape, setHasVisitedShape] = useState<boolean>(false);
  const [allCountedAlert, setAllCountedAlert] = useState<boolean>(false);
  const [roundComplete, setRoundComplete] = useState<boolean>(false);
  const [resetPlaygroundTrigger, setResetPlaygroundTrigger] = useState<number>(0);

  // Track achievements
  const [achievements, setAchievements] = useState<Achievement[]>([
    { id: 'first_win', title: 'البداية الساطعة', description: 'حل أول مسألة جمع بنجاح', icon: '🌟', unlocked: false },
    { id: 'streak_five', title: 'القوة الذهنية', description: 'إجابة 5 مسائل متتالية صحيحة', icon: '🔥', unlocked: false },
    { id: 'shape_shifter', title: 'مستكشف الأبعاد', description: 'تغيير شكل المجسمات ثلاثية الأبعاد', icon: '🌀', unlocked: false },
    { id: 'master_counter', title: 'المكتشف الدقيق', description: 'عدّ جميع المجسمات قبل كتابة الإجابة', icon: '🔍', unlocked: false },
  ]);

  // Generate unique addition question
  const generateQuestion = (currentLevel: GameLevel) => {
    const num1 = Math.floor(Math.random() * (currentLevel.maxVal - currentLevel.minVal + 1)) + currentLevel.minVal;
    // ensure second number matches level parameters
    const num2 = Math.floor(Math.random() * (currentLevel.maxVal - currentLevel.minVal + 1)) + currentLevel.minVal;
    const answer = num1 + num2;

    // Generate unique multiple choices options (1 correct, 3 decoys)
    const optionsSet = new Set<number>([answer]);
    while (optionsSet.size < 4) {
      // Create interesting close decoys
      const deviation = Math.floor(Math.random() * 5) - 2; // -2, -1, 1, 2
      const decoy = Math.max(1, answer + (deviation === 0 ? 3 : deviation));
      optionsSet.add(decoy);
    }

    const options = Array.from(optionsSet).sort((a, b) => a - b);

    setQuestion({ num1, num2, answer, options });
    setSelectedAns(null);
    setIsCorrect(null);
    setShowEvaluation(false);
    setAllCountedAlert(false);
    setResetPlaygroundTrigger(prev => prev + 1);
  };

  // Launch initial game setup
  useEffect(() => {
    generateQuestion(level);
  }, [level]);

  // Achievement unlocker assistant
  const unlockAchievement = (id: string) => {
    setAchievements((prev) =>
      prev.map((ach) => {
        if (ach.id === id && !ach.unlocked) {
          playConfettiPopSound();
          return { ...ach, unlocked: true };
        }
        return ach;
      })
    );
  };

  // Confirm and score the answers
  const handleAnswerSelect = (option: number) => {
    if (showEvaluation) return; // prevent redundant clicks
    setSelectedAns(option);
    
    const correct = option === question?.answer;
    setIsCorrect(correct);
    setShowEvaluation(true);

    if (correct) {
      // Play Audio chord
      if (!isMuted) playSuccessSound();
      
      const nextScore = score + 10;
      const nextStreak = streak + 1;
      setScore(nextScore);
      setStreak(nextStreak);
      if (nextStreak > highScore) setHighScore(nextStreak);

      // Evaluate achievements
      unlockAchievement('first_win');
      if (nextStreak >= 5) {
        unlockAchievement('streak_five');
      }
      if (allCountedAlert) {
        unlockAchievement('master_counter');
      }
    } else {
      if (!isMuted) playFailureSound();
      setStreak(0); // broken combo
    }
  };

  const handleNextProgress = () => {
    if (questionNumber >= 5) {
      setRoundComplete(true);
      playConfettiPopSound();
    } else {
      setQuestionNumber(prev => prev + 1);
      generateQuestion(level);
    }
  };

  const handleRestartRound = () => {
    setScore(0);
    setStreak(0);
    setQuestionNumber(1);
    setRoundComplete(false);
    generateQuestion(level);
  };

  const handleChangeLevel = (newLevel: GameLevel) => {
    setLevel(newLevel);
    setScore(0);
    setStreak(0);
    setQuestionNumber(1);
    setRoundComplete(false);
  };

  const handleShapeChange = (newShape: ShapeType) => {
    setShape(newShape);
    unlockAchievement('shape_shifter');
  };

  // Style details according to the 3D visual type
  const getShapeColorTheme = (id: ShapeType) => {
    switch (id) {
      case 'cube': return { primary: 'gold' as const, secondary: 'amber' as const };
      case 'sphere': return { primary: 'crimson' as const, secondary: 'indigo' as const };
      case 'pyramid': return { primary: 'emerald' as const, secondary: 'indigo' as const };
    }
  };

  const themes = getShapeColorTheme(shape);

  // Helper decoration: customized confetti rendering array
  const confettiParticles = Array.from({ length: 45 }).map((_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * -60 - 10,
    size: Math.random() * 12 + 8,
    color: ['#f59e0b', '#10b981', '#f43f5e', '#6366f1', '#f97316', '#3b82f6'][i % 6],
    duration: Math.random() * 2.5 + 2,
    delay: Math.random() * 1.5,
  }));

  return (
    <div id="app_root" className="min-h-screen bg-[#0b0f19] text-[#f8fafc] font-sans flex flex-col antialiased relative overflow-x-hidden">
      {/* Immersive space radial overlay */}
      <div className="absolute inset-0 bg-radial-[circle_at_center,_var(--color-slate-900)_0%,_#050811_100%] pointer-events-none opacity-90 z-0" />
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1.5px,transparent_1.5px)] [background-size:24px_24px] pointer-events-none opacity-[0.25] z-0" />

      {/* Main Header navigation */}
      <header id="main_header" className="w-full bg-[#0a0f1d]/85 backdrop-blur-md border-b border-slate-850 py-4 px-4 sm:px-6 sticky top-0 z-40 shadow-2xl relative">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo brand */}
          <div className="flex items-center gap-3">
            <span className="p-2.5 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-2xl shadow-[0_0_20px_rgba(59,130,246,0.45)] rotate-[-3deg] flex items-center justify-center animate-pulse">
              <Gamepad2 className="w-6 h-6" />
            </span>
            <div className="text-right">
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight glowing-text-blue">مغامرة الأرقام ثلاثية الأبعاد</h1>
              <p className="text-[10px] sm:text-xs text-blue-400 font-bold tracking-wide mt-0.5">تعليم ممتع بمجسمات بصرية تفاعلية</p>
            </div>
          </div>

          {/* Immersive Score Board */}
          <div className="flex items-center gap-3 sm:gap-4 bg-slate-950/70 py-2.5 px-5 rounded-3xl border border-slate-800 shadow-[inset_0_2px_10px_rgba(0,0,0,0.8)]">
            <div className="text-center px-1">
              <span className="block text-[10px] text-slate-450 font-bold mb-0.5">النقاط 🌟</span>
              <strong className="text-xl font-black text-blue-400 glowing-text-blue">{score}</strong>
            </div>

            <div className="w-px h-8 bg-slate-800" />

            <div className="text-center px-1 flex items-center gap-1">
              <div>
                <span className="block text-[10px] text-slate-450 font-bold mb-0.5">المتتالي 🔥</span>
                <strong className="text-xl font-black text-rose-400 glowing-text-rose">{streak}</strong>
              </div>
            </div>

            <div className="w-px h-8 bg-slate-800" />

            <div className="text-center px-1">
              <span className="block text-[10px] text-slate-450 font-bold mb-0.5">اللقب 🏆</span>
              <span className="text-xs font-extrabold text-amber-400 glowing-text-gold block">
                {score >= 80 ? 'عبقري فائق' : score >= 40 ? 'بطل ناشئ' : 'مستكشف'}
              </span>
            </div>
          </div>

          {/* Accessibility Voice check */}
          <button
            onClick={() => setIsMuted(prev => !prev)}
            className={`p-2.5 rounded-2xl border transition-all cursor-pointer ${
              isMuted 
                ? 'bg-rose-950/40 text-rose-400 border-rose-900 hover:bg-rose-900/50' 
                : 'bg-blue-950/40 text-blue-300 border-blue-900 hover:bg-blue-900/50'
            }`}
            title={isMuted ? 'تفعيل المؤثرات الصوتية' : 'كتم الصوت'}
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Core Playground */}
      <main id="app_arena" className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6 items-start relative z-10">
        
        {/* Left Side: Game Controller Dashboard & Levels list */}
        <section id="left_panel" className="w-full lg:w-80 shrink-0 flex flex-col gap-5">
          
          {/* Level Switcher Card */}
          <div className="glass-card rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="w-5 h-5 text-amber-400 glowing-text-gold" />
              <h2 className="font-extrabold text-white text-sm sm:text-base">اختر مستوى الصعوبة:</h2>
            </div>

            <div className="flex flex-col gap-2.5">
              {LEVELS.map((item) => {
                const isActive = item.id === level.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleChangeLevel(item)}
                    className={`w-full text-right p-3 rounded-2xl border transition-all relative overflow-hidden flex items-center justify-between cursor-pointer ${
                      isActive
                        ? 'bg-blue-600/15 border-blue-500 text-white font-bold shadow-[0_0_15px_rgba(59,130,246,0.25)]'
                        : 'bg-[#131b2e]/40 hover:bg-[#1a253f]/60 border-slate-800 text-slate-350 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <span className="block text-sm font-extrabold">{item.name}</span>
                      <span className="block text-[10px] text-slate-400 mt-0.5 leading-normal">{item.description}</span>
                    </div>
                    {isActive && (
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse shrink-0 ml-1 shadow-[0_0_10px_#3b82f6]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive shapes customizer */}
          <div className="glass-card rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center gap-2 mb-3.5">
              <Sparkles className="w-5 h-5 text-blue-400 glowing-text-blue" />
              <h3 className="font-extrabold text-white text-sm sm:text-base">اختر شكل المجسمات:</h3>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleShapeChange('cube')}
                className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all text-center cursor-pointer ${
                  shape === 'cube'
                    ? 'border-amber-400 bg-amber-500/15 text-amber-200 font-bold shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                    : 'border-slate-800 bg-[#131b2e]/40 hover:bg-[#1a253f]/50 text-slate-400'
                }`}
              >
                <Box className="w-5 h-5 text-amber-400" />
                <span className="text-xs font-bold">مكعب كنز</span>
              </button>

              <button
                onClick={() => handleShapeChange('sphere')}
                className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all text-center cursor-pointer ${
                  shape === 'sphere'
                    ? 'border-rose-500 bg-rose-500/15 text-rose-200 font-bold shadow-[0_0_12px_rgba(244,63,94,0.2)]'
                    : 'border-slate-800 bg-[#131b2e]/40 hover:bg-[#1a253f]/50 text-slate-400'
                }`}
              >
                <Apple className="w-5 h-5 text-rose-400" />
                <span className="text-xs font-bold">تفاح أحمر</span>
              </button>

              <button
                onClick={() => handleShapeChange('pyramid')}
                className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all text-center cursor-pointer ${
                  shape === 'pyramid'
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-200 font-bold shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                    : 'border-slate-800 bg-[#131b2e]/40 hover:bg-[#1a253f]/50 text-slate-400'
                }`}
              >
                <Gem className="w-5 h-5 text-emerald-400" />
                <span className="text-xs font-bold">جواهر هرم</span>
              </button>
            </div>
          </div>

          {/* Locked/Unlocked Achievements view */}
          <div className="glass-card rounded-3xl p-5 shadow-2xl hidden sm:flex flex-col">
            <div className="flex items-center gap-2 mb-3">
              <Award className="w-5 h-5 text-rose-400 glowing-text-rose" />
              <h3 className="font-extrabold text-white text-sm">أوسمة الإبداع الحسابي:</h3>
            </div>
            
            <div className="flex flex-col gap-2.5">
              {achievements.map((item) => (
                <div 
                  key={item.id} 
                  className={`p-2.5 rounded-2xl border flex items-start gap-2.5 transition-all ${
                    item.unlocked 
                      ? 'bg-rose-950/20 border-rose-900/50 text-slate-100' 
                      : 'bg-slate-950/40 border-slate-900/60 opacity-50 text-slate-500'
                  }`}
                >
                  <span className="text-2xl pt-0.5 select-none">{item.unlocked ? item.icon : '🔒'}</span>
                  <div className="text-right">
                    <h4 className="text-xs font-extrabold transition-colors">{item.title}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-normal">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right Side: Primary interactive math board and options */}
        <section id="right_panel" className="flex-1 w-full flex flex-col gap-6">
          
          {/* Main game board */}
          <AnimatePresence mode="wait">
            {!roundComplete ? (
              <motion.div
                key="interactive_playground"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="glass-card rounded-3xl p-5 sm:p-7 shadow-2xl flex flex-col gap-6"
              >
                {/* Round progress stats and information */}
                <div className="flex justify-between items-center bg-slate-950/40 border border-slate-850 px-4 py-3 rounded-2xl shadow-inner">
                  <div className="text-right">
                    <span className="text-xs text-blue-400 font-bold">المستوى: </span>
                    <strong className="text-sm font-black text-white">{level.name}</strong>
                  </div>
                  <div className="flex items-center gap-1 bg-[#101726] border border-slate-800 px-3 py-1 rounded-xl shadow-2xs">
                    <span className="text-xs text-slate-400">مسألة:</span>
                    <span className="font-extrabold text-blue-400 text-sm">{questionNumber} / ٥</span>
                  </div>
                </div>

                {/* Addition Question Presentation Header */}
                {question && (
                  <div className="text-center flex flex-col items-center py-2 relative">
                    <motion.div 
                      className="text-4xl sm:text-5xl font-black text-white flex items-center justify-center gap-5 py-4"
                      animate={{ scale: [1, 1.02, 1] }}
                      transition={{ duration: 3, repeat: Infinity }}
                    >
                      <span className="text-blue-400 bg-blue-950/30 px-5 py-2.5 rounded-2xl shadow-lg border border-blue-900/40 glowing-text-blue font-display">{question.num1}</span>
                      <span className="text-blue-500 font-black text-3xl">+</span>
                      <span className="text-rose-450 bg-rose-950/30 px-5 py-2.5 rounded-2xl shadow-lg border border-rose-900/40 glowing-text-rose font-display">{question.num2}</span>
                      <span className="text-blue-500 font-black text-3xl">=</span>
                      <span className="text-emerald-450 bg-emerald-950/30 px-6 py-2.5 rounded-2xl shadow-lg border border-emerald-900/40 font-black glowing-text-emerald font-display">
                        {selectedAns !== null ? selectedAns : '❓'}
                      </span>
                    </motion.div>
                    
                    <p className="text-xs sm:text-sm text-slate-350 max-w-lg leading-relaxed mt-2">
                       عدّ وفجر الكنوز ثلاثية الأبعاد بلمسها لتعثر على مجموع الرقمين، ثم اضغط على الزر الصحيح بالأسفل!
                    </p>
                  </div>
                )}

                {/* 3D Multi-group Playground Stage */}
                {question && (
                  <ThreeDPlayground
                    num1={question.num1}
                    num2={question.num2}
                    shapeType={shape}
                    primaryColor={themes.primary}
                    secondaryColor={themes.secondary}
                    onAllCounted={(done) => setAllCountedAlert(done)}
                    resetTrigger={resetPlaygroundTrigger}
                  />
                )}

                {/* Multi Choice Answers Picker section */}
                {question && (
                  <div className="flex flex-col gap-4 mt-2">
                    <h3 className="font-extrabold text-slate-250 text-right text-sm">اختر الإجابة الصحيحة بالضغط عليها:</h3>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {question.options.map((option) => {
                        const isThisSelected = selectedAns === option;
                        let btnStyle = "bg-[#111827]/80 hover:bg-[#1f2937]/90 border-slate-800 text-slate-200";
                        
                        if (isThisSelected) {
                          if (isCorrect) {
                            btnStyle = "bg-emerald-600 text-white border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.5)]";
                          } else {
                            btnStyle = "bg-rose-600 text-white border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.5)]";
                          }
                        } else if (showEvaluation && option === question.answer) {
                          // highlight the correct answer if incorrect choice was selected
                          btnStyle = "bg-emerald-950/60 border-emerald-500 text-emerald-200 animate-pulse font-extrabold";
                        }

                        return (
                          <motion.button
                            key={option}
                            onClick={() => handleAnswerSelect(option)}
                            disabled={showEvaluation}
                            whileHover={{ scale: showEvaluation ? 1 : 1.08, y: showEvaluation ? 0 : -4 }}
                            whileTap={{ scale: 0.94 }}
                            className={`p-4 sm:p-5 text-4xl font-extrabold rounded-3xl border-2 transition-all flex items-center justify-center relative select-none cursor-pointer ${btnStyle}`}
                          >
                            <span className="font-display leading-none">{option}</span>
                            
                            {/* Decorative outcome indicators */}
                            {isThisSelected && isCorrect && (
                              <span className="absolute top-2 right-2 p-1 bg-[#101726]/90 text-emerald-400 rounded-full shadow-md">
                                <CheckCircle2 className="w-4 h-4" />
                              </span>
                            )}
                            {isThisSelected && !isCorrect && (
                              <span className="absolute top-2 right-2 p-1 bg-[#101726]/90 text-rose-450 rounded-full shadow-md">
                                <AlertCircle className="w-4 h-4" />
                              </span>
                            )}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Outcome evaluations feedback cards */}
                <AnimatePresence>
                  {showEvaluation && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className={`p-4 rounded-3xl border flex flex-col sm:flex-row items-center justify-between gap-4 mt-2 ${
                        isCorrect 
                          ? 'bg-emerald-950/50 border-emerald-800 text-slate-100' 
                          : 'bg-rose-950/50 border-rose-800 text-slate-100'
                      }`}>
                        
                        {/* Status detail text */}
                        <div className="flex items-center gap-3 text-right">
                          <span className="text-3xl select-none">
                            {isCorrect ? '🎉' : '💡'}
                          </span>
                          <div>
                            <h4 className={`font-extrabold text-sm sm:text-base ${isCorrect ? 'text-emerald-300' : 'text-rose-300'}`}>
                              {isCorrect ? 'إجابة عبقرية وصحيحة تماماً!' : 'تحتاج لتركيز بسيط، جرب مجدداً!'}
                            </h4>
                            <p className="text-xs text-slate-350 mt-1">
                              {isCorrect 
                                ? `أحسنت العّد والجمع! مجموع ${question?.num1} مع ${question?.num2} يعطينا الناتج ${question?.answer}`
                                : `تفقد الصندوق، قم بمس جميع الأشكال المتبقية حتى تسمع الإيقاع الموسيقي الصحيح للناتج ${question?.answer}`
                              }
                            </p>
                          </div>
                        </div>

                        {/* Continue trigger buttons */}
                        <div className="shrink-0 flex items-center gap-2 w-full sm:w-auto">
                          {isCorrect ? (
                            <button
                              onClick={handleNextProgress}
                              className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600 font-extrabold text-white text-sm rounded-2xl shadow-lg hover:shadow-emerald-500/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <span>{questionNumber >= 5 ? 'رؤية لوحة الشرف 🏆' : 'المسألة التالية 👉'}</span>
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                // let the child count and retry
                                setSelectedAns(null);
                                setIsCorrect(null);
                                setShowEvaluation(false);
                                setResetPlaygroundTrigger(prev => prev + 1);
                              }}
                              className="w-full sm:w-auto px-6 py-3 bg-rose-600 hover:bg-rose-700 font-extrabold text-white text-sm rounded-2xl shadow-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Undo2 className="w-4 h-4" />
                              <span>أريد إعادة العّد والمحاولة</span>
                            </button>
                          )}
                        </div>

                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              </motion.div>
            ) : (
              // Round complete congratulations summary screen
              <motion.div
                key="summary_viewport"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-card rounded-3xl p-6 sm:p-12 text-center relative overflow-hidden flex flex-col items-center gap-6 border-blue-500/20"
              >
                {/* Floating particle shower confetti */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                  {confettiParticles.map((p) => (
                    <motion.div
                      key={p.id}
                      className="absolute rounded-full"
                      style={{
                        left: `${p.x}%`,
                        top: `${p.y}%`,
                        width: p.size,
                        height: p.size,
                        backgroundColor: p.color,
                        opacity: 0.75,
                      }}
                      animate={{
                        y: ['0vh', '110vh'],
                        x: ['0vw', `${(Math.random() - 0.5) * 5}vw`],
                        rotate: [0, 360],
                      }}
                      transition={{
                        duration: p.duration,
                        delay: p.delay,
                        repeat: Infinity,
                        ease: 'linear',
                      }}
                    />
                  ))}
                </div>

                <div className="w-24 h-24 bg-amber-500/10 text-amber-400 rounded-full flex items-center justify-center text-5xl shadow-[0_0_20px_rgba(245,158,11,0.3)] border-2 border-amber-500/30 animate-bounce">
                  🏆
                </div>

                <div className="max-w-md">
                  <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight glowing-text-gold">تهانينا يا عبقري الحساب! 🎉</h2>
                  <p className="text-slate-350 text-sm mt-3 leading-relaxed">
                    لقد تخطيت بنجاح جولة الأسئلة في مستوى <span className="text-blue-400 font-bold glowing-text-blue">{level.name}</span> والتقطت الكنوز ثلاثية الأبعاد بمهارة فائقة.
                  </p>
                </div>

                {/* Score analytics board */}
                <div className="grid grid-cols-3 gap-4 w-full max-w-md bg-slate-950/60 p-4 border border-slate-850 rounded-3xl mt-2 relative z-15">
                  <div className="bg-[#12192a] p-3.5 rounded-2xl border border-slate-800">
                    <span className="block text-xs text-slate-450 font-bold mb-1">نقاطك الإجمالية</span>
                    <strong className="text-3xl font-black text-blue-400 glowing-text-blue font-display">{score}</strong>
                  </div>
                  <div className="bg-[#12192a] p-3.5 rounded-2xl border border-slate-800">
                    <span className="block text-xs text-slate-450 font-bold mb-1">أعلى متتالي</span>
                    <strong className="text-3xl font-black text-rose-400 glowing-text-rose font-display">{highScore}</strong>
                  </div>
                  <div className="bg-[#12192a] p-3.5 rounded-2xl border border-slate-800">
                    <span className="block text-xs text-slate-450 font-bold mb-1">الرتبة المعرفية</span>
                    <span className="text-xs font-black text-emerald-400 glowing-text-emerald block mt-1.5">ذكي وممتاز ✨</span>
                  </div>
                </div>

                {/* Mobile visible achievements drawer for quick rewards */}
                <div className="w-full max-w-md bg-[#101726]/80 border border-slate-850 rounded-2xl p-4 text-right flex flex-col gap-2.5">
                  <span className="text-xs text-slate-400 font-bold flex items-center gap-1.5 justify-end"><Award className="w-4 h-4 text-rose-400"/> أوسمتك التي فتحتها بنجاح:</span>
                  <div className="flex flex-wrap gap-2 mt-1 justify-end">
                    {achievements.map((ach) => (
                      <span 
                        key={ach.id} 
                        className={`text-xs px-2.5 py-1 rounded-full border ${
                          ach.unlocked 
                            ? 'bg-rose-950/20 font-bold text-rose-300 border-rose-900/50' 
                            : 'bg-slate-900 text-slate-600 border-slate-800 opacity-40'
                        }`}
                      >
                        {ach.unlocked ? `${ach.icon} ${ach.title}` : `🔒 ${ach.title}`}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Next actions controls */}
                <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-md mt-4 relative z-10">
                  <button
                    onClick={handleRestartRound}
                    className="w-full sm:flex-1 py-3.5 px-6 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white font-extrabold text-sm rounded-2xl shadow-lg hover:shadow-blue-500/20 transition-all cursor-pointer"
                  >
                    العب جولة جديدة 🔁
                  </button>
                  <button
                    onClick={() => {
                      setLevel(LEVELS[(LEVELS.findIndex(l => l.id === level.id) + 1) % LEVELS.length]);
                      handleRestartRound();
                    }}
                    className="w-full sm:flex-1 py-3.5 px-6 bg-slate-850 hover:bg-slate-800 font-extrabold text-slate-300 text-sm rounded-2xl border border-slate-800 shadow-md transition-all cursor-pointer"
                  >
                    الانتقال للمستوى التالي ⚙️
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Interactive tips section footer */}
          <div className="bg-amber-950/15 border border-amber-900/30 rounded-2xl p-4 text-amber-200 flex items-start gap-3">
            <Lightbulb className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-right">
              <h5 className="text-xs font-bold text-amber-300">لمسة المعلم الرقمي:</h5>
              <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                هل تعلم أن لمس وتدوير المجسمات بأبعاد ثلاثية يساعد العقل على تذكر النتائج بشكل أسرع وأرسخ بكثير؟ اضغط على المجسمات بالتتابع واستمتع بالنوتات الموسيقية الهارمونية!
              </p>
            </div>
          </div>
        </section>

      </main>

      {/* App structural footer */}
      <footer id="main_footer" className="w-full border-t border-slate-900 text-slate-500 py-5 text-center text-xs mt-auto relative z-10">
        <p className="font-medium">جميع الحقوق محفوظة © {new Date().getFullYear()} • جولة الجمع التفاعلية للأطفال ثلاثية الأبعاد 📐</p>
      </footer>
    </div>
  );
}

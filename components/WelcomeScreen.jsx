'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, ArrowRight } from 'lucide-react';

export default function WelcomeScreen({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState('loading'); // 'loading' | 'exit'
  const [statusText, setStatusText] = useState('Initializing studio runtime...');

  // Smooth numeric counter animation
  useEffect(() => {
    let startTimestamp = null;
    const duration = 1600; // 1.6s snappy sequence
    let animationFrameId;

    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const elapsed = timestamp - startTimestamp;
      const rawProgress = Math.min(elapsed / duration, 1);

      // Eased progress
      let easedProgress;
      if (rawProgress < 0.5) {
        easedProgress = 2 * rawProgress * rawProgress;
      } else {
        easedProgress = -1 + (4 - 2 * rawProgress) * rawProgress;
      }

      const currentVal = Math.floor(easedProgress * 100);
      setProgress(currentVal);

      // Dynamic studio status feedback
      if (currentVal < 25) {
        setStatusText('Mounting software engine...');
      } else if (currentVal < 60) {
        setStatusText('Loading digital solutions & services...');
      } else if (currentVal < 90) {
        setStatusText('Calibrating architectural interfaces...');
      } else if (currentVal < 100) {
        setStatusText('Presentation layer ready.');
      } else {
        setStatusText('IBAD ULLAH TECH online.');
      }

      if (rawProgress < 1) {
        animationFrameId = requestAnimationFrame(step);
      } else {
        setTimeout(() => {
          setStage('exit');
        }, 150);
      }
    };

    animationFrameId = requestAnimationFrame(step);

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Keyboard shortcut: Press Escape to skip
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSkip = () => {
    setProgress(100);
    setStage('exit');
  };

  const curtainTransition = {
    duration: 0.75,
    ease: [0.76, 0, 0.24, 1], // cinematic cubic-bezier
  };

  return (
    <AnimatePresence
      onExitComplete={() => {
        if (onComplete) onComplete();
      }}
    >
      {stage !== 'done' && (
        <div className="fixed inset-0 z-[999] pointer-events-auto select-none overflow-hidden">
          {/* Top Half Curtain Panel */}
          <motion.div
            initial={{ y: 0 }}
            animate={stage === 'exit' ? { y: '-100%' } : { y: 0 }}
            transition={curtainTransition}
            className="absolute top-0 left-0 right-0 h-[50vh] bg-[#0B0C0E] border-b border-white/[0.08] flex flex-col justify-end"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[550px] h-[300px] bg-[#4263EB]/10 rounded-full blur-[140px] pointer-events-none" />
          </motion.div>

          {/* Bottom Half Curtain Panel */}
          <motion.div
            initial={{ y: 0 }}
            animate={stage === 'exit' ? { y: '100%' } : { y: 0 }}
            transition={curtainTransition}
            onAnimationComplete={() => {
              if (stage === 'exit') {
                setStage('done');
              }
            }}
            className="absolute bottom-0 left-0 right-0 h-[50vh] bg-[#0B0C0E] border-t border-white/[0.08] flex flex-col justify-start"
          >
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[550px] h-[300px] bg-[#4263EB]/10 rounded-full blur-[140px] pointer-events-none" />
          </motion.div>

          {/* Dividing Seam Line on Split */}
          {stage === 'exit' && (
            <motion.div
              initial={{ opacity: 1, scaleX: 1 }}
              animate={{ opacity: 0, scaleX: 1.15 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="absolute top-1/2 left-0 right-0 h-[1px] -translate-y-1/2 bg-gradient-to-r from-transparent via-[#4263EB] to-transparent z-50 pointer-events-none shadow-[0_0_10px_rgba(66,99,235,0.7)]"
            />
          )}

          {/* Skip Action Button in Top Right */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={stage === 'exit' ? { opacity: 0 } : { opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            className="absolute top-6 right-6 z-[1000]"
          >
            <button
              onClick={handleSkip}
              className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-slate-400 hover:text-white text-xs font-mono transition-all backdrop-blur-md"
              title="Skip intro animation (Esc)"
            >
              <span>Skip Intro</span>
              <span className="text-[10px] text-[#748ffc] bg-white/[0.05] px-1 py-0.2 rounded border border-white/10">
                ESC
              </span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </motion.div>

          {/* Center Stage Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={
              stage === 'exit'
                ? { opacity: 0, scale: 0.92, y: -15 }
                : { opacity: 1, scale: 1, y: 0 }
            }
            transition={
              stage === 'exit'
                ? { duration: 0.4, ease: 'easeInOut' }
                : { duration: 0.5, ease: 'easeOut' }
            }
            className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-[1000] pointer-events-none"
          >
            {/* Monogram Badge */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="mb-5 flex items-center justify-center"
            >
              <div className="relative p-2.5 rounded-xl bg-white/[0.05] border border-white/10 shadow-xl backdrop-blur-xl">
                <Terminal className="w-5 h-5 text-[#748ffc]" />
                <span className="absolute -top-1 -right-1 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4263EB] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#4263EB]" />
                </span>
              </div>
            </motion.div>

            {/* Brand Title */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="mb-2"
            >
              <h1 className="text-2xl sm:text-4xl font-extrabold font-heading tracking-tight text-white">
                IBAD ULLAH <span className="text-[#748ffc]">TECH</span>
              </h1>
            </motion.div>

            {/* Brand Tagline */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.25 }}
              className="flex items-center gap-2 text-xs font-mono text-slate-400 mb-8 tracking-widest uppercase"
            >
              <span>Digital Growth</span>
              <span className="text-[#4263EB]">•</span>
              <span className="text-slate-300">Smart Technology</span>
              <span className="text-[#4263EB]">•</span>
              <span className="text-[#748ffc]">Real Results</span>
            </motion.div>

            {/* Sleek Progress Bar & Numerical Counter */}
            <div className="w-full max-w-xs sm:max-w-sm flex flex-col items-center">
              {/* Progress track */}
              <div className="relative w-full h-[2px] bg-white/10 rounded-full overflow-hidden mb-2.5">
                <motion.div
                  style={{ width: `${progress}%` }}
                  className="h-full bg-[#4263EB] shadow-[0_0_8px_rgba(66,99,235,0.6)]"
                  transition={{ ease: 'linear' }}
                />
              </div>

              {/* Counter percentage and status feedback */}
              <div className="w-full flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400 text-[10px] truncate pr-2 text-left">
                  {statusText}
                </span>
                <span className="text-[#748ffc] font-semibold shrink-0 text-xs">
                  {progress}%
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

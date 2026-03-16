import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Utensils, Zap } from 'lucide-react';

const INTRO_DURATION_MS = 6000;

const TypingText = ({ text, delay = 0, className = "" }: { text: string; delay?: number; className?: string }) => {
  const letters = text.split('');
  return (
    <motion.div className={`flex flex-wrap justify-center ${className}`}>
      {letters.map((letter, idx) => (
        <motion.span
          key={idx}
          initial={{ opacity: 0, scale: 0.8, rotateY: 90 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0 }}
          transition={{
            duration: 0.6,
            delay: delay + idx * 0.1,
            ease: 'easeOut',
            type: 'spring',
          }}
          className="inline-block"
          style={{
            transformOrigin: '50% 50%',
            perspective: '1000px'
          }}
        >
          {letter === ' ' ? '\u00A0' : letter}
        </motion.span>
      ))}
    </motion.div>
  );
};

export default function IntroSplash() {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    setVisible(true);
    const timer = setTimeout(() => {
      setExiting(true);
      const exitTimer = setTimeout(() => {
        setVisible(false);
      }, 500);
      return () => clearTimeout(exitTimer);
    }, INTRO_DURATION_MS);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        animate={exiting ? { opacity: 0 } : {}}
        transition={{ duration: 0.5, ease: 'easeInOut' }}
        className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden"
      >
        {/* Animated gradient background - Orange to Amber */}
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500 via-amber-500 to-orange-600" />
        <motion.div
          className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"
          animate={{ opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 3, repeat: Infinity }}
        />

        {/* Animated background elements - Light blur */}
        <motion.div
          className="absolute top-10 right-10 w-64 h-64 bg-yellow-400/20 rounded-full blur-3xl"
          animate={{ x: [0, 30, 0], y: [0, -30, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute bottom-10 left-10 w-80 h-80 bg-amber-400/20 rounded-full blur-3xl"
          animate={{ x: [0, -40, 0], y: [0, 40, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Main content */}
        <div className="relative z-10 text-center px-6 max-w-3xl">
          {/* Decorative icon top */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: 'backOut' }}
            className="flex justify-center mb-6"
          >
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="relative"
            >
              <Utensils className="w-12 h-12 text-white/80" strokeWidth={1.5} />
              <Zap className="w-6 h-6 text-yellow-300 absolute -bottom-2 -right-2" />
            </motion.div>
          </motion.div>

          {/* Tagline */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="mb-4"
          >
            <span className="text-slate-300 text-sm md:text-base font-semibold tracking-widest uppercase">
              Welcome Aboard
            </span>
          </motion.div>

          {/* Main heading with typing effect */}
          <div className="mb-6">
            <TypingText
              text="RAILBITES"
              delay={0.8}
              className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tighter text-white"
            />
            <div className="h-2 my-3 bg-gradient-to-r from-slate-400 via-slate-300 to-slate-400 rounded-full mx-auto w-32" />
          </div>

          {/* Animated tagline */}
          <motion.div className="mb-8">
            <TypingText
              text="Food Delivered. Quality Guaranteed."
              delay={2.2}
              className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-200 whitespace-nowrap"
            />
          </motion.div>

          {/* Subtext */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.8, duration: 0.6 }}
            className="text-slate-300/90 text-base md:text-lg max-w-xl mx-auto leading-relaxed mb-8"
          >
            Order from your favorite restaurants while traveling on trains. Fresh food, fast delivery, premium experience.
          </motion.p>

          {/* Animated loading dots */}
          <motion.div
            className="flex justify-center gap-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 3.8, duration: 0.4 }}
          >
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="w-3 h-3 rounded-full bg-gradient-to-r from-slate-400 to-slate-300"
                animate={{ 
                  scale: [1, 1.3, 1], 
                  opacity: [0.5, 1, 0.5],
                  y: [0, -5, 0]
                }}
                transition={{ 
                  duration: 1.2, 
                  repeat: Infinity, 
                  delay: i * 0.2,
                  ease: 'easeInOut'
                }}
              />
            ))}
          </motion.div>

          {/* "Loading..." text with smooth fade-in */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 4.2, duration: 0.3 }}
            className="text-slate-300/70 text-sm mt-6 font-medium"
          >
            Preparing your experience...
          </motion.p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

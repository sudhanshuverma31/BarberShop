import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const ScissorsLoader: React.FC = () => {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const hasSeenLoader = sessionStorage.getItem('hasSeenLoader');
    if (hasSeenLoader) {
      setShow(false);
      return;
    }

    const timer = setTimeout(() => {
      setShow(false);
      sessionStorage.setItem('hasSeenLoader', 'true');
    }, 2200);

    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div 
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.5 } }}
          className="fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-black"
        >
          {/* Scissors SVG Animation */}
          <div className="relative w-24 h-24 mb-6">
             <motion.svg 
               viewBox="0 0 100 100" 
               className="w-full h-full stroke-white fill-none"
               strokeWidth="4"
               strokeLinecap="round"
             >
                {/* Left blade */}
                <motion.path 
                  d="M30 80 L70 20 M30 80 A10 10 0 1 1 20 90 A10 10 0 1 1 30 80"
                  animate={{ rotate: [0, -15, 0] }}
                  transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
                  style={{ transformOrigin: "50% 50%" }}
                />
                {/* Right blade */}
                <motion.path 
                  d="M70 80 L30 20 M70 80 A10 10 0 1 0 80 90 A10 10 0 1 0 70 80"
                  animate={{ rotate: [0, 15, 0] }}
                  transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
                  style={{ transformOrigin: "50% 50%" }}
                />
                {/* Center Pivot */}
                <circle cx="50" cy="50" r="3" className="fill-white" />
             </motion.svg>
          </div>
          
          <motion.div
            initial={{ opacity: 0, letterSpacing: '0px' }}
            animate={{ opacity: 1, letterSpacing: '8px' }}
            transition={{ duration: 1, delay: 0.5 }}
            className="text-white font-serif text-2xl font-bold tracking-widest pl-2"
          >
            BARBERPRO
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

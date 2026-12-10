'use client';

import { motion } from 'framer-motion';

export function KamonEmblem() {
  return (
    <motion.div
      animate={{ y: [-2, 3, -2] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      className="relative w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center"
    >
      <div className="absolute inset-1 rounded-full bg-[#9b72cf]/25 blur-xl" />
      <svg
        viewBox="0 0 80 80"
        className="w-full h-full drop-shadow-[0_0_14px_rgba(245,210,131,0.5)]"
        aria-hidden="true"
      >
        <circle
          cx="40"
          cy="40"
          r="34"
          fill="none"
          stroke="#F5D283"
          strokeWidth="1.5"
          strokeOpacity="0.7"
        />
        <circle
          cx="40"
          cy="40"
          r="29"
          fill="none"
          stroke="#7CE8FF"
          strokeWidth="0.9"
          strokeDasharray="4 4"
          strokeOpacity="0.6"
        />
        <path
          d="M38 14 C21 16, 12 31, 16 47 C19 58, 30 65, 40 65 C30 58, 26 48, 28 38 C30 28, 36 22, 42 18 Z"
          fill="#7CE8FF"
          fillOpacity="0.82"
        />
        <motion.path
          d="M42 40 C31 24, 18 27, 22 40 C18 50, 31 56, 42 43 Z"
          fill="#A8E6CF"
          fillOpacity="0.85"
          stroke="#F5D283"
          strokeWidth="1"
          animate={{ scaleX: [1, 0.72, 1] }}
          transition={{ duration: 1.0, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '42px 41px' }}
        />
        <motion.path
          d="M42 40 C53 24, 66 27, 62 40 C66 50, 53 56, 42 43 Z"
          fill="#D8C2FF"
          fillOpacity="0.9"
          stroke="#F5D283"
          strokeWidth="1"
          animate={{ scaleX: [1, 0.72, 1] }}
          transition={{ duration: 1.0, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '42px 41px' }}
        />
        <ellipse cx="42" cy="41" rx="1.8" ry="9" fill="#FFF7E2" />
      </svg>
    </motion.div>
  );
}

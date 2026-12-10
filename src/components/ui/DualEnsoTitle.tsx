'use client';

import { motion } from 'framer-motion';

interface DualEnsoTitleProps {
  title: string;
  subtitle?: string;
  size?: 'md' | 'lg';
}

export function DualEnsoTitle({
  title,
  subtitle,
  size = 'lg',
}: DualEnsoTitleProps) {
  const boxSize = size === 'lg' ? 'w-64 h-64 sm:w-72 sm:h-72' : 'w-52 h-52 sm:w-60 sm:h-60';

  return (
    <div className={`relative flex items-center justify-center ${boxSize} select-none`}>
      {/* Ambient aura behind Enso */}
      <div
        className="absolute inset-4 rounded-full blur-2xl opacity-65 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(124,232,255,0.28) 0%, rgba(155,114,207,0.34) 55%, rgba(9,7,16,0) 75%)',
        }}
      />

      {/* Animated Dual Brush Stroke Enso SVG */}
      <svg
        viewBox="0 0 240 240"
        className="absolute inset-0 w-full h-full overflow-visible drop-shadow-[0_0_16px_rgba(124,232,255,0.45)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="giyuEnsoGrad" x1="0%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#7CE8FF" />
            <stop offset="55%" stopColor="#1D7AFC" />
            <stop offset="100%" stopColor="#6B1D2C" />
          </linearGradient>
          <linearGradient id="shinobuEnsoGrad" x1="100%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#A8E6CF" />
            <stop offset="45%" stopColor="#D8C2FF" />
            <stop offset="100%" stopColor="#9B72CF" />
          </linearGradient>
        </defs>

        {/* Left arc: Giyu Water Breathing brush */}
        <motion.path
          d="M 118 22 C 58 24, 20 68, 22 124 C 24 178, 66 216, 126 218"
          fill="none"
          stroke="url(#giyuEnsoGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Right arc: Shinobu Insect Breathing brush */}
        <motion.path
          d="M 122 218 C 184 214, 220 170, 218 114 C 216 62, 174 26, 124 22"
          fill="none"
          stroke="url(#shinobuEnsoGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.25, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Thin inner golden shimmer ring */}
        <motion.circle
          cx="120"
          cy="120"
          r="92"
          fill="none"
          stroke="rgba(245, 210, 131, 0.36)"
          strokeWidth="1.5"
          strokeDasharray="6 10"
          initial={{ opacity: 0, rotate: -30 }}
          animate={{ opacity: 1, rotate: 0 }}
          transition={{ duration: 1.5, delay: 0.25 }}
        />
      </svg>

      {/* Tiny Butterfly ornament perched at top right of Enso */}
      <motion.svg
        viewBox="0 0 32 32"
        className="absolute top-3 right-5 w-7 h-7 drop-shadow-[0_0_8px_rgba(216,194,255,0.9)]"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0.95, 1.08, 0.95], opacity: 1 }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <path
          d="M16 16 C10 6, 2 8, 4 16 C2 22, 10 26, 16 17 C22 26, 30 22, 28 16 C30 8, 22 6, 16 16 Z"
          fill="#D8C2FF"
          stroke="#4A2C7A"
          strokeWidth="1.2"
        />
        <circle cx="9" cy="14" r="1.6" fill="#A8E6CF" />
        <circle cx="23" cy="14" r="1.6" fill="#A8E6CF" />
      </motion.svg>

      {/* Center text */}
      <motion.div
        className="relative z-10 flex flex-col items-center text-center px-4"
        initial={{ opacity: 0, scale: 0.88 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.3 }}
      >
        {subtitle && (
          <span className="font-editorial text-[11px] sm:text-xs uppercase tracking-[0.32em] text-[#f5d283] mb-1">
            {subtitle}
          </span>
        )}
        <h2 className="font-display-anime text-2xl sm:text-3xl tracking-wider text-gradient-hashira drop-shadow-[0_2px_12px_rgba(9,7,16,0.95)] leading-tight">
          {title}
        </h2>
      </motion.div>
    </div>
  );
}

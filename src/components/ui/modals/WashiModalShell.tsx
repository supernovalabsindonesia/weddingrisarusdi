'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

interface WashiModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function WashiModalShell({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
}: WashiModalShellProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#090710]/75 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="relative w-full max-w-lg max-h-[88dvh] flex flex-col rounded-3xl border border-[#d8c2ff]/45 bg-gradient-to-b from-[#faf8ff] via-[#f5f0ff] to-[#ede5ff] text-[#1b1a26] shadow-[0_24px_80px_rgba(9,7,16,0.75)] overflow-hidden"
          >
            {/* Subtle top Japanese ornament strip */}
            <div className="h-1.5 w-full bg-gradient-to-r from-[#1d7afc] via-[#9b72cf] to-[#a8e6cf]" />

            {/* Header */}
            <div className="flex items-start justify-between gap-4 px-5 pt-4 pb-3 border-b border-[#4a2c7a]/15">
              <div>
                {subtitle && (
                  <p className="text-[10px] uppercase tracking-[0.26em] text-[#4a2c7a] font-semibold">
                    {subtitle}
                  </p>
                )}
                <h3 className="font-editorial text-2xl font-bold text-[#1b1a26] leading-snug">
                  {title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup modal"
                className="flex items-center justify-center w-8 h-8 rounded-full bg-[#4a2c7a]/10 text-[#4a2c7a] hover:bg-[#4a2c7a]/20 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="washi-scroll flex-1 overflow-y-auto px-5 py-4">
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

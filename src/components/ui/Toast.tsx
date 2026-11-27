import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Lock } from 'lucide-react';

interface ToastProps {
  message: string | null;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, onClose }) => {
  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 pointer-events-none w-full max-w-md px-4">
      <AnimatePresence>
        {message && (
          <motion.div
            role="alert"
            aria-live="assertive"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.95 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="pointer-events-auto flex items-center justify-center space-x-3 bg-[#1e0a13]/95 text-[#F7F1E7] border border-[#D5B477]/40 px-5 py-3.5 rounded-full shadow-[0_10px_30px_rgba(0,0,0,0.6),0_0_20px_rgba(169,29,53,0.3)] backdrop-blur-md mx-auto text-center cursor-pointer"
            onClick={onClose}
          >
            <Lock className="w-4 h-4 text-[#D5B477] shrink-0 animate-pulse" />
            <span className="text-sm font-medium tracking-wide font-sans">{message}</span>
            <Sparkles className="w-4 h-4 text-[#D5B477] shrink-0" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

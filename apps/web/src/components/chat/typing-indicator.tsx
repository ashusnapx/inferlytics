'use client';

import { motion } from 'framer-motion';

export function TypingIndicator() {
  return (
    <div className="flex items-start gap-4 p-4 rounded-2xl glass-panel self-start max-w-[80%]">
      <div className="flex space-x-2 items-center h-6 px-1">
        <motion.div
          className="w-2.5 h-2.5 bg-blue-400 rounded-full"
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut', delay: 0 }}
        />
        <motion.div
          className="w-2.5 h-2.5 bg-indigo-400 rounded-full"
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut', delay: 0.15 }}
        />
        <motion.div
          className="w-2.5 h-2.5 bg-cyan-400 rounded-full"
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
        />
      </div>
    </div>
  );
}

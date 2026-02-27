import React from 'react';
import { motion } from 'framer-motion';

export default function Loader({ label = 'Loading model...', progress = 0 }) {
  return (
    <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-slate-950/90 via-slate-900/85 to-slate-950/90 backdrop-blur-sm">
      <motion.div
        className="glass-panel-lg rounded-3xl px-8 py-7 text-center space-y-5 max-w-sm"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        {/* Title */}
        <div className="space-y-1">
          <h2 className="text-xl font-display font-bold text-white">Loading Your Model</h2>
          <p className="text-sm text-white/60">{label}</p>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2.5">
          <div className="h-3 w-full bg-white/10 rounded-full overflow-hidden border border-white/15 shadow-inner">
            <motion.div
              className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-cyan-400 rounded-full shadow-lg shadow-cyan-500/40"
              initial={{ width: '0%' }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            />
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-white/60 font-medium">Progress</span>
            <span className="text-sm font-bold text-cyan-300">{Math.round(progress)}%</span>
          </div>
        </div>

        {/* Loading Animation */}
        <div className="flex justify-center gap-1.5 pt-2">
          {[0, 1, 2].map((idx) => (
            <motion.div
              key={idx}
              className="w-2 h-2 rounded-full bg-cyan-400"
              animate={{ scale: [1, 1.5, 1], opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 1.2, delay: idx * 0.2, repeat: Infinity }}
            />
          ))}
        </div>

        {/* Loading Message */}
        <p className="text-xs text-white/50 pt-2">This may take a moment...</p>
      </motion.div>
    </div>
  );
}

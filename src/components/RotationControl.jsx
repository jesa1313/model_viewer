'use client';
import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCw } from 'lucide-react';
import { motion } from 'framer-motion';

export default function RotationControl({ onRotationChange, isRotating, setIsRotating }) {
  const [rotationSpeed, setRotationSpeed] = useState(1);

  useEffect(() => {
    if (!isRotating) return;

    const interval = setInterval(() => {
      onRotationChange((prev) => (prev + rotationSpeed) % 360);
    }, 50);

    return () => clearInterval(interval);
  }, [isRotating, rotationSpeed, onRotationChange]);

  return (
    <motion.div 
      className="glass-panel-lg rounded-3xl p-5 space-y-4 w-80 shadow-2xl animate-fade-in-up"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="panel-title text-cyan-300">
          <RotateCw size={18} />
          360° View
        </h3>
      </div>

      {/* Play/Stop Button */}
      <motion.button
        className={`w-full px-4 py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2.5 transition-all ${
          isRotating
            ? 'bg-gradient-to-r from-red-500/25 to-orange-500/15 text-red-200 border border-red-400/40 shadow-lg shadow-red-500/10'
            : 'floating-button shadow-lg hover:shadow-xl'
        }`}
        onClick={() => setIsRotating(!isRotating)}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        {isRotating ? (
          <>
            <Pause size={18} />
            <span>Stop Rotation</span>
          </>
        ) : (
          <>
            <Play size={18} />
            <span>Start Auto Rotate</span>
          </>
        )}
      </motion.button>

      {/* Speed Control */}
      <div className="card bg-gradient-to-br from-cyan-500/10 to-blue-500/5 border border-cyan-400/30">
        <div className="flex items-center justify-between mb-3">
          <label className="text-xs font-bold text-cyan-300 uppercase tracking-wider">Rotation Speed</label>
          <span className="text-sm font-bold text-cyan-300 bg-cyan-500/20 px-2.5 py-1 rounded-lg">
            {rotationSpeed.toFixed(1)}x
          </span>
        </div>
        <input
          type="range"
          min="0.5"
          max="3"
          step="0.5"
          value={rotationSpeed}
          onChange={(e) => setRotationSpeed(parseFloat(e.target.value))}
          className="w-full h-2.5 bg-white/15 rounded-full cursor-pointer accent-cyan-400"
        />
        <div className="flex justify-between text-[10px] text-white/50 mt-2.5 font-semibold">
          <span>🐢 Slow</span>
          <span>⚡ Fast</span>
        </div>
      </div>

      {/* Info Card */}
      <div className="card bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border border-emerald-400/30">
        <p className="text-xs text-white/80 leading-relaxed">
          <span className="text-base mr-2">💡</span>
          Automatically rotate your model from all angles. Perfect for presentations and product showcases!
        </p>
      </div>

      {/* Status Indicator */}
      {isRotating && (
        <motion.div
          className="flex items-center justify-center gap-2 text-xs text-cyan-300 font-semibold py-2 px-3 bg-cyan-500/10 rounded-lg border border-cyan-400/30"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="w-2 h-2 bg-cyan-400 rounded-full"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <span>Currently rotating...</span>
        </motion.div>
      )}
    </motion.div>
  );
}

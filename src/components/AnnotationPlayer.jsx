'use client';
import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Play, Pause, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AnnotationPlayer({ annotations, activeId, onSelect }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!isPlaying || annotations.length === 0) return;

    const timer = setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % annotations.length);
      onSelect(annotations[(currentIndex + 1) % annotations.length].id);
    }, 3500);

    return () => clearTimeout(timer);
  }, [isPlaying, currentIndex, annotations, onSelect]);

  if (!annotations || annotations.length === 0) {
    return (
      <div className="card bg-white/5 border-dashed border-white/20">
        <p className="text-center text-sm text-white/60 py-6">
          📍 No annotations yet
        </p>
      </div>
    );
  }

  const current = annotations[currentIndex];

  const handlePrevious = () => {
    const newIndex = (currentIndex - 1 + annotations.length) % annotations.length;
    setCurrentIndex(newIndex);
    onSelect(annotations[newIndex].id);
    setIsPlaying(false);
  };

  const handleNext = () => {
    const newIndex = (currentIndex + 1) % annotations.length;
    setCurrentIndex(newIndex);
    onSelect(annotations[newIndex].id);
    setIsPlaying(false);
  };

  return (
    <motion.div 
      className="space-y-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Current Annotation Display */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          className="card bg-gradient-to-br from-cyan-500/15 to-blue-500/10 border border-cyan-400/30"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
        >
          {/* Progress Indicator */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-sm font-bold text-slate-900">
                {current?.label || currentIndex + 1}
              </div>
              <div>
                <p className="text-xs text-white/60 font-medium">Point {currentIndex + 1} of {annotations.length}</p>
                <p className="text-xs text-cyan-300 font-bold">{current?.title}</p>
              </div>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-white/80 leading-relaxed mb-2.5 py-2.5 px-3 bg-white/5 rounded-lg border border-white/10">
            {current?.description || 'No description available'}
          </p>

          {/* Progress Bar */}
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-cyan-400 to-blue-500"
              initial={{ width: '0%' }}
              animate={{ width: `${((currentIndex + 1) / annotations.length) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Controls */}
      <div className="flex items-center gap-2.5">
        <motion.button
          className="floating-button px-3 py-2.5 rounded-lg flex items-center justify-center transition-all hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed"
          onClick={handlePrevious}
          disabled={annotations.length <= 1}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          title="Previous annotation"
        >
          <ChevronLeft size={16} />
        </motion.button>

        <motion.button
          className={`flex-1 px-4 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${
            isPlaying
              ? 'bg-gradient-to-r from-red-500/25 to-orange-500/15 text-red-200 border border-red-400/40 shadow-lg shadow-red-500/10'
              : 'floating-button shadow-lg hover:shadow-xl'
          }`}
          onClick={() => setIsPlaying(!isPlaying)}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          title={isPlaying ? 'Stop auto-play' : 'Start auto-play'}
        >
          {isPlaying ? (
            <>
              <Pause size={14} />
              <span>Stop</span>
            </>
          ) : (
            <>
              <Play size={14} />
              <span>Play</span>
            </>
          )}
        </motion.button>

        <motion.button
          className="floating-button px-3 py-2.5 rounded-lg flex items-center justify-center transition-all hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed"
          onClick={handleNext}
          disabled={annotations.length <= 1}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          title="Next annotation"
        >
          <ChevronRight size={16} />
        </motion.button>
      </div>

      {/* Quick Navigation Buttons */}
      <div className="flex flex-wrap gap-1.5 pt-2">
        {annotations.map((ann, idx) => (
          <motion.button
            key={ann.id}
            className={`h-9 w-9 rounded-lg font-bold text-xs transition-all flex items-center justify-center ${
              ann.id === activeId
                ? 'bg-gradient-to-br from-cyan-400 to-blue-500 text-slate-900 shadow-lg shadow-cyan-500/40'
                : 'bg-white/10 text-white/70 border border-white/20 hover:bg-white/20'
            }`}
            onClick={() => {
              setCurrentIndex(idx);
              onSelect(ann.id);
              setIsPlaying(false);
            }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            title={ann.title}
          >
            {ann.label || idx + 1}
          </motion.button>
        ))}
      </div>

      {/* Auto-play Status */}
      {isPlaying && (
        <motion.div
          className="flex items-center justify-center gap-2 text-xs text-cyan-300 font-semibold py-2 px-3 bg-cyan-500/10 rounded-lg border border-cyan-400/30"
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
        >
          <motion.div
            className="w-2 h-2 bg-cyan-400 rounded-full"
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <span>Auto-playing annotations (3.5s per point)</span>
        </motion.div>
      )}
    </motion.div>
  );
}

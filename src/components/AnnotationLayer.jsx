'use client';
import React from 'react';
import { Html } from '@react-three/drei';
import { motion } from 'framer-motion';

export default function AnnotationLayer({ annotations, activeId, onSelect }) {
  return annotations.map((annotation, idx) => (
    <Html
      key={annotation.id}
      position={annotation.position}
      center
      distanceFactor={10}
      className="pointer-events-auto"
    >
      <motion.button
        className={`rounded-full w-10 h-10 text-xs font-bold border-2 transition-all shadow-lg ${
          annotation.id === activeId
            ? 'bg-gradient-to-br from-cyan-400 to-blue-500 text-slate-900 border-cyan-200 shadow-cyan-500/50 scale-125'
            : 'bg-gradient-to-br from-slate-700 to-slate-800 text-white border-white/30 hover:border-white/60 shadow-slate-900/50'
        }`}
        onClick={() => onSelect(annotation.id)}
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.95 }}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: idx * 0.05 }}
        title={`${annotation.label}. ${annotation.title}`}
      >
        {annotation.label || 'i'}
      </motion.button>
    </Html>
  ));
}

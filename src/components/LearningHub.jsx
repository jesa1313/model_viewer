'use client';
import React, { useState } from 'react';
import { BookOpen, HelpCircle, Info, Minimize2, Maximize2, X } from 'lucide-react';
import AnnotationPlayer from './AnnotationPlayer.jsx';
import QuizPanel from './QuizPanel.jsx';
import { motion, AnimatePresence } from 'framer-motion';

export default function LearningHub({ metadata, annotations, activeAnnotationId, onSelectAnnotation, onClose }) {
  const [activeTab, setActiveTab] = useState('guide');
  const [isMinimized, setIsMinimized] = useState(false);

  const tabs = [
    { id: 'guide', icon: BookOpen, label: 'Guide' },
    { id: 'annotations', icon: Info, label: `Points (${annotations?.length || 0})` },
    { id: 'quiz', icon: HelpCircle, label: 'Quiz' },
  ];

  if (isMinimized) {
    return (
      <div className="fixed right-4 bottom-32 z-40 animate-fade-in-up">
        <button
          className="floating-button px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-lg hover:shadow-xl transition-all"
          onClick={() => setIsMinimized(false)}
          title="Expand Learning Hub"
        >
          <span className="text-lg">📚</span>
          <span>Learning Hub</span>
        </button>
      </div>
    );
  }

  return (
    <motion.div
      className="glass-panel-lg rounded-3xl p-5 space-y-4 h-full flex flex-col animate-fade-in-up shadow-2xl"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="panel-title text-cyan-300 text-base">
          <span className="text-lg">📚</span>
          Learning Hub
        </h2>
        <div className="flex items-center gap-2">
          <button
            className="p-2 hover:bg-white/10 rounded-lg transition text-white/70 hover:text-white"
            onClick={() => setIsMinimized(true)}
            title="Minimize"
          >
            <Minimize2 size={16} />
          </button>
          <button
            className="p-2 hover:bg-white/10 rounded-lg transition text-white/70 hover:text-white"
            onClick={onClose}
            title="Close"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 border-b border-white/10 pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`tab-button flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === tab.id
                ? 'tab-button active bg-gradient-to-r from-cyan-500/20 to-blue-500/10 text-cyan-300 border border-cyan-400/40'
                : 'tab-button text-white/60 hover:text-white/80 border border-transparent'
            }`}
            onClick={() => setActiveTab(tab.id)}
          >
            <tab.icon size={15} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto pr-2">
        <AnimatePresence mode="wait">
          {activeTab === 'guide' && (
            <motion.div
              key="guide"
              className="space-y-3.5"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {/* Introduction Card */}
              <div className="card bg-gradient-to-br from-cyan-500/15 to-blue-500/10 border border-cyan-400/30 hover:border-cyan-400/50">
                <h4 className="text-sm font-semibold text-cyan-300 mb-2.5 flex items-center gap-2">
                  <span className="text-base">📚</span>
                  Learning Guide
                </h4>
                <p className="text-xs text-white/70 leading-relaxed">
                  {metadata?.description || 'Explore the interactive model to understand its structure. Click on hotspots to learn more about specific parts. Test your knowledge with the quiz.'}
                </p>
              </div>

              {/* Controls Card */}
              <div className="card">
                <h4 className="text-sm font-semibold text-white mb-2.5 flex items-center gap-2">
                  <span className="text-base">🎮</span>
                  Controls
                </h4>
                <ul className="text-xs text-white/70 space-y-2">
                  <li className="flex gap-2">
                    <span className="text-cyan-300 font-bold flex-shrink-0">•</span>
                    <span><span className="text-cyan-300 font-medium">Drag</span> to rotate the model</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-cyan-300 font-bold flex-shrink-0">•</span>
                    <span><span className="text-cyan-300 font-medium">Scroll</span> to zoom in/out</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-cyan-300 font-bold flex-shrink-0">•</span>
                    <span><span className="text-cyan-300 font-medium">Click annotations</span> to explore</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-cyan-300 font-bold flex-shrink-0">•</span>
                    <span>Use <span className="text-cyan-300 font-medium">Play</span> to auto-navigate</span>
                  </li>
                </ul>
              </div>

              {/* Learning Objective */}
              {metadata?.objective && (
                <div className="card bg-gradient-to-br from-amber-500/10 to-orange-500/5 border border-amber-400/30 hover:border-amber-400/50">
                  <h4 className="text-sm font-semibold text-amber-300 mb-2 flex items-center gap-2">
                    <span className="text-base">🎯</span>
                    Learning Objective
                  </h4>
                  <p className="text-xs text-white/70 leading-relaxed">{metadata.objective}</p>
                </div>
              )}

              {/* Tips Card */}
              <div className="card bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border border-emerald-400/30 hover:border-emerald-400/50">
                <h4 className="text-sm font-semibold text-emerald-300 mb-2 flex items-center gap-2">
                  <span className="text-base">💡</span>
                  Pro Tips
                </h4>
                <ul className="text-xs text-white/70 space-y-1.5">
                  <li>• Use different environments to see how lighting affects your understanding</li>
                  <li>• Try wireframe mode to see internal structures</li>
                  <li>• Adjust transparency to explore layered components</li>
                </ul>
              </div>
            </motion.div>
          )}

          {activeTab === 'annotations' && (
            <motion.div
              key="annotations"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <AnnotationPlayer
                annotations={annotations}
                activeId={activeAnnotationId}
                onSelect={onSelectAnnotation}
              />
            </motion.div>
          )}

          {activeTab === 'quiz' && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <QuizPanel
                metadata={metadata}
                onClose={() => setActiveTab('guide')}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

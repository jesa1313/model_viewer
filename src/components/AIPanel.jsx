'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Sparkles } from 'lucide-react';

export default function AIPanel({ open, onClose, annotation }) {
  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleAsk = () => {
    if (question.trim()) {
      setIsLoading(true);
      // Simulate API call
      setTimeout(() => {
        setIsLoading(false);
        setQuestion('');
      }, 2000);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          className="absolute right-4 top-4 bottom-4 w-[320px] md:w-[380px] glass-panel-lg rounded-3xl p-6 flex flex-col shadow-2xl"
          initial={{ x: 40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 40, opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            <h2 className="panel-title text-cyan-300 text-base">
              <Sparkles size={18} />
              Curio AI Coach
            </h2>
            <button
              className="p-2 hover:bg-white/10 rounded-lg transition text-white/70 hover:text-white"
              onClick={onClose}
              aria-label="Close AI panel"
              title="Close"
            >
              <X size={18} />
            </button>
          </div>

          <div className="divider mb-5"></div>

          {/* Content Area */}
          <div className="flex-1 overflow-auto space-y-4 pr-2">
            {annotation ? (
              <motion.div
                className="card bg-gradient-to-br from-cyan-500/15 to-blue-500/10 border border-cyan-400/30"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <h3 className="font-display text-sm font-bold uppercase tracking-wide text-cyan-300 mb-2.5">
                  {annotation.title}
                </h3>
                <p className="text-xs text-white/80 leading-relaxed">
                  {annotation.explanation || 'This is an important anatomical structure. Explore its features using the interactive model.'}
                </p>
              </motion.div>
            ) : (
              <div className="card bg-white/5 border-dashed border-white/20">
                <p className="text-xs text-white/60 text-center py-4">
                  👆 Select a hotspot to see its explanation
                </p>
              </div>
            )}

            {/* Question Card */}
            <div className="card bg-gradient-to-br from-amber-500/10 to-yellow-500/5 border border-amber-400/30">
              <p className="text-xs text-amber-300 uppercase font-bold tracking-wider mb-3">Ask Curio AI</p>
              <textarea
                className="input-field w-full resize-none mb-3"
                rows={4}
                placeholder={annotation ? `Ask about ${annotation.title}...` : 'Select an annotation to ask questions...'}
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                disabled={!annotation}
              />
              <button
                className="w-full floating-button px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleAsk}
                disabled={!question.trim() || isLoading || !annotation}
              >
                {isLoading ? (
                  <>
                    <motion.div
                      className="w-4 h-4 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity }}
                    />
                    <span>Thinking...</span>
                  </>
                ) : (
                  <>
                    <Send size={14} />
                    <span>Ask</span>
                  </>
                )}
              </button>
              <p className="text-[10px] text-white/50 mt-2 font-medium">
                ⚡ AI response will appear here (ready for integration)
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-4 pt-4 border-t border-white/10">
            <p className="text-[10px] text-white/40 text-center font-medium">
              Powered by Curio AI • Always learning along with you
            </p>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

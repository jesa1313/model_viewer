'use client';
import React, { useState } from 'react';
import { CheckCircle, XCircle, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function QuizPanel({ metadata, onClose }) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  const questions = metadata?.quiz || [
    {
      id: 'q1',
      question: 'What is the main function of this structure?',
      options: ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
      correct: 0
    },
    {
      id: 'q2',
      question: 'Which part is highlighted?',
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correct: 1
    }
  ];

  const currentQuestion = questions[currentQuestionIndex];
  const selectedAnswer = selectedAnswers[currentQuestion.id];
  const allAnswered = Object.keys(selectedAnswers).length === questions.length;

  const handleSelectAnswer = (index) => {
    if (!showResults) {
      setSelectedAnswers((prev) => ({
        ...prev,
        [currentQuestion.id]: index
      }));
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handleSubmit = () => {
    setShowResults(true);
  };

  const handleReset = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setShowResults(false);
  };

  if (showResults) {
    const correct = Object.entries(selectedAnswers).filter(
      ([key, value]) => value === questions.find(q => q.id === key)?.correct
    ).length;
    const score = Math.round((correct / questions.length) * 100);

    return (
      <motion.div
        className="glass-panel-lg rounded-3xl p-6 space-y-5 animate-fade-in-up"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="text-center space-y-2">
          <h3 className="text-2xl font-display font-bold text-white">Quiz Complete! 🎉</h3>
          <p className="text-sm text-white/60">Here's how you did</p>
        </div>

        <div className="bg-gradient-to-br from-cyan-500/25 to-blue-500/15 rounded-2xl p-6 border border-cyan-400/40 text-center">
          <motion.p
            className="text-5xl font-display font-bold text-cyan-300"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            {score}%
          </motion.p>
          <p className="text-white/80 text-sm mt-2 font-medium">
            {correct} out of {questions.length} correct
          </p>
        </div>

        <div className="space-y-2 max-h-56 overflow-y-auto pr-2">
          {questions.map((q, idx) => {
            const userAnswer = selectedAnswers[q.id];
            const isCorrect = userAnswer === q.correct;
            return (
              <motion.div
                key={q.id}
                className="card bg-white/5 border border-white/15"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex-shrink-0">
                    {isCorrect ? (
                      <CheckCircle size={18} className="text-green-400 animate-fade-in-up" />
                    ) : (
                      <XCircle size={18} className="text-red-400 animate-fade-in-up" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm font-semibold ${isCorrect ? 'text-green-300' : 'text-white'}`}>
                      Q{idx + 1}: {q.options[userAnswer]}
                    </p>
                    {!isCorrect && (
                      <p className="text-xs text-green-300 mt-1.5 font-medium">
                        ✓ Correct: {q.options[q.correct]}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="divider"></div>

        <div className="flex gap-2">
          <button
            className="flex-1 floating-button px-4 py-3 rounded-lg text-sm font-semibold flex items-center justify-center gap-2"
            onClick={handleReset}
          >
            <RotateCcw size={16} />
            Retake Quiz
          </button>
          <button
            className="flex-1 px-4 py-3 rounded-lg text-sm font-semibold bg-white/10 text-white border border-white/20 hover:bg-white/15 transition-all"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="glass-panel-lg rounded-3xl p-6 space-y-5"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-display font-semibold text-cyan-300">🎯 Quiz Mode</h3>
          <p className="text-xs text-white/60 mt-0.5">
            Question <span className="text-cyan-400 font-bold">{currentQuestionIndex + 1}</span> of <span className="font-bold">{questions.length}</span>
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden border border-white/15">
        <motion.div
          className="h-full bg-gradient-to-r from-cyan-400 to-blue-500"
          layoutId="progress"
          initial={{ width: '0%' }}
          animate={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>

      {/* Question */}
      <div className="space-y-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestionIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            <p className="text-base font-semibold text-white leading-relaxed">
              {currentQuestion.question}
            </p>

            {/* Answer Options */}
            <div className="space-y-2.5">
              {currentQuestion.options.map((option, idx) => (
                <motion.button
                  key={idx}
                  className={`w-full text-left px-4 py-3 rounded-lg border transition-all font-medium text-sm ${
                    selectedAnswer === idx
                      ? 'bg-cyan-500/25 border-cyan-400/50 text-white shadow-lg shadow-cyan-500/20'
                      : 'bg-white/5 border-white/15 text-white/80 hover:bg-white/10 hover:border-white/25'
                  }`}
                  onClick={() => handleSelectAnswer(idx)}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                >
                  <span className="font-bold text-cyan-300 mr-2">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  {option}
                </motion.button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation Buttons */}
      <div className="divider"></div>

      <div className="flex gap-2">
        <button
          className="flex-1 px-4 py-3 rounded-lg text-sm bg-white/10 border border-white/20 text-white hover:bg-white/15 disabled:opacity-40 disabled:cursor-not-allowed font-semibold transition-all"
          onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
          disabled={currentQuestionIndex === 0}
        >
          ← Previous
        </button>

        {currentQuestionIndex < questions.length - 1 ? (
          <button
            className="flex-1 floating-button px-4 py-3 rounded-lg text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            onClick={handleNext}
            disabled={selectedAnswer === undefined}
          >
            Next →
          </button>
        ) : (
          <button
            className="flex-1 floating-button px-4 py-3 rounded-lg text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            onClick={handleSubmit}
            disabled={!allAnswered}
          >
            Submit Quiz
          </button>
        )}
      </div>
    </motion.div>
  );
}

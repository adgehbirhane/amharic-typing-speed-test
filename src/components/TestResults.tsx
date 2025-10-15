'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { TypingResult } from '@/types/typing';

interface TestResultsProps {
  result: TypingResult;
  onRestart: () => void;
  onNextTest: () => void;
}

export function TestResults({ result, onRestart, onNextTest }: TestResultsProps) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <motion.div
      className="w-full max-w-4xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <br />
      {/* Results Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
        <motion.div className="result-item" variants={itemVariants}>
          <div className="result-value text-main text-4xl font-bold">{Math.round(result.wpm)}</div>
          <div className="result-label text-sub">ቃላት በደቂቃ</div>
        </motion.div>

        <motion.div className="result-item" variants={itemVariants}>
          <div className="result-value text-main text-4xl font-bold">{Math.round(result.accuracy)}%</div>
          <div className="result-label text-sub">ትክክለኛነት</div>
        </motion.div>

        <motion.div className="result-item" variants={itemVariants}>
          <div className="result-value text-main text-4xl font-bold">{result.correctCharacters}</div>
          <div className="result-label text-sub">ትክክል</div>
        </motion.div>

        <motion.div className="result-item" variants={itemVariants}>
          <div className="result-value text-main text-4xl font-bold">{result.incorrectCharacters}</div>
          <div className="result-label text-sub">ስህተት</div>
        </motion.div>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-8 text-center">
        <div>
          <div className="text-main text-lg font-medium">
            {Math.round(result.rawWpm)}
          </div>
          <div className="text-sub text-sm">ጥሬ ፍጥነት</div>
        </div>

        <div>
          <div className="text-main text-lg font-medium">
            {result.totalCharacters}
          </div>
          <div className="text-sub text-sm">ፊደላት</div>
        </div>

        <div>
          <div className="text-main text-lg font-medium">
            {Math.round(result.timeElapsed / 1000)}ሰ
          </div>
          <div className="text-sub text-sm">ጊዜ</div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-center gap-4 flex-wrap">
        <button
          onClick={onRestart}
          className="config-button px-6 py-2 bg-sub-alt hover:bg-main hover:text-bg-color transition-colors rounded-lg"
        >
          <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          ፈተናን እንደገና ጀምር
        </button>

        <button
          onClick={onNextTest}
          className="config-button px-6 py-2 bg-main text-bg-color hover:opacity-80 transition-opacity rounded-lg"
        >
          <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
          ቀጣይ ፈተና
        </button>

        <button
          onClick={() => {
            // Save to leaderboard functionality can be added here
            console.log('Save result:', result);
          }}
          className="config-button px-6 py-2 bg-sub-alt hover:bg-main hover:text-bg-color transition-colors rounded-lg"
        >
          <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
          </svg>
          ውጤት አስቀምጥ
        </button>
      </div>

      {/* Performance Message */}
      <div className="text-center mt-6">
        <p className="text-sub text-sm">
          {getPerformanceMessage(result.wpm, result.accuracy)}
        </p>
      </div>
    </motion.div>
  );
}

function getPerformanceMessage(wpm: number, accuracy: number): string {
  if (accuracy < 80) {
    return "በመጀመሪያ ትክክለኛነት ላይ ያተኩሩ፣ ፍጥነት በተፈጥሮ ይከተላል።";
  } else if (wpm < 20) {
    return "ጥሩ ጅምር! የጡንቻ ማስታወሻ ለመገንባት መለማመድ ይቀጥሉ።";
  } else if (wpm < 40) {
    return "ጥሩ እድገት! ጠንካራ የመተየብ ክህሎት እያዳበሩ ነው።";
  } else if (wpm < 60) {
    return "እጅግ ጥሩ የመተየብ ፍጥነት! ከአማካይ በላይ ነዎት።";
  } else if (wpm < 80) {
    return "ድንቅ! በከፍተኛ ደረጃ መተየብ ባለሙያዎች ውስጥ ነዎት።";
  } else {
    return "አስደናቂ ፍጥነት! የመተየብ ባለሙያ ነዎት!";
  }
}

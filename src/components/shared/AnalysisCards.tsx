import React, { useState } from 'react';
import type { PredictedQuestion, KeyTopic } from '../../types';
import { ChevronDown, ArrowUp, ArrowDown, Minus, Copy, Check, Sparkles, BookOpen, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const ConfidenceBadge: React.FC<{ confidence: 'High' | 'Medium' | 'Low'; probability?: number }> = ({ confidence, probability }) => {
  const confidenceColor = {
    High: 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800',
    Medium: 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800',
    Low: 'text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800',
  };

  return (
    <div className="flex items-center gap-2">
      <span className={`px-2 py-0.5 text-[11px] font-semibold rounded-md border ${confidenceColor[confidence]}`}>
        {confidence}
      </span>
      {probability !== undefined && (
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300 tabular-nums">
          {probability}%
        </span>
      )}
    </div>
  );
};

export const PredictedQuestionCard: React.FC<{ item: PredictedQuestion }> = ({ item }) => {
  const [isDetailsVisible, setIsDetailsVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(item.question);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-colors flex flex-col justify-between">
      <div>
        {/* Header: Question Text, Confidence Badge & Copy */}
        <div className="flex justify-between items-start gap-3 mb-2.5">
          <h4 className="font-semibold text-slate-900 dark:text-white text-sm sm:text-base leading-snug">
            {item.question}
          </h4>
          <div className="shrink-0 flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopy}
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Copy question text"
              aria-label="Copy question"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
            <ConfidenceBadge confidence={item.confidence} probability={item.probability} />
          </div>
        </div>

        {/* Unboxed Metadata row */}
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-4">
          <span className="font-medium text-slate-700 dark:text-slate-300">{item.topic}</span>
          {item.probability !== undefined && (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{item.probability}% forecast likelihood</span>
            </>
          )}
        </div>
      </div>

      {/* Accordion for AI reasoning */}
      <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
        <button 
          type="button"
          onClick={() => setIsDetailsVisible(!isDetailsVisible)}
          className="flex items-center justify-between w-full text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 py-1 transition-colors cursor-pointer"
          aria-expanded={isDetailsVisible}
        >
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            {isDetailsVisible ? 'Hide AI Analysis' : 'Show AI Pattern Analysis'}
          </span>
          <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isDetailsVisible ? 'rotate-180' : ''}`} />
        </button>

        <AnimatePresence>
          {isDetailsVisible && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="space-y-2 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-100 dark:border-slate-800 mt-2">
                <div>
                  <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-0.5">
                    Historical Rationale
                  </span>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {item.reason}
                  </p>
                </div>
                {item.practiceQuestion && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block mb-0.5">
                      Sample Variation
                    </span>
                    <p className="text-xs italic text-slate-700 dark:text-slate-300 leading-relaxed">
                      "{item.practiceQuestion}"
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export const TrendIndicator: React.FC<{ trend: 'Increasing' | 'Stable' | 'Decreasing' }> = ({ trend }) => {
  const trendInfo = {
    Increasing: {
      icon: <ArrowUp className="h-3 w-3" />,
      color: 'text-emerald-700 dark:text-emerald-400',
      bgColor: 'bg-emerald-50 dark:bg-emerald-950/40',
      borderColor: 'border-emerald-200 dark:border-emerald-800'
    },
    Stable: {
      icon: <Minus className="h-3 w-3" />,
      color: 'text-blue-700 dark:text-blue-400',
      bgColor: 'bg-blue-50 dark:bg-blue-950/40',
      borderColor: 'border-blue-200 dark:border-blue-800'
    },
    Decreasing: {
      icon: <ArrowDown className="h-3 w-3" />,
      color: 'text-rose-700 dark:text-rose-400',
      bgColor: 'bg-rose-50 dark:bg-rose-950/40',
      borderColor: 'border-rose-200 dark:border-rose-800'
    }
  };

  const { icon, color, bgColor, borderColor } = trendInfo[trend] || trendInfo.Stable;

  return (
    <div className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${bgColor} ${color} ${borderColor}`}>
      {icon}
      <span>{trend}</span>
    </div>
  );
};

export const KeyTopicCard: React.FC<{ item: KeyTopic }> = ({ item }) => {
  const totalOccurrences = item.yearlyFrequency?.reduce((sum, yf) => sum + yf.count, 0) || item.frequency;

  return (
    <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-start gap-2 mb-2">
          <h4 className="font-semibold text-slate-900 dark:text-white text-sm leading-snug">
            {item.topic}
          </h4>
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 tabular-nums shrink-0">
            {totalOccurrences}x
          </span>
        </div>

        {item.yearlyFrequency && item.yearlyFrequency.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {item.yearlyFrequency.slice(0, 3).map((yf, i) => (
              <span key={i} className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {yf.year}: {yf.count}x {i < Math.min(item.yearlyFrequency!.length, 3) - 1 ? '·' : ''}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Recurrence Trend
        </span>
        <TrendIndicator trend={item.trend} />
      </div>
    </div>
  );
};

import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, Lightbulb, Trophy, AlertTriangle } from 'lucide-react';

export default function InsightCard({ insights }) {
  if (!insights) return null;

  const trendIcon = {
    improving: <TrendingUp className="w-4 h-4 text-success-500" />,
    declining: <TrendingDown className="w-4 h-4 text-red-400" />,
    stable: <Minus className="w-4 h-4 text-gray-400" />,
    neutral: <Minus className="w-4 h-4 text-gray-400" />,
  };

  const trendLabel = {
    improving: 'Improving',
    declining: 'Needs Attention',
    stable: 'Stable',
    neutral: 'Get Started',
  };

  const trendColor = {
    improving: 'text-success-500',
    declining: 'text-red-400',
    stable: 'text-gray-400',
    neutral: 'text-gray-400',
  };

  return (
    <div className="glass-card p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Lightbulb className="w-5 h-5 text-amber-400" />
        <h3 className="section-title">Insights</h3>
      </div>

      {/* Trend */}
      <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 dark:bg-surface-700/50">
        {trendIcon[insights.trend]}
        <span className={`text-sm font-medium ${trendColor[insights.trend]}`}>
          Monthly trend: {trendLabel[insights.trend]}
        </span>
      </div>

      {/* Best & Worst */}
      <div className="grid grid-cols-2 gap-3">
        {insights.bestHabit && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3 rounded-lg bg-success-500/5 border border-success-500/10"
          >
            <div className="flex items-center gap-1.5 mb-1">
              <Trophy className="w-3.5 h-3.5 text-success-500" />
              <span className="text-[10px] uppercase tracking-wider text-success-600 dark:text-success-400 font-medium">
                Best Habit
              </span>
            </div>
            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
              {insights.bestHabit.name}
            </p>
            <p className="text-xs text-gray-500">{insights.bestHabit.rate}% completion</p>
          </motion.div>
        )}

        {insights.weakestHabit && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/10"
          >
            <div className="flex items-center gap-1.5 mb-1">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-[10px] uppercase tracking-wider text-amber-600 dark:text-amber-400 font-medium">
                Needs Work
              </span>
            </div>
            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
              {insights.weakestHabit.name}
            </p>
            <p className="text-xs text-gray-500">{insights.weakestHabit.rate}% completion</p>
          </motion.div>
        )}
      </div>

      {/* Suggestions */}
      {insights.suggestions?.length > 0 && (
        <div className="space-y-2">
          {insights.suggestions.map((suggestion, i) => (
            <motion.p
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed pl-3 border-l-2 border-primary-500/30"
            >
              {suggestion}
            </motion.p>
          ))}
        </div>
      )}
    </div>
  );
}

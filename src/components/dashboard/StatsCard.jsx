import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, Flame, Target, Award, CheckCircle } from 'lucide-react';

const iconMap = {
  totalHabits: Target,
  completionRate: CheckCircle,
  currentStreak: Flame,
  bestStreak: Award,
};

const colorMap = {
  totalHabits: 'from-blue-500 to-cyan-500',
  completionRate: 'from-success-500 to-emerald-400',
  currentStreak: 'from-orange-500 to-amber-400',
  bestStreak: 'from-primary-500 to-pink-500',
};

export default function StatsCard({ label, value, suffix = '', type, trend, delay = 0 }) {
  const Icon = iconMap[type] || Target;
  const gradient = colorMap[type] || colorMap.totalHabits;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="glass-card-hover p-5"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
            {label}
          </p>
          <div className="flex items-baseline gap-1">
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: delay + 0.2 }}
              className="text-3xl font-heading font-bold text-gray-900 dark:text-white"
            >
              {value}
            </motion.span>
            {suffix && (
              <span className="text-sm text-gray-400">{suffix}</span>
            )}
          </div>
        </div>
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>

      {trend !== undefined && (
        <div className="flex items-center gap-1 mt-3">
          {trend > 0 ? (
            <TrendingUp className="w-3.5 h-3.5 text-success-500" />
          ) : trend < 0 ? (
            <TrendingDown className="w-3.5 h-3.5 text-red-400" />
          ) : (
            <Minus className="w-3.5 h-3.5 text-gray-400" />
          )}
          <span className={`text-xs font-medium ${trend > 0 ? 'text-success-500' : trend < 0 ? 'text-red-400' : 'text-gray-400'}`}>
            {trend > 0 ? '+' : ''}{trend}% from last month
          </span>
        </div>
      )}
    </motion.div>
  );
}

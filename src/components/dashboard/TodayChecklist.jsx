import { memo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { getTodayStr, isDateApplicable } from '../../utils/dateUtils';
import { getCategoryById } from '../../utils/constants';
import useHabitStore from '../../store/habitStore';

const TodayChecklist = memo(function TodayChecklist() {
  const { habits, toggleCompletion, isCompleted } = useHabitStore();
  const today = getTodayStr();
  const todayDow = new Date().getDay();

  const todayHabits = habits.filter((h) =>
    !h.isArchived && isDateApplicable(today, h.frequency, h.customDays || [])
  );

  const completedCount = todayHabits.filter((h) => isCompleted(h.id, today)).length;

  if (todayHabits.length === 0) {
    return (
      <div className="glass-card p-5">
        <h3 className="section-title mb-3">Today's Habits</h3>
        <p className="text-sm text-gray-400 text-center py-6">No habits scheduled for today</p>
      </div>
    );
  }

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="section-title">Today's Habits</h3>
        <span className="text-sm text-gray-500">
          {completedCount}/{todayHabits.length}
        </span>
      </div>

      {/* Progress */}
      <div className="w-full h-1.5 bg-gray-100 dark:bg-surface-700 rounded-full mb-4 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${(completedCount / todayHabits.length) * 100}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="h-full bg-gradient-to-r from-primary-500 to-success-500 rounded-full"
        />
      </div>

      {/* Habits */}
      <div className="space-y-2">
        {todayHabits.map((habit, i) => {
          const done = isCompleted(habit.id, today);
          const cat = getCategoryById(habit.category);

          return (
            <motion.div
              key={habit.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors group"
            >
              <button
                onClick={() => toggleCompletion(habit.id, today)}
                className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
                  done
                    ? 'bg-success-500 border-success-500 text-white'
                    : 'border-gray-300 dark:border-gray-600 group-hover:border-primary-400'
                }`}
              >
                {done && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                    <Check className="w-3 h-3" />
                  </motion.div>
                )}
              </button>
              <span className={`text-sm flex-1 ${done ? 'line-through text-gray-400' : 'text-gray-800 dark:text-gray-200'}`}>
                {habit.name}
              </span>
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: habit.color }} />
            </motion.div>
          );
        })}
      </div>

      {completedCount === todayHabits.length && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-4 p-3 rounded-lg bg-success-500/10 border border-success-500/20 text-center"
        >
          <p className="text-sm font-medium text-success-600 dark:text-success-400">
            🎉 All habits completed for today!
          </p>
        </motion.div>
      )}
    </div>
  );
});

export default TodayChecklist;

import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import useHabitStore from '../../store/habitStore';
import { getDayName } from '../../utils/dateUtils';

export default function DayDetailPanel({ date, info, onClose }) {
  const { toggleCompletion } = useHabitStore();

  if (!date || !info) return null;

  const dateObj = new Date(date + 'T00:00:00');
  const displayDate = dateObj.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="glass-card p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-heading font-semibold text-gray-900 dark:text-white">{displayDate}</h3>
          <p className="text-sm text-gray-500">
            {info.completed}/{info.total} habits completed
          </p>
        </div>
        <button onClick={onClose} className="btn-ghost p-1.5">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Progress bar */}
      {info.total > 0 && (
        <div className="w-full h-2 bg-gray-100 dark:bg-surface-700 rounded-full mb-4 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(info.completed / info.total) * 100}%` }}
            className="h-full bg-gradient-to-r from-primary-500 to-success-500 rounded-full"
          />
        </div>
      )}

      {/* Habits list */}
      <div className="space-y-2">
        {info.habits.map((habit) => (
          <motion.div
            key={habit.id}
            layout
            className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-surface-700/50 hover:bg-gray-100 dark:hover:bg-surface-700 transition-colors"
          >
            <button
              onClick={() => toggleCompletion(habit.id, date)}
              className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
                habit.isCompleted
                  ? 'bg-success-500 border-success-500 text-white'
                  : 'border-gray-300 dark:border-gray-500 hover:border-primary-400'
              }`}
            >
              {habit.isCompleted && <Check className="w-3 h-3" />}
            </button>
            <div className="flex-1 min-w-0">
              <span className={`text-sm ${habit.isCompleted ? 'line-through text-gray-400' : 'text-gray-800 dark:text-gray-200'}`}>
                {habit.name}
              </span>
            </div>
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: habit.color }} />
          </motion.div>
        ))}

        {info.habits.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-4">No habits scheduled for this day</p>
        )}
      </div>
    </motion.div>
  );
}

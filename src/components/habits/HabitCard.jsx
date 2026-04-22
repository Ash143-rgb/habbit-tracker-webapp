import { memo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Check, MoreHorizontal, Edit2, Trash2, Archive } from 'lucide-react';
import { useState } from 'react';
import { getCategoryById } from '../../utils/constants';
import { getTodayStr } from '../../utils/dateUtils';
import useHabitStore from '../../store/habitStore';

const HabitCard = memo(function HabitCard({ habit, onEdit }) {
  const { toggleCompletion, isCompleted, deleteHabit, archiveHabit } = useHabitStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const today = getTodayStr();
  const completed = isCompleted(habit.id, today);
  const category = getCategoryById(habit.category);

  const handleToggle = useCallback(() => {
    toggleCompletion(habit.id, today);
  }, [habit.id, today, toggleCompletion]);

  const handleDelete = useCallback(async () => {
    if (window.confirm(`Delete "${habit.name}"? This cannot be undone.`)) {
      await deleteHabit(habit.id);
    }
    setMenuOpen(false);
  }, [habit.id, habit.name, deleteHabit]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className={`glass-card-hover p-4 relative group ${completed ? 'ring-1 ring-success-500/30' : ''}`}
    >
      <div className="flex items-start gap-3">
        {/* Completion toggle */}
        <button
          onClick={handleToggle}
          className={`mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all duration-200 ${
            completed
              ? 'bg-success-500 border-success-500 text-white scale-110'
              : 'border-gray-300 dark:border-gray-600 hover:border-primary-500'
          }`}
        >
          {completed && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500 }}>
              <Check className="w-3.5 h-3.5" />
            </motion.div>
          )}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className={`font-medium text-sm ${completed ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white'}`}>
              {habit.name}
            </h3>
            <span
              className="badge text-[10px]"
              style={{ backgroundColor: `${category.color}20`, color: category.color }}
            >
              {category.label}
            </span>
          </div>
          {habit.description && (
            <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{habit.description}</p>
          )}
          <div className="flex items-center gap-3 mt-2">
            <span className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">
              {habit.frequency === 'CUSTOM' ? `${habit.customDays?.length} days/week` : habit.frequency}
            </span>
            <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600" />
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: habit.color }} />
            </div>
          </div>
        </div>

        {/* More menu */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-gray-100 dark:hover:bg-white/5 transition-all"
          >
            <MoreHorizontal className="w-4 h-4 text-gray-400" />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute right-0 top-8 z-20 w-40 bg-white dark:bg-surface-700 rounded-xl shadow-xl border border-gray-200 dark:border-white/10 py-1.5"
              >
                <button
                  onClick={() => { onEdit(habit); setMenuOpen(false); }}
                  className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  onClick={() => { archiveHabit(habit.id); setMenuOpen(false); }}
                  className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5"
                >
                  <Archive className="w-3.5 h-3.5" /> Archive
                </button>
                <button
                  onClick={handleDelete}
                  className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </motion.div>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
});

export default HabitCard;

import { useState, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { generateCalendarGrid, getMonthName, navigateMonth, formatDate, isDateApplicable } from '../../utils/dateUtils';
import useHabitStore from '../../store/habitStore';

export default function CalendarGrid({ onDayClick }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const { habits, completions, toggleCompletion } = useHabitStore();

  const grid = useMemo(
    () => generateCalendarGrid(currentDate.getFullYear(), currentDate.getMonth()),
    [currentDate]
  );

  const completionMap = useMemo(() => {
    const map = {};
    for (const c of completions) {
      if (!map[c.date]) map[c.date] = new Set();
      map[c.date].add(c.habitId);
    }
    return map;
  }, [completions]);

  const handlePrev = () => setCurrentDate((d) => navigateMonth(d, -1));
  const handleNext = () => setCurrentDate((d) => navigateMonth(d, 1));

  const getDayCompletionInfo = useCallback((dateStr) => {
    const completedHabits = completionMap[dateStr] || new Set();
    const applicableHabits = habits.filter((h) => !h.isArchived && isDateApplicable(dateStr, h.frequency, h.customDays || []));
    return {
      completed: completedHabits.size,
      total: applicableHabits.length,
      habits: applicableHabits.map((h) => ({
        ...h,
        isCompleted: completedHabits.has(h.id),
      })),
    };
  }, [habits, completionMap]);

  return (
    <div className="glass-card overflow-hidden">
      {/* Month Navigation */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-white/5">
        <button onClick={handlePrev} className="btn-ghost p-2">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-heading font-semibold text-gray-900 dark:text-white">
          {getMonthName(currentDate)}
        </h2>
        <button onClick={handleNext} className="btn-ghost p-2">
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Day Headers */}
      <div className="grid grid-cols-7 border-b border-gray-100 dark:border-white/5">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-400">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7">
        {grid.flat().map((day, i) => {
          const info = getDayCompletionInfo(day.date);
          const ratio = info.total > 0 ? info.completed / info.total : 0;
          const isComplete = ratio === 1 && info.total > 0;

          return (
            <motion.button
              key={day.date}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onDayClick?.(day.date, info)}
              className={`relative aspect-square p-1 border-r border-b border-gray-50 dark:border-white/[0.03] 
                flex flex-col items-center justify-center gap-1 transition-colors
                ${!day.isCurrentMonth ? 'opacity-30' : ''}
                ${day.isToday ? 'bg-primary-500/5' : 'hover:bg-gray-50 dark:hover:bg-white/[0.02]'}
              `}
            >
              {/* Day number */}
              <span className={`text-sm font-medium ${
                day.isToday
                  ? 'w-7 h-7 rounded-full bg-primary-500 text-white flex items-center justify-center'
                  : isComplete
                  ? 'text-success-600 dark:text-success-400'
                  : 'text-gray-700 dark:text-gray-300'
              }`}>
                {day.day}
              </span>

              {/* Completion dots */}
              {info.total > 0 && day.isCurrentMonth && (
                <div className="flex gap-0.5 flex-wrap justify-center max-w-[90%]">
                  {info.habits.slice(0, 5).map((h) => (
                    <div
                      key={h.id}
                      className="w-1.5 h-1.5 rounded-full transition-colors"
                      style={{
                        backgroundColor: h.isCompleted ? h.color : 'transparent',
                        border: `1px solid ${h.color}40`,
                      }}
                    />
                  ))}
                  {info.habits.length > 5 && (
                    <span className="text-[8px] text-gray-400">+{info.habits.length - 5}</span>
                  )}
                </div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

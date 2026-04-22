import { useState } from 'react';
import { motion } from 'framer-motion';
import { CATEGORIES, FREQUENCY_OPTIONS, DAYS_OF_WEEK, HABIT_COLORS } from '../../utils/constants';
import useHabitStore from '../../store/habitStore';
import useUIStore from '../../store/uiStore';

export default function HabitForm({ habit, onClose }) {
  const { createHabit, updateHabit } = useHabitStore();
  const isEditing = !!habit;

  const [form, setForm] = useState({
    name: habit?.name || '',
    description: habit?.description || '',
    category: habit?.category || 'general',
    frequency: habit?.frequency || 'DAILY',
    customDays: habit?.customDays || [],
    color: habit?.color || '#8b5cf6',
    icon: habit?.icon || 'circle',
    targetCount: habit?.targetCount || 1,
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    setLoading(true);
    if (isEditing) {
      await updateHabit(habit.id, form);
    } else {
      await createHabit(form);
    }
    setLoading(false);
    onClose();
  };

  const toggleCustomDay = (day) => {
    setForm((f) => ({
      ...f,
      customDays: f.customDays.includes(day)
        ? f.customDays.filter((d) => d !== day)
        : [...f.customDays, day],
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Name */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          Habit Name *
        </label>
        <input
          type="text"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          placeholder="e.g., Morning meditation"
          className="input-field"
          required
          autoFocus
        />
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          Description
        </label>
        <textarea
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          placeholder="Optional description..."
          rows={2}
          className="input-field resize-none"
        />
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          Category
        </label>
        <div className="grid grid-cols-3 gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setForm((f) => ({ ...f, category: cat.id }))}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm border transition-all ${
                form.category === cat.id
                  ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:text-primary-400'
                  : 'border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-white/20'
              }`}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Frequency */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          Frequency
        </label>
        <div className="flex gap-2">
          {FREQUENCY_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setForm((f) => ({ ...f, frequency: opt.value }))}
              className={`flex-1 py-2.5 px-3 rounded-lg text-sm font-medium border transition-all ${
                form.frequency === opt.value
                  ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:text-primary-400'
                  : 'border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Days */}
      {form.frequency === 'CUSTOM' && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Select Days
          </label>
          <div className="flex gap-2">
            {DAYS_OF_WEEK.map((day) => (
              <button
                key={day.value}
                type="button"
                onClick={() => toggleCustomDay(day.value)}
                className={`w-10 h-10 rounded-lg text-xs font-medium transition-all ${
                  form.customDays.includes(day.value)
                    ? 'bg-primary-500 text-white'
                    : 'bg-gray-100 dark:bg-surface-700 text-gray-500'
                }`}
              >
                {day.label}
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Color */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          Color
        </label>
        <div className="flex gap-2 flex-wrap">
          {HABIT_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => setForm((f) => ({ ...f, color }))}
              className={`w-8 h-8 rounded-full transition-all ${
                form.color === color ? 'ring-2 ring-offset-2 dark:ring-offset-surface-800 ring-primary-500 scale-110' : 'hover:scale-110'
              }`}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary flex-1">
          Cancel
        </button>
        <button type="submit" disabled={loading || !form.name.trim()} className="btn-primary flex-1">
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              {isEditing ? 'Saving...' : 'Creating...'}
            </span>
          ) : (
            isEditing ? 'Save Changes' : 'Create Habit'
          )}
        </button>
      </div>
    </form>
  );
}

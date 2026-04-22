import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Grid3X3, List, Filter } from 'lucide-react';
import Header from '../components/layout/Header';
import HabitCard from '../components/habits/HabitCard';
import HabitForm from '../components/habits/HabitForm';
import Modal from '../components/ui/Modal';
import useHabitStore from '../store/habitStore';
import { CATEGORIES } from '../utils/constants';
import { getMonthStr } from '../utils/dateUtils';

export default function Habits() {
  const { habits, fetchHabits, fetchCompletions, isLoading } = useHabitStore();
  const [showForm, setShowForm] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [view, setView] = useState('grid');
  const [filterCategory, setFilterCategory] = useState('all');

  useEffect(() => {
    fetchHabits();
    fetchCompletions({ month: getMonthStr(new Date()) });
  }, []);

  const filteredHabits = habits.filter((h) => {
    if (h.isArchived) return false;
    if (filterCategory !== 'all' && h.category !== filterCategory) return false;
    return true;
  });

  const handleEdit = (habit) => {
    setEditingHabit(habit);
    setShowForm(true);
  };

  const handleClose = () => {
    setShowForm(false);
    setEditingHabit(null);
  };

  return (
    <div>
      <Header
        title="My Habits"
        subtitle={`${filteredHabits.length} active habits`}
        actions={
          <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" /> New Habit
          </button>
        }
      />

      <div className="p-4 md:p-6 max-w-7xl mx-auto">
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
          {/* Category filter */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setFilterCategory('all')}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                filterCategory === 'all'
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 dark:bg-surface-700 text-gray-600 dark:text-gray-400'
              }`}
            >
              All
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setFilterCategory(cat.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  filterCategory === cat.id
                    ? 'text-white'
                    : 'bg-gray-100 dark:bg-surface-700 text-gray-600 dark:text-gray-400'
                }`}
                style={filterCategory === cat.id ? { backgroundColor: cat.color } : {}}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* View toggle */}
          <div className="flex items-center gap-1 bg-gray-100 dark:bg-surface-700 rounded-lg p-1">
            <button
              onClick={() => setView('grid')}
              className={`p-1.5 rounded-md transition-all ${view === 'grid' ? 'bg-white dark:bg-surface-800 shadow-sm' : ''}`}
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setView('list')}
              className={`p-1.5 rounded-md transition-all ${view === 'list' ? 'bg-white dark:bg-surface-800 shadow-sm' : ''}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Habits grid/list */}
        {isLoading ? (
          <div className={`${view === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4' : 'space-y-3'}`}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="glass-card p-4 animate-pulse">
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-lg bg-gray-200 dark:bg-surface-700" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-2/3 bg-gray-200 dark:bg-surface-700 rounded" />
                    <div className="h-3 w-1/3 bg-gray-200 dark:bg-surface-700 rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredHabits.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
            <div className="w-16 h-16 rounded-2xl bg-primary-500/10 flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-primary-500" />
            </div>
            <h3 className="text-lg font-heading font-semibold text-gray-900 dark:text-white mb-2">
              {filterCategory !== 'all' ? 'No habits in this category' : 'No habits yet'}
            </h3>
            <p className="text-gray-500 mb-6">Create your first habit to start tracking</p>
            <button onClick={() => setShowForm(true)} className="btn-primary">
              Create Habit
            </button>
          </motion.div>
        ) : (
          <div className={`${view === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4' : 'space-y-3'}`}>
            <AnimatePresence mode="popLayout">
              {filteredHabits.map((habit) => (
                <HabitCard key={habit.id} habit={habit} onEdit={handleEdit} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showForm}
        onClose={handleClose}
        title={editingHabit ? 'Edit Habit' : 'Create New Habit'}
      >
        <HabitForm habit={editingHabit} onClose={handleClose} />
      </Modal>
    </div>
  );
}

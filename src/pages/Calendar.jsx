import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import Header from '../components/layout/Header';
import CalendarGrid from '../components/calendar/CalendarGrid';
import DayDetailPanel from '../components/calendar/DayDetailPanel';
import useHabitStore from '../store/habitStore';
import { getMonthStr } from '../utils/dateUtils';

export default function Calendar() {
  const { fetchHabits, fetchCompletions } = useHabitStore();
  const [selectedDay, setSelectedDay] = useState(null);
  const [dayInfo, setDayInfo] = useState(null);

  useEffect(() => {
    fetchHabits();
    fetchCompletions({ month: getMonthStr(new Date()) });
  }, []);

  const handleDayClick = (date, info) => {
    setSelectedDay(date);
    setDayInfo(info);
  };

  return (
    <div>
      <Header title="Calendar" subtitle="Track your habit completions" />

      <div className="p-4 md:p-6 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <div className="lg:col-span-2">
            <CalendarGrid onDayClick={handleDayClick} />
          </div>

          {/* Day Detail */}
          <div className="lg:col-span-1">
            <AnimatePresence mode="wait">
              {selectedDay ? (
                <DayDetailPanel
                  key={selectedDay}
                  date={selectedDay}
                  info={dayInfo}
                  onClose={() => setSelectedDay(null)}
                />
              ) : (
                <div className="glass-card p-8 text-center">
                  <p className="text-gray-400 text-sm">Click a day to see details</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

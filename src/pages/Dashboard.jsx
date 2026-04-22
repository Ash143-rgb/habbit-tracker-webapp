import { useEffect } from 'react';
import { motion } from 'framer-motion';
import Header from '../components/layout/Header';
import StatsCard from '../components/dashboard/StatsCard';
import TodayChecklist from '../components/dashboard/TodayChecklist';
import Heatmap from '../components/charts/Heatmap';
import InsightCard from '../components/charts/InsightCard';
import { getMotivationalMessage } from '../utils/constants';
import { getMonthStr } from '../utils/dateUtils';
import useHabitStore from '../store/habitStore';
import useAnalyticsStore from '../store/analyticsStore';
import useAuthStore from '../store/authStore';

export default function Dashboard() {
  const { user } = useAuthStore();
  const { habits, fetchHabits, fetchCompletions } = useHabitStore();
  const { overview, heatmapData, insights, fetchOverview, fetchHeatmap, fetchInsights } = useAnalyticsStore();

  const currentMonth = getMonthStr(new Date());

  useEffect(() => {
    fetchHabits();
    fetchCompletions({ month: currentMonth });
    fetchOverview(currentMonth);
    fetchHeatmap();
    fetchInsights(currentMonth);
  }, []);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const motivational = overview
    ? getMotivationalMessage(overview.currentStreak, overview.completionRate)
    : '';

  return (
    <div>
      <Header
        title={`${greeting()}, ${user?.name?.split(' ')[0] || 'there'}`}
        subtitle={motivational}
      />

      <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            label="Active Habits"
            value={overview?.totalHabits ?? habits.filter((h) => !h.isArchived).length}
            type="totalHabits"
            delay={0}
          />
          <StatsCard
            label="Completion Rate"
            value={overview?.completionRate ?? 0}
            suffix="%"
            type="completionRate"
            delay={0.1}
          />
          <StatsCard
            label="Current Streak"
            value={overview?.currentStreak ?? 0}
            suffix="days"
            type="currentStreak"
            delay={0.2}
          />
          <StatsCard
            label="Best Streak"
            value={overview?.bestStreak ?? 0}
            suffix="days"
            type="bestStreak"
            delay={0.3}
          />
        </div>

        {/* Main content */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left column — Today + Insights */}
          <div className="lg:col-span-1 space-y-6">
            <TodayChecklist />
            <InsightCard insights={insights} />
          </div>

          {/* Right column — Heatmap */}
          <div className="lg:col-span-2 space-y-6">
            <Heatmap data={heatmapData?.data || []} year={heatmapData?.year} />

            {/* Today's stats summary */}
            {overview && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="glass-card p-5"
              >
                <h3 className="section-title mb-3">Today's Progress</h3>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-gray-500">
                        {overview.todayCompleted}/{overview.todayTotal} completed
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {overview.todayTotal > 0
                          ? Math.round((overview.todayCompleted / overview.todayTotal) * 100)
                          : 0}%
                      </span>
                    </div>
                    <div className="w-full h-3 bg-gray-100 dark:bg-surface-700 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: `${overview.todayTotal > 0
                            ? (overview.todayCompleted / overview.todayTotal) * 100
                            : 0}%`,
                        }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className="h-full bg-gradient-to-r from-primary-500 to-success-500 rounded-full"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

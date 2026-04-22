import { useEffect, useState } from 'react';
import Header from '../components/layout/Header';
import StatsCard from '../components/dashboard/StatsCard';
import Heatmap from '../components/charts/Heatmap';
import { WeeklyBarChart, CompletionRateChart } from '../components/charts/CompletionChart';
import InsightCard from '../components/charts/InsightCard';
import useAnalyticsStore from '../store/analyticsStore';
import useHabitStore from '../store/habitStore';
import { getMonthStr } from '../utils/dateUtils';

export default function Analytics() {
  const { overview, heatmapData, insights, habitAnalytics, fetchOverview, fetchHeatmap, fetchInsights, fetchHabitAnalytics } = useAnalyticsStore();
  const { habits, fetchHabits } = useHabitStore();
  const [selectedHabit, setSelectedHabit] = useState(null);
  const [range, setRange] = useState('30d');

  const currentMonth = getMonthStr(new Date());

  useEffect(() => {
    fetchHabits();
    fetchOverview(currentMonth);
    fetchHeatmap();
    fetchInsights(currentMonth);
  }, []);

  useEffect(() => {
    if (selectedHabit) {
      fetchHabitAnalytics(selectedHabit, range);
    }
  }, [selectedHabit, range]);

  const selectedData = selectedHabit ? habitAnalytics[selectedHabit] : null;

  return (
    <div>
      <Header title="Analytics" subtitle="Deep dive into your habit data" />

      <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
        {/* Overview Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard label="Active Habits" value={overview?.totalHabits ?? 0} type="totalHabits" delay={0} />
          <StatsCard label="Completion Rate" value={overview?.completionRate ?? 0} suffix="%" type="completionRate" delay={0.1} />
          <StatsCard label="Current Streak" value={overview?.currentStreak ?? 0} suffix="days" type="currentStreak" delay={0.2} />
          <StatsCard label="Best Streak" value={overview?.bestStreak ?? 0} suffix="days" type="bestStreak" delay={0.3} />
        </div>

        {/* Heatmap */}
        <Heatmap data={heatmapData?.data || []} year={heatmapData?.year} />

        {/* Insights */}
        <div className="grid lg:grid-cols-2 gap-6">
          <InsightCard insights={insights} />

          {/* Habit Stats Rankings */}
          <div className="glass-card p-5">
            <h3 className="section-title mb-4">Habit Rankings</h3>
            <div className="space-y-3">
              {insights?.habitStats?.map((stat, i) => (
                <div key={stat.id} className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 w-5 text-right font-mono">#{i + 1}</span>
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: stat.color }} />
                  <span className="text-sm text-gray-800 dark:text-gray-200 flex-1 truncate">{stat.name}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 bg-gray-100 dark:bg-surface-700 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${stat.rate}%`, backgroundColor: stat.color }}
                      />
                    </div>
                    <span className="text-xs font-medium text-gray-600 dark:text-gray-400 w-8 text-right">
                      {stat.rate}%
                    </span>
                  </div>
                </div>
              ))}
              {(!insights?.habitStats || insights.habitStats.length === 0) && (
                <p className="text-sm text-gray-400 text-center py-4">No data yet</p>
              )}
            </div>
          </div>
        </div>

        {/* Per-habit analytics */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <h3 className="section-title">Habit Details</h3>
            <div className="flex items-center gap-2">
              <select
                value={selectedHabit || ''}
                onChange={(e) => setSelectedHabit(e.target.value || null)}
                className="input-field text-sm py-1.5 w-48"
              >
                <option value="">Select a habit</option>
                {habits.filter((h) => !h.isArchived).map((h) => (
                  <option key={h.id} value={h.id}>{h.name}</option>
                ))}
              </select>
              <div className="flex gap-1">
                {['30d', '90d', '1y'].map((r) => (
                  <button
                    key={r}
                    onClick={() => setRange(r)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                      range === r
                        ? 'bg-primary-500 text-white'
                        : 'bg-gray-100 dark:bg-surface-700 text-gray-500'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {selectedData ? (
            <div className="grid md:grid-cols-2 gap-6">
              <WeeklyBarChart data={selectedData.weeklyData} />
              <CompletionRateChart data={selectedData.weeklyData} />
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center py-8">Select a habit to view detailed analytics</p>
          )}
        </div>
      </div>
    </div>
  );
}

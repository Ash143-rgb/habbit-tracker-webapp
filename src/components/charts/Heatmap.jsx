import { useMemo } from 'react';
import { motion } from 'framer-motion';

export default function Heatmap({ data = [], year }) {
  const grid = useMemo(() => {
    const targetYear = year || new Date().getFullYear();
    const startDate = new Date(targetYear, 0, 1);
    const endDate = new Date(targetYear, 11, 31);
    
    // Build lookup
    const lookup = {};
    for (const d of data) {
      lookup[d.date] = d;
    }

    const weeks = [];
    let currentWeek = [];
    const current = new Date(startDate);

    // Pad first week
    for (let i = 0; i < current.getDay(); i++) {
      currentWeek.push(null);
    }

    while (current <= endDate) {
      const dateStr = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}-${String(current.getDate()).padStart(2, '0')}`;
      const entry = lookup[dateStr];
      currentWeek.push({
        date: dateStr,
        count: entry?.count || 0,
        level: entry?.level || 0,
      });

      if (current.getDay() === 6) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
      current.setDate(current.getDate() + 1);
    }

    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) currentWeek.push(null);
      weeks.push(currentWeek);
    }

    return weeks;
  }, [data, year]);

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <div className="glass-card p-5">
      <h3 className="section-title mb-4">Activity Heatmap</h3>
      
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[680px]">
          {/* Month labels */}
          <div className="flex mb-1 ml-8">
            {months.map((m, i) => (
              <span key={m} className="text-[10px] text-gray-400" style={{ width: `${100 / 12}%` }}>
                {m}
              </span>
            ))}
          </div>

          <div className="flex gap-[2px]">
            {/* Day labels */}
            <div className="flex flex-col gap-[2px] mr-1 justify-center">
              {['', 'Mon', '', 'Wed', '', 'Fri', ''].map((d, i) => (
                <span key={i} className="text-[9px] text-gray-400 h-[11px] leading-[11px]">
                  {d}
                </span>
              ))}
            </div>

            {/* Grid */}
            {grid.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-[2px]">
                {week.map((day, di) => (
                  <motion.div
                    key={`${wi}-${di}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: wi * 0.005 }}
                    className={`w-[11px] h-[11px] rounded-[2px] ${
                      day ? `heatmap-${day.level}` : 'bg-transparent'
                    }`}
                    title={day ? `${day.date}: ${day.count} completions` : ''}
                  />
                ))}
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-2 mt-3 ml-8">
            <span className="text-[10px] text-gray-400">Less</span>
            {[0, 1, 2, 3, 4].map((level) => (
              <div key={level} className={`w-[11px] h-[11px] rounded-[2px] heatmap-${level}`} />
            ))}
            <span className="text-[10px] text-gray-400">More</span>
          </div>
        </div>
      </div>
    </div>
  );
}

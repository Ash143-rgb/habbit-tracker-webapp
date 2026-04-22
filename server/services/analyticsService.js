import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function getOverview(userId, month) {
  const now = new Date();
  const targetMonth = month || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [year, m] = targetMonth.split('-').map(Number);
  const daysInMonth = new Date(year, m, 0).getDate();
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  // Get active habits
  const habits = await prisma.habit.findMany({
    where: { userId, isArchived: false },
    include: {
      completions: {
        where: {
          date: {
            gte: `${targetMonth}-01`,
            lte: `${targetMonth}-${String(daysInMonth).padStart(2, '0')}`,
          },
        },
      },
    },
  });

  const totalHabits = habits.length;

  // Calculate completion rate
  let totalApplicable = 0;
  let totalCompleted = 0;

  const effectiveDays = year === today.getFullYear() && m === today.getMonth() + 1
    ? today.getDate()
    : daysInMonth;

  for (const habit of habits) {
    const customDays = JSON.parse(habit.customDays);
    for (let d = 1; d <= effectiveDays; d++) {
      const dayOfWeek = new Date(year, m - 1, d).getDay();
      const dateStr = `${targetMonth}-${String(d).padStart(2, '0')}`;

      // Check if this day is applicable for this habit
      let applicable = false;
      if (habit.frequency === 'DAILY') applicable = true;
      else if (habit.frequency === 'WEEKLY') applicable = dayOfWeek === 1; // Monday
      else if (habit.frequency === 'CUSTOM') applicable = customDays.includes(dayOfWeek);

      if (applicable) {
        totalApplicable++;
        if (habit.completions.some((c) => c.date === dateStr)) {
          totalCompleted++;
        }
      }
    }
  }

  const completionRate = totalApplicable > 0 ? Math.round((totalCompleted / totalApplicable) * 100) : 0;

  // Calculate streaks
  const allCompletions = await prisma.completion.findMany({
    where: {
      habit: { userId, isArchived: false },
    },
    orderBy: { date: 'desc' },
    select: { date: true },
  });

  const uniqueDates = [...new Set(allCompletions.map((c) => c.date))].sort().reverse();
  let currentStreak = 0;
  let bestStreak = 0;
  let tempStreak = 0;
  let checkDate = new Date(todayStr);

  for (let i = 0; i < 365; i++) {
    const dateStr = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, '0')}-${String(checkDate.getDate()).padStart(2, '0')}`;
    if (uniqueDates.includes(dateStr)) {
      tempStreak++;
      if (i <= 1 || currentStreak > 0) currentStreak = tempStreak;
    } else if (i > 0) {
      bestStreak = Math.max(bestStreak, tempStreak);
      if (currentStreak > 0 && tempStreak === currentStreak) break;
      tempStreak = 0;
    }
    checkDate.setDate(checkDate.getDate() - 1);
  }
  bestStreak = Math.max(bestStreak, tempStreak);

  // Today's progress
  const todayCompletions = await prisma.completion.findMany({
    where: {
      habit: { userId, isArchived: false },
      date: todayStr,
    },
  });

  let todayApplicable = 0;
  for (const habit of habits) {
    const customDays = JSON.parse(habit.customDays);
    const dayOfWeek = today.getDay();
    if (habit.frequency === 'DAILY') todayApplicable++;
    else if (habit.frequency === 'WEEKLY' && dayOfWeek === 1) todayApplicable++;
    else if (habit.frequency === 'CUSTOM' && customDays.includes(dayOfWeek)) todayApplicable++;
  }

  return {
    totalHabits,
    completionRate,
    currentStreak,
    bestStreak,
    todayCompleted: todayCompletions.length,
    todayTotal: todayApplicable,
    month: targetMonth,
  };
}

export async function getHabitAnalytics(userId, habitId, range = '30d') {
  const habit = await prisma.habit.findFirst({
    where: { id: habitId, userId },
  });
  if (!habit) {
    throw Object.assign(new Error('Habit not found'), { status: 404 });
  }

  const days = range === '1y' ? 365 : range === '90d' ? 90 : 30;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  const startStr = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}-${String(startDate.getDate()).padStart(2, '0')}`;

  const completions = await prisma.completion.findMany({
    where: {
      habitId,
      date: { gte: startStr },
    },
    orderBy: { date: 'asc' },
  });

  const completionDates = new Set(completions.map((c) => c.date));
  const customDays = JSON.parse(habit.customDays);

  // Calculate applicable days and completion rate
  let applicable = 0;
  let completed = 0;
  const weeklyData = {};

  for (let i = 0; i < days; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const dayOfWeek = d.getDay();

    let isApplicable = false;
    if (habit.frequency === 'DAILY') isApplicable = true;
    else if (habit.frequency === 'WEEKLY') isApplicable = dayOfWeek === 1;
    else if (habit.frequency === 'CUSTOM') isApplicable = customDays.includes(dayOfWeek);

    if (isApplicable) {
      applicable++;
      if (completionDates.has(dateStr)) completed++;
    }

    // Weekly aggregation
    const weekStart = new Date(d);
    weekStart.setDate(d.getDate() - d.getDay());
    const weekKey = `${weekStart.getFullYear()}-${String(weekStart.getMonth() + 1).padStart(2, '0')}-${String(weekStart.getDate()).padStart(2, '0')}`;
    if (!weeklyData[weekKey]) weeklyData[weekKey] = { week: weekKey, completed: 0, total: 0 };
    if (isApplicable) {
      weeklyData[weekKey].total++;
      if (completionDates.has(dateStr)) weeklyData[weekKey].completed++;
    }
  }

  // Calculate streak
  let currentStreak = 0;
  let bestStreak = 0;
  let tempStreak = 0;

  const sortedDates = [...completionDates].sort().reverse();
  const checkDate = new Date();
  for (let i = 0; i < days; i++) {
    const dateStr = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, '0')}-${String(checkDate.getDate()).padStart(2, '0')}`;
    const dayOfWeek = checkDate.getDay();

    let isApplicable = false;
    if (habit.frequency === 'DAILY') isApplicable = true;
    else if (habit.frequency === 'WEEKLY') isApplicable = dayOfWeek === 1;
    else if (habit.frequency === 'CUSTOM') isApplicable = customDays.includes(dayOfWeek);

    if (isApplicable) {
      if (completionDates.has(dateStr)) {
        tempStreak++;
      } else {
        bestStreak = Math.max(bestStreak, tempStreak);
        if (i <= 1) currentStreak = tempStreak;
        else break;
        tempStreak = 0;
      }
    }
    checkDate.setDate(checkDate.getDate() - 1);
  }
  bestStreak = Math.max(bestStreak, tempStreak);
  if (currentStreak === 0) currentStreak = tempStreak;

  return {
    completionRate: applicable > 0 ? Math.round((completed / applicable) * 100) : 0,
    currentStreak,
    bestStreak,
    totalCompletions: completions.length,
    weeklyData: Object.values(weeklyData).sort((a, b) => a.week.localeCompare(b.week)),
  };
}

export async function getHeatmapData(userId, year) {
  const targetYear = year || new Date().getFullYear();

  const completions = await prisma.completion.findMany({
    where: {
      habit: { userId, isArchived: false },
      date: {
        gte: `${targetYear}-01-01`,
        lte: `${targetYear}-12-31`,
      },
    },
    select: { date: true },
  });

  // Count completions per day
  const countMap = {};
  for (const c of completions) {
    countMap[c.date] = (countMap[c.date] || 0) + 1;
  }

  const maxCount = Math.max(...Object.values(countMap), 1);

  const data = Object.entries(countMap).map(([date, count]) => ({
    date,
    count,
    level: Math.min(4, Math.ceil((count / maxCount) * 4)),
  }));

  return { year: targetYear, data };
}

export async function getInsights(userId, month) {
  const now = new Date();
  const targetMonth = month || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [year, m] = targetMonth.split('-').map(Number);
  const daysInMonth = new Date(year, m, 0).getDate();

  const habits = await prisma.habit.findMany({
    where: { userId, isArchived: false },
    include: {
      completions: {
        where: {
          date: {
            gte: `${targetMonth}-01`,
            lte: `${targetMonth}-${String(daysInMonth).padStart(2, '0')}`,
          },
        },
      },
    },
  });

  if (habits.length === 0) {
    return { bestHabit: null, weakestHabit: null, trend: 'neutral', suggestions: ['Start by creating your first habit!'] };
  }

  // Calculate per-habit stats
  const today = new Date();
  const effectiveDays = year === today.getFullYear() && m === today.getMonth() + 1
    ? today.getDate() : daysInMonth;

  const habitStats = habits.map((habit) => {
    const customDays = JSON.parse(habit.customDays);
    let applicable = 0;

    for (let d = 1; d <= effectiveDays; d++) {
      const dayOfWeek = new Date(year, m - 1, d).getDay();
      if (habit.frequency === 'DAILY') applicable++;
      else if (habit.frequency === 'WEEKLY' && dayOfWeek === 1) applicable++;
      else if (habit.frequency === 'CUSTOM' && customDays.includes(dayOfWeek)) applicable++;
    }

    const completed = habit.completions.length;
    const rate = applicable > 0 ? Math.round((completed / applicable) * 100) : 0;

    return { id: habit.id, name: habit.name, category: habit.category, color: habit.color, rate, completed, applicable };
  });

  habitStats.sort((a, b) => b.rate - a.rate);
  const bestHabit = habitStats[0];
  const weakestHabit = habitStats[habitStats.length - 1];

  // Determine trend by comparing first half vs second half
  const midpoint = Math.floor(effectiveDays / 2);
  let firstHalf = 0, secondHalf = 0;
  for (const habit of habits) {
    for (const c of habit.completions) {
      const day = parseInt(c.date.split('-')[2]);
      if (day <= midpoint) firstHalf++;
      else secondHalf++;
    }
  }

  const trend = secondHalf > firstHalf * 1.1 ? 'improving' : secondHalf < firstHalf * 0.9 ? 'declining' : 'stable';

  // Generate suggestions
  const suggestions = [];
  if (weakestHabit && weakestHabit.rate < 50) {
    suggestions.push(`Focus on "${weakestHabit.name}" — it has the lowest completion rate at ${weakestHabit.rate}%.`);
  }
  if (bestHabit && bestHabit.rate >= 80) {
    suggestions.push(`Great job with "${bestHabit.name}"! You're at ${bestHabit.rate}% — keep the momentum going! 🔥`);
  }
  if (trend === 'declining') {
    suggestions.push('Your activity seems to be decreasing this month. Try setting a daily reminder!');
  }
  if (trend === 'improving') {
    suggestions.push('Your consistency is improving — you\'re building great momentum! 📈');
  }
  if (habits.length < 3) {
    suggestions.push('Consider adding more habits to build a comprehensive routine.');
  }

  return {
    bestHabit: bestHabit ? { name: bestHabit.name, rate: bestHabit.rate, color: bestHabit.color } : null,
    weakestHabit: weakestHabit && weakestHabit.rate < bestHabit.rate
      ? { name: weakestHabit.name, rate: weakestHabit.rate, color: weakestHabit.color } : null,
    trend,
    suggestions,
    habitStats,
  };
}

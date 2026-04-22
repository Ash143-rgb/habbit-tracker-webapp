import { formatDate } from './dateUtils.js';

/**
 * Calculate current and best streak from a sorted array of completion date strings.
 * @param {string[]} completionDates - Array of 'YYYY-MM-DD' date strings
 * @param {string} frequency - 'DAILY' | 'WEEKLY' | 'CUSTOM'
 * @param {number[]} customDays - Array of day indices (0-6) for custom frequency
 * @returns {{ currentStreak: number, bestStreak: number, lastCompletedDate: string|null }}
 */
export function calculateStreak(completionDates, frequency = 'DAILY', customDays = []) {
  if (!completionDates || completionDates.length === 0) {
    return { currentStreak: 0, bestStreak: 0, lastCompletedDate: null };
  }

  const sortedDates = [...new Set(completionDates)].sort().reverse();
  const dateSet = new Set(sortedDates);
  const today = formatDate(new Date());

  let currentStreak = 0;
  let bestStreak = 0;
  let tempStreak = 0;
  let foundGap = false;

  const checkDate = new Date();

  // Go back up to a year
  for (let i = 0; i < 365; i++) {
    const dateStr = formatDate(checkDate);
    const dayOfWeek = checkDate.getDay();

    // Check if this day is applicable for the habit
    let isApplicable = false;
    if (frequency === 'DAILY') isApplicable = true;
    else if (frequency === 'WEEKLY') isApplicable = dayOfWeek === 1;
    else if (frequency === 'CUSTOM') isApplicable = customDays.includes(dayOfWeek);

    if (isApplicable) {
      if (dateSet.has(dateStr)) {
        tempStreak++;
      } else {
        // Allow skipping today if it hasn't been completed yet
        if (i === 0 && dateStr === today) {
          // Don't break streak if today isn't done yet
        } else {
          bestStreak = Math.max(bestStreak, tempStreak);
          if (!foundGap) {
            currentStreak = tempStreak;
            foundGap = true;
          }
          tempStreak = 0;
        }
      }
    }

    checkDate.setDate(checkDate.getDate() - 1);
  }

  bestStreak = Math.max(bestStreak, tempStreak);
  if (!foundGap) currentStreak = tempStreak;

  return {
    currentStreak,
    bestStreak,
    lastCompletedDate: sortedDates[0] || null,
  };
}

/**
 * Calculate completion rate for a habit in a date range
 */
export function calculateCompletionRate(completionDates, startDate, endDate, frequency = 'DAILY', customDays = []) {
  let applicable = 0;
  let completed = 0;
  const dateSet = new Set(completionDates);

  const current = new Date(startDate);
  const end = new Date(endDate);
  const today = new Date();

  while (current <= end && current <= today) {
    const dateStr = formatDate(current);
    const dayOfWeek = current.getDay();

    let isApplicable = false;
    if (frequency === 'DAILY') isApplicable = true;
    else if (frequency === 'WEEKLY') isApplicable = dayOfWeek === 1;
    else if (frequency === 'CUSTOM') isApplicable = customDays.includes(dayOfWeek);

    if (isApplicable) {
      applicable++;
      if (dateSet.has(dateStr)) completed++;
    }

    current.setDate(current.getDate() + 1);
  }

  return applicable > 0 ? Math.round((completed / applicable) * 100) : 0;
}

/**
 * Get streak fire color based on streak length
 */
export function getStreakColor(streak) {
  if (streak >= 30) return '#f59e0b'; // gold
  if (streak >= 14) return '#f97316'; // orange
  if (streak >= 7) return '#ef4444';  // red
  if (streak >= 3) return '#ec4899';  // pink
  return '#8b5cf6'; // purple
}

/**
 * Get streak label
 */
export function getStreakLabel(streak) {
  if (streak >= 30) return '🔥 On Fire!';
  if (streak >= 14) return '⚡ Incredible!';
  if (streak >= 7) return '💪 Strong!';
  if (streak >= 3) return '🌱 Growing!';
  if (streak >= 1) return '✨ Started!';
  return '🎯 Start today!';
}

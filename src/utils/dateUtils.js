/**
 * Get today's date as YYYY-MM-DD string
 */
export function getTodayStr() {
  const now = new Date();
  return formatDate(now);
}

/**
 * Format a Date object to YYYY-MM-DD string
 */
export function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Parse YYYY-MM-DD string to Date object
 */
export function parseDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/**
 * Get the month string (YYYY-MM) from a Date
 */
export function getMonthStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

/**
 * Get the display name for a month
 */
export function getMonthName(date) {
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

/**
 * Get the short month name
 */
export function getShortMonthName(date) {
  return date.toLocaleDateString('en-US', { month: 'short' });
}

/**
 * Generate calendar grid data for a month
 * Returns array of weeks, each week is array of day objects
 */
export function generateCalendarGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startDayOfWeek = firstDay.getDay(); // 0 = Sunday

  const grid = [];
  let week = [];

  // Fill leading empty cells
  for (let i = 0; i < startDayOfWeek; i++) {
    const prevDate = new Date(year, month, -(startDayOfWeek - i - 1));
    week.push({
      date: formatDate(prevDate),
      day: prevDate.getDate(),
      isCurrentMonth: false,
      isToday: false,
    });
  }

  const today = getTodayStr();

  // Fill month days
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const dateStr = formatDate(date);
    week.push({
      date: dateStr,
      day: d,
      isCurrentMonth: true,
      isToday: dateStr === today,
      dayOfWeek: date.getDay(),
    });

    if (week.length === 7) {
      grid.push(week);
      week = [];
    }
  }

  // Fill trailing empty cells
  if (week.length > 0) {
    let nextDay = 1;
    while (week.length < 7) {
      const nextDate = new Date(year, month + 1, nextDay);
      week.push({
        date: formatDate(nextDate),
        day: nextDay,
        isCurrentMonth: false,
        isToday: false,
      });
      nextDay++;
    }
    grid.push(week);
  }

  return grid;
}

/**
 * Navigate month: returns new Date
 */
export function navigateMonth(date, direction) {
  return new Date(date.getFullYear(), date.getMonth() + direction, 1);
}

/**
 * Check if a date is applicable for a habit's frequency
 */
export function isDateApplicable(dateStr, frequency, customDays) {
  const date = parseDate(dateStr);
  const dayOfWeek = date.getDay();

  switch (frequency) {
    case 'DAILY':
      return true;
    case 'WEEKLY':
      return dayOfWeek === 1; // Monday
    case 'CUSTOM':
      return customDays.includes(dayOfWeek);
    default:
      return true;
  }
}

/**
 * Get relative time string (e.g., "2 hours ago")
 */
export function getRelativeTime(dateStr) {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Get day name from date string
 */
export function getDayName(dateStr) {
  return parseDate(dateStr).toLocaleDateString('en-US', { weekday: 'short' });
}

/**
 * Check if date is in the past
 */
export function isPast(dateStr) {
  return dateStr < getTodayStr();
}

/**
 * Check if date is today
 */
export function isToday(dateStr) {
  return dateStr === getTodayStr();
}

/**
 * Check if date is in the future
 */
export function isFuture(dateStr) {
  return dateStr > getTodayStr();
}

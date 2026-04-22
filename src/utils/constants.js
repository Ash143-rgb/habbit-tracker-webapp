export const CATEGORIES = [
  { id: 'health', label: 'Health', color: '#10b981', icon: 'heart' },
  { id: 'fitness', label: 'Fitness', color: '#f59e0b', icon: 'dumbbell' },
  { id: 'study', label: 'Study', color: '#3b82f6', icon: 'book-open' },
  { id: 'mindfulness', label: 'Mindfulness', color: '#8b5cf6', icon: 'brain' },
  { id: 'productivity', label: 'Productivity', color: '#ec4899', icon: 'zap' },
  { id: 'social', label: 'Social', color: '#06b6d4', icon: 'users' },
  { id: 'finance', label: 'Finance', color: '#84cc16', icon: 'wallet' },
  { id: 'creative', label: 'Creative', color: '#f97316', icon: 'palette' },
  { id: 'general', label: 'General', color: '#6b7280', icon: 'circle' },
];

export const FREQUENCY_OPTIONS = [
  { value: 'DAILY', label: 'Daily', description: 'Every day' },
  { value: 'WEEKLY', label: 'Weekly', description: 'Once a week' },
  { value: 'CUSTOM', label: 'Custom', description: 'Select specific days' },
];

export const DAYS_OF_WEEK = [
  { value: 0, label: 'Sun', full: 'Sunday' },
  { value: 1, label: 'Mon', full: 'Monday' },
  { value: 2, label: 'Tue', full: 'Tuesday' },
  { value: 3, label: 'Wed', full: 'Wednesday' },
  { value: 4, label: 'Thu', full: 'Thursday' },
  { value: 5, label: 'Fri', full: 'Friday' },
  { value: 6, label: 'Sat', full: 'Saturday' },
];

export const HABIT_COLORS = [
  '#8b5cf6', '#6366f1', '#3b82f6', '#06b6d4', '#10b981',
  '#84cc16', '#f59e0b', '#f97316', '#ef4444', '#ec4899',
  '#d946ef', '#a855f7',
];

export const MOTIVATIONAL_MESSAGES = {
  streak_start: [
    "You're off to a great start! 🌟",
    "Day 1 of something amazing! 💪",
  ],
  streak_3: [
    "3 days strong! Keep it rolling! 🔥",
    "You're building momentum! 🚀",
  ],
  streak_7: [
    "A full week! You're unstoppable! ⚡",
    "7-day streak — new habit forming! 🧠",
  ],
  streak_14: [
    "Two weeks! This is becoming second nature! 🏆",
    "14 days of consistency — incredible! 💎",
  ],
  streak_30: [
    "30 days! You've built a real habit! 🎉",
    "A full month — you're a habit master! 👑",
  ],
  completion_high: [
    "Outstanding consistency this month! 📈",
    "You're crushing your goals! 💪",
  ],
  completion_low: [
    "Every small step counts. Let's pick it back up! 🌱",
    "Tomorrow is a fresh start. You've got this! ✨",
  ],
};

export function getMotivationalMessage(streak, completionRate) {
  if (streak >= 30) return MOTIVATIONAL_MESSAGES.streak_30[Math.floor(Math.random() * 2)];
  if (streak >= 14) return MOTIVATIONAL_MESSAGES.streak_14[Math.floor(Math.random() * 2)];
  if (streak >= 7) return MOTIVATIONAL_MESSAGES.streak_7[Math.floor(Math.random() * 2)];
  if (streak >= 3) return MOTIVATIONAL_MESSAGES.streak_3[Math.floor(Math.random() * 2)];
  if (streak >= 1) return MOTIVATIONAL_MESSAGES.streak_start[Math.floor(Math.random() * 2)];
  if (completionRate >= 70) return MOTIVATIONAL_MESSAGES.completion_high[Math.floor(Math.random() * 2)];
  return MOTIVATIONAL_MESSAGES.completion_low[Math.floor(Math.random() * 2)];
}

export function getCategoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

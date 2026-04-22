import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon, Monitor, Bell, BellOff, User, Save } from 'lucide-react';
import Header from '../components/layout/Header';
import useUIStore from '../store/uiStore';
import useAuthStore from '../store/authStore';

export default function Settings() {
  const { theme, setTheme } = useUIStore();
  const { user } = useAuthStore();
  const [name, setName] = useState(user?.name || '');
  const [reminders, setReminders] = useState(true);
  const [reminderTime, setReminderTime] = useState('09:00');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const themes = [
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'light', label: 'Light', icon: Sun },
  ];

  return (
    <div>
      <Header title="Settings" subtitle="Customize your experience" />

      <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6">
        {/* Profile */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <User className="w-5 h-5 text-primary-500" />
            <h3 className="section-title">Profile</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="input-field opacity-60 cursor-not-allowed"
              />
            </div>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-lg font-bold">
                {name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{name}</p>
                <p className="text-xs text-gray-500">Member since {new Date(user?.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Appearance */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <Sun className="w-5 h-5 text-primary-500" />
            <h3 className="section-title">Appearance</h3>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {themes.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                onClick={() => setTheme(value)}
                className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                  theme === value
                    ? 'border-primary-500 bg-primary-500/5'
                    : 'border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20'
                }`}
              >
                <Icon className={`w-5 h-5 ${theme === value ? 'text-primary-500' : 'text-gray-400'}`} />
                <span className={`font-medium ${theme === value ? 'text-primary-600 dark:text-primary-400' : 'text-gray-600 dark:text-gray-400'}`}>
                  {label}
                </span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Notifications */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <Bell className="w-5 h-5 text-primary-500" />
            <h3 className="section-title">Reminders</h3>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">Daily Reminders</p>
                <p className="text-xs text-gray-500">Get notified to complete your habits</p>
              </div>
              <button
                onClick={() => setReminders(!reminders)}
                className={`w-11 h-6 rounded-full transition-all duration-200 ${
                  reminders ? 'bg-primary-500' : 'bg-gray-300 dark:bg-surface-700'
                }`}
              >
                <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${
                  reminders ? 'translate-x-[22px]' : 'translate-x-[2px]'
                }`} />
              </button>
            </div>

            {reminders && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}>
                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1.5">Reminder Time</label>
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="input-field w-40"
                />
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Save */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <button onClick={handleSave} className="btn-primary w-full flex items-center justify-center gap-2">
            <Save className="w-4 h-4" />
            {saved ? '✓ Saved!' : 'Save Settings'}
          </button>
        </motion.div>
      </div>
    </div>
  );
}

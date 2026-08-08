'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Flame, CheckCircle2, BarChart2, Trophy } from 'lucide-react'
import { habits } from '@/lib/data'
import { cn } from '@/lib/utils'

export function HabitsView() {
  const [localHabits, setLocalHabits] = useState(habits)
  const totalStreak = localHabits.reduce((a, h) => a + h.streak, 0)
  const completedToday = localHabits.filter(h => h.completedToday).length

  const toggleHabit = (id: string) => {
    setLocalHabits(prev =>
      prev.map(h =>
        h.id === id
          ? {
              ...h,
              completedToday: !h.completedToday,
              streak: !h.completedToday ? h.streak + 1 : Math.max(0, h.streak - 1),
            }
          : h,
      ),
    )
  }

  return (
    <div className="p-6 max-w-[1000px] mx-auto space-y-6">
      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-3 gap-4"
      >
        <div className="bg-card rounded-2xl border border-border shadow-card p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-500/10 flex items-center justify-center">
            <Flame className="w-5 h-5 text-orange-500" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total Streaks</p>
            <p className="text-xl font-semibold text-foreground">{totalStreak}</p>
          </div>
        </div>
        <div className="bg-card rounded-2xl border border-border shadow-card p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-green-50 dark:bg-green-500/10 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Done Today</p>
            <p className="text-xl font-semibold text-foreground">{completedToday}/{localHabits.length}</p>
          </div>
        </div>
        <div className="bg-card rounded-2xl border border-border shadow-card p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Trophy className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Best Streak</p>
            <p className="text-xl font-semibold text-foreground">{Math.max(...localHabits.map(h => h.streak))}</p>
          </div>
        </div>
      </motion.div>

      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-foreground">Daily Habits</h2>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-all">
          <Plus className="w-3.5 h-3.5" />
          New Habit
        </button>
      </div>

      {/* Habit cards */}
      <div className="space-y-4">
        {localHabits.map((habit, i) => (
          <motion.div
            key={habit.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07, duration: 0.3 }}
            className="bg-card rounded-2xl border border-border shadow-card p-5 hover:shadow-card-hover transition-all"
          >
            <div className="flex items-center gap-4 mb-4">
              {/* Toggle */}
              <button
                onClick={() => toggleHabit(habit.id)}
                className={cn(
                  'w-10 h-10 rounded-xl border-2 flex items-center justify-center transition-all shrink-0',
                  habit.completedToday
                    ? 'border-transparent'
                    : 'border-border hover:border-primary/60',
                )}
                style={habit.completedToday ? { background: habit.color } : {}}
                aria-label={`Toggle ${habit.name}`}
              >
                {habit.completedToday ? (
                  <CheckCircle2 className="w-5 h-5 text-white" />
                ) : (
                  <div className="w-4 h-4 rounded-full border-2 border-current text-muted-foreground" />
                )}
              </button>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h3 className={cn('text-sm font-semibold text-foreground', habit.completedToday && 'text-muted-foreground')}>
                  {habit.name}
                </h3>
                {habit.description && (
                  <p className="text-xs text-muted-foreground mt-0.5">{habit.description}</p>
                )}
              </div>

              {/* Streak */}
              <div className="flex items-center gap-1.5 shrink-0">
                <Flame className="w-4 h-4 text-orange-400" />
                <span className="text-sm font-semibold text-foreground">{habit.streak}</span>
                <span className="text-xs text-muted-foreground">days</span>
              </div>
            </div>

            {/* 30-day grid */}
            <div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Last 30 days</p>
              <div className="flex gap-1 flex-wrap">
                {habit.completions.slice(-30).map((done, j) => (
                  <motion.div
                    key={j}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 + j * 0.01, duration: 0.15 }}
                    className={cn(
                      'w-5 h-5 rounded-[4px] transition-colors',
                      done ? 'opacity-100' : 'bg-muted opacity-50',
                    )}
                    style={done ? { background: habit.color } : {}}
                    title={done ? 'Completed' : 'Missed'}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

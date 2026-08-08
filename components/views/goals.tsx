'use client'

import { motion } from 'framer-motion'
import { Plus, TrendingUp, AlertTriangle, CheckCircle2, Clock, Target } from 'lucide-react'
import { goals } from '@/lib/data'
import { cn } from '@/lib/utils'
import { RadialBarChart, RadialBar, ResponsiveContainer, Tooltip } from 'recharts'

const statusConfig = {
  'on-track': { label: 'On Track', icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-500/10' },
  'at-risk': { label: 'At Risk', icon: AlertTriangle, color: 'text-yellow-600', bg: 'bg-yellow-50 dark:bg-yellow-500/10' },
  behind: { label: 'Behind', icon: Clock, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-500/10' },
  completed: { label: 'Completed', icon: CheckCircle2, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-500/10' },
}

export function GoalsView() {
  const onTrack = goals.filter(g => g.status === 'on-track').length
  const avgProgress = Math.round(goals.reduce((a, g) => a + (g.progress / g.target) * 100, 0) / goals.length)

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-6">
      {/* Summary */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        <div className="bg-card rounded-2xl border border-border shadow-card p-5">
          <p className="text-xs text-muted-foreground">Total Goals</p>
          <p className="text-2xl font-semibold text-foreground mt-1">{goals.length}</p>
        </div>
        <div className="bg-card rounded-2xl border border-border shadow-card p-5">
          <p className="text-xs text-muted-foreground">On Track</p>
          <p className="text-2xl font-semibold text-green-600 mt-1">{onTrack}</p>
        </div>
        <div className="bg-card rounded-2xl border border-border shadow-card p-5">
          <p className="text-xs text-muted-foreground">At Risk</p>
          <p className="text-2xl font-semibold text-yellow-600 mt-1">{goals.filter(g => g.status === 'at-risk').length}</p>
        </div>
        <div className="bg-card rounded-2xl border border-border shadow-card p-5">
          <p className="text-xs text-muted-foreground">Avg Progress</p>
          <p className="text-2xl font-semibold text-primary mt-1">{avgProgress}%</p>
        </div>
      </motion.div>

      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-foreground">Your Goals</h2>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-all">
          <Plus className="w-3.5 h-3.5" />
          New Goal
        </button>
      </div>

      {/* Goal cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {goals.map((goal, i) => {
          const pct = Math.round((goal.progress / goal.target) * 100)
          const s = statusConfig[goal.status]
          const Icon = s.icon

          return (
            <motion.div
              key={goal.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07, duration: 0.3 }}
              className="bg-card rounded-2xl border border-border shadow-card p-6 hover:shadow-card-hover transition-all"
            >
              <div className="flex items-start gap-4">
                {/* Radial progress */}
                <div className="w-20 h-20 shrink-0 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart
                      cx="50%"
                      cy="50%"
                      innerRadius="70%"
                      outerRadius="100%"
                      data={[{ value: pct, fill: goal.color }]}
                      startAngle={90}
                      endAngle={90 - 360 * (pct / 100)}
                    >
                      <RadialBar dataKey="value" cornerRadius={4} background={{ fill: 'var(--muted)' }} />
                    </RadialBarChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-bold text-foreground">{pct}%</span>
                  </div>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-foreground">{goal.title}</h3>
                    <span className={cn('flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap shrink-0', s.bg, s.color)}>
                      <Icon className="w-3 h-3" />
                      {s.label}
                    </span>
                  </div>

                  {goal.description && (
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{goal.description}</p>
                  )}

                  {/* Progress bar */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
                      <span>
                        {goal.unit === '$' ? `$${goal.progress.toLocaleString()}` : `${goal.progress} ${goal.unit}`}
                      </span>
                      <span>
                        {goal.unit === '$' ? `$${goal.target.toLocaleString()}` : `${goal.target} ${goal.unit}`}
                      </span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ delay: 0.3 + i * 0.07, duration: 0.8, ease: 'easeOut' }}
                        className="h-full rounded-full"
                        style={{ background: goal.color }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 mt-3 text-[11px] text-muted-foreground" suppressHydrationWarning>
                    <Target className="w-3 h-3" />
                    Due {new Date(goal.dueDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </div>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

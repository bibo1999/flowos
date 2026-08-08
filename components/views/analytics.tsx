'use client'

import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Activity, Target, Zap, BarChart3 } from 'lucide-react'
import { weeklyActivity, monthlyActivity, projects, goals } from '@/lib/data'
import { cn } from '@/lib/utils'
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts'

const COLORS = [
  'oklch(0.65 0.2 264)',
  'oklch(0.7 0.16 220)',
  'oklch(0.72 0.14 175)',
  'oklch(0.74 0.14 140)',
  'oklch(0.7 0.15 300)',
]

const projectPieData = projects.map((p, i) => ({
  name: p.name,
  value: p.tasks,
  color: COLORS[i % COLORS.length],
}))

const completionRate = monthlyActivity.map(d => ({
  ...d,
  rate: Math.round((d.completed / d.created) * 100),
}))

export function AnalyticsView() {
  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-6">
      {/* KPI row */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <KpiCard label="Productivity Score" value="87%" change={+5.2} unit="%" icon={<Zap className="w-4 h-4" />} color="text-primary" bg="bg-primary/10" />
        <KpiCard label="Tasks Completed" value="53" change={+12} unit="" icon={<Activity className="w-4 h-4" />} color="text-chart-2" bg="bg-chart-2/10" />
        <KpiCard label="Goals On Track" value="75%" change={-3} unit="%" icon={<Target className="w-4 h-4" />} color="text-chart-3" bg="bg-chart-3/10" />
        <KpiCard label="Habits Streak" value="14d" change={+2} unit="d" icon={<BarChart3 className="w-4 h-4" />} color="text-chart-5" bg="bg-chart-5/10" />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity over time */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className="lg:col-span-2 bg-card rounded-2xl border border-border shadow-card p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-foreground">Task Activity</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Daily tasks this week</p>
            </div>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyActivity} margin={{ top: 4, right: 4, left: -30, bottom: 0 }}>
                <defs>
                  <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.65 0.2 264)" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="oklch(0.65 0.2 264)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px', color: 'var(--foreground)' }}
                  cursor={{ stroke: 'var(--border)', strokeWidth: 1 }}
                />
                <Area type="monotone" dataKey="tasks" stroke="oklch(0.65 0.2 264)" strokeWidth={2} fill="url(#grad1)" dot={{ r: 3, fill: 'oklch(0.65 0.2 264)', strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Project distribution */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="bg-card rounded-2xl border border-border shadow-card p-5"
        >
          <h3 className="text-sm font-semibold text-foreground mb-4">Project Distribution</h3>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={projectPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {projectPieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px', color: 'var(--foreground)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-2">
            {projectPieData.slice(0, 4).map((entry, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ background: entry.color }} />
                  <span className="text-muted-foreground truncate">{entry.name}</span>
                </div>
                <span className="font-medium text-foreground">{entry.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Monthly completion + goals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-2xl border border-border shadow-card p-5"
        >
          <h3 className="text-sm font-semibold text-foreground mb-4">Monthly Completion Rate</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={completionRate} margin={{ top: 4, right: 4, left: -30, bottom: 0 }}>
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} unit="%" />
                <Tooltip
                  contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px', color: 'var(--foreground)' }}
                  cursor={{ fill: 'var(--accent)' }}
                  formatter={(v) => [`${v}%`, 'Rate']}
                />
                <Bar dataKey="rate" fill="oklch(0.7 0.16 220)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="bg-card rounded-2xl border border-border shadow-card p-5"
        >
          <h3 className="text-sm font-semibold text-foreground mb-4">Goal Progress</h3>
          <div className="space-y-4">
            {goals.map((goal, i) => {
              const pct = Math.round((goal.progress / goal.target) * 100)
              return (
                <div key={goal.id}>
                  <div className="flex items-center justify-between mb-1.5 text-xs">
                    <span className="text-foreground font-medium">{goal.title}</span>
                    <span className="text-muted-foreground">{pct}%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ delay: 0.2 + i * 0.06, duration: 0.8, ease: 'easeOut' }}
                      className="h-full rounded-full"
                      style={{ background: goal.color }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

function KpiCard({
  label, value, change, unit, icon, color, bg,
}: {
  label: string; value: string; change: number; unit: string; icon: React.ReactNode; color: string; bg: string
}) {
  const positive = change >= 0
  return (
    <div className="bg-card rounded-2xl border border-border shadow-card p-5">
      <div className="flex items-center justify-between mb-3">
        <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', bg)}>
          <span className={color}>{icon}</span>
        </div>
        <span className={cn('flex items-center gap-0.5 text-xs font-medium', positive ? 'text-green-600' : 'text-red-500')}>
          {positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {Math.abs(change)}{unit}
        </span>
      </div>
      <p className="text-2xl font-semibold text-foreground">{value}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
    </div>
  )
}

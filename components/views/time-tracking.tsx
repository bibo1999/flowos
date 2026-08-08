'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Play, Pause, Square, Plus, Clock, DollarSign, BarChart2, Circle } from 'lucide-react'
import { timeEntries, projects } from '@/lib/data'
import { cn } from '@/lib/utils'
import { BarChart, Bar, ResponsiveContainer, Tooltip, XAxis, Cell } from 'recharts'

const weekData = [
  { day: 'Mon', hours: 6.5 },
  { day: 'Tue', hours: 7.2 },
  { day: 'Wed', hours: 5.8 },
  { day: 'Thu', hours: 8.1 },
  { day: 'Fri', hours: 6.9 },
  { day: 'Sat', hours: 2.5 },
  { day: 'Sun', hours: 1.2 },
]

const TODAY_IDX = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1

function formatDuration(seconds: number) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function formatMinutes(minutes: number) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h > 0 ? `${h}h ${m > 0 ? `${m}m` : ''}`.trim() : `${m}m`
}

export function TimeTrackingView() {
  const [running, setRunning] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [taskName, setTaskName] = useState('')
  const [billable, setBillable] = useState(true)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const totalToday = timeEntries
    .filter(e => e.date === '2026-08-03')
    .reduce((a, e) => a + e.duration, 0)
  const totalWeek = timeEntries.reduce((a, e) => a + e.duration, 0)
  const billableTotal = timeEntries.filter(e => e.billable).reduce((a, e) => a + e.duration, 0)

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setSeconds(s => s + 1), 1000)
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [running])

  const handleStop = () => {
    setRunning(false)
    setSeconds(0)
    setTaskName('')
  }

  return (
    <div className="p-6 max-w-[1000px] mx-auto space-y-6">
      {/* ── Live Timer Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-2xl border border-border shadow-card p-5"
      >
        <div className="flex items-center gap-4">
          {/* Pulse indicator */}
          <div className="relative shrink-0">
            <div className={cn(
              'w-2.5 h-2.5 rounded-full transition-colors',
              running ? 'bg-green-500' : 'bg-muted-foreground/30',
            )} />
            {running && (
              <div className="absolute inset-0 w-2.5 h-2.5 rounded-full bg-green-500 animate-ping opacity-60" />
            )}
          </div>

          {/* Task input */}
          <input
            value={taskName}
            onChange={e => setTaskName(e.target.value)}
            placeholder="What are you working on?"
            className="flex-1 text-sm font-medium text-foreground bg-transparent border-none outline-none placeholder:text-muted-foreground/60 min-w-0"
          />

          {/* Timer display */}
          <span className={cn(
            'text-2xl font-mono font-semibold tabular-nums shrink-0 transition-colors',
            running ? 'text-foreground' : 'text-muted-foreground',
          )}>
            {formatDuration(seconds)}
          </span>

          {/* Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {running && (
              <button
                onClick={handleStop}
                className="w-9 h-9 rounded-full flex items-center justify-center bg-muted hover:bg-muted/80 text-muted-foreground transition-all"
                aria-label="Stop timer"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
              </button>
            )}
            <button
              onClick={() => setRunning(r => !r)}
              className={cn(
                'w-11 h-11 rounded-full flex items-center justify-center transition-all shadow-sm font-medium',
                running
                  ? 'bg-amber-500 hover:bg-amber-600 text-white'
                  : 'bg-primary hover:bg-primary/90 text-primary-foreground',
              )}
              aria-label={running ? 'Pause timer' : 'Start timer'}
            >
              {running
                ? <Pause className="w-4 h-4" />
                : <Play className="w-4 h-4 ml-0.5" />
              }
            </button>
          </div>
        </div>

        {/* Options row */}
        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-border">
          <select
            className="text-xs text-muted-foreground bg-transparent border-none outline-none cursor-pointer hover:text-foreground transition-colors"
            aria-label="Select project"
          >
            <option value="">No project</option>
            {projects.filter(p => p.status === 'active').map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>

          <label className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer hover:text-foreground transition-colors select-none">
            <div
              onClick={() => setBillable(b => !b)}
              className={cn(
                'w-3.5 h-3.5 rounded border-2 flex items-center justify-center transition-all',
                billable
                  ? 'bg-primary border-primary'
                  : 'border-border',
              )}
            >
              {billable && <div className="w-1.5 h-1.5 rounded-sm bg-white" />}
            </div>
            Billable
          </label>

          <span className="ml-auto text-xs text-muted-foreground">
            Press <kbd className="font-mono bg-muted border border-border rounded px-1 py-0.5 text-[10px]">Space</kbd> to start/stop
          </span>
        </div>
      </motion.div>

      {/* ── Stats ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="grid grid-cols-3 gap-4"
      >
        {[
          { icon: Clock, color: 'text-primary', bg: 'bg-primary/10', label: 'Tracked Today', value: formatMinutes(totalToday) },
          { icon: BarChart2, color: 'text-chart-2', bg: 'bg-chart-2/10', label: 'This Week', value: formatMinutes(totalWeek) },
          { icon: DollarSign, color: 'text-chart-3', bg: 'bg-chart-3/10', label: 'Billable', value: formatMinutes(billableTotal) },
        ].map(({ icon: Icon, color, bg, label, value }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 + i * 0.04 }}
            className="bg-card rounded-2xl border border-border shadow-card p-5"
          >
            <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center mb-3', bg)}>
              <Icon className={cn('w-4.5 h-4.5', color)} />
            </div>
            <p className="text-2xl font-semibold text-foreground">{value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* ── Week chart ── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-2xl border border-border shadow-card p-5"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-semibold text-foreground">Hours This Week</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Daily time tracked</p>
            </div>
            <span className="text-sm font-semibold text-foreground">
              {weekData.reduce((a, d) => a + d.hours, 0).toFixed(1)}h total
            </span>
          </div>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekData} margin={{ top: 4, right: 4, left: -30, bottom: 0 }} barSize={28}>
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--card)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: 'var(--foreground)',
                    boxShadow: '0 4px 12px oklch(0 0 0 / 10%)',
                  }}
                  cursor={{ fill: 'var(--accent)', radius: 4 }}
                  formatter={(v) => [`${v}h`, 'Hours']}
                />
                <Bar dataKey="hours" radius={[6, 6, 0, 0]}>
                  {weekData.map((_, idx) => (
                    <Cell
                      key={idx}
                      fill={idx === TODAY_IDX
                        ? 'oklch(0.65 0.2 264)'
                        : 'oklch(0.65 0.2 264 / 35%)'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* ── Recent Entries ── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="bg-card rounded-2xl border border-border shadow-card overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <div>
              <h3 className="text-sm font-semibold text-foreground">Recent Entries</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Last 5 time logs</p>
            </div>
            <button className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-primary hover:bg-primary/10 transition-colors font-medium">
              <Plus className="w-3.5 h-3.5" />
              Manual
            </button>
          </div>
          <div className="divide-y divide-border">
            {timeEntries.map((entry, i) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: 6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + i * 0.04 }}
                className="flex items-center gap-3 px-5 py-3.5 hover:bg-muted/20 transition-colors group"
              >
                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Circle className="w-3 h-3 text-primary fill-primary/30" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-foreground truncate">{entry.task}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{entry.project}</p>
                </div>
                <div className="text-right shrink-0 space-y-0.5">
                  <p className="text-xs font-mono font-semibold text-foreground">{formatMinutes(entry.duration)}</p>
                  {entry.billable && (
                    <p className="text-[10px] text-green-600 dark:text-green-400 font-medium">Billable</p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

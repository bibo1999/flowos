'use client'

import { motion, type Variants } from 'framer-motion'
import { useState, useEffect } from 'react'
import {
  CheckSquare,
  Clock,
  Target,
  TrendingUp,
  ArrowRight,
  Flame,
  Zap,
  Calendar,
  MoreHorizontal,
  Circle,
  CheckCircle2,
  AlertCircle,
  Timer,
} from 'lucide-react'
import {
  tasks as defaultTasks,
  habits as defaultHabits,
  meetings,
  goals,
  weeklyActivity,
  type Project,
  type Task,
} from '@/lib/data'
import { cn } from '@/lib/utils'
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts'

const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
}

const item: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
}

const priorityDot: Record<string, string> = {
  urgent: 'bg-red-400',
  high: 'bg-orange-400',
  medium: 'bg-blue-400',
  low: 'bg-[#12bb9c]',
}

export function DashboardView({
  onNavigate,
  projects = [],
  tasks = [],
}: {
  onNavigate?: (view: any) => void
  projects?: Project[]
  tasks?: Task[]
}) {
  const [isMounted, setIsMounted] = useState(false)
  const [localHabits, setLocalHabits] = useState(defaultHabits)

  useEffect(() => {
    setIsMounted(true)

    const savedHabits = localStorage.getItem('dashboard-habits')
    if (savedHabits) {
      setLocalHabits(JSON.parse(savedHabits))
    }
  }, [])

  const toggleHabit = (id: string) => {
    const updatedHabits = localHabits.map(habit => 
      habit.id === id ? { ...habit, completedToday: !habit.completedToday } : habit
    )
    setLocalHabits(updatedHabits)
    localStorage.setItem('dashboard-habits', JSON.stringify(updatedHabits))
  }

  if (!isMounted) {
    return <div className="min-h-screen bg-background" />
  }

  const incompleteTasks = tasks
  .filter(t => !t.completed)
  .slice(0, 5)

const todayHabits = localHabits.slice(0, 4)

const activeGoals = goals.slice(0, 3)

const todayMeetings = meetings.slice(0, 3)

const completedToday = tasks.filter(
  t => t.completed || t.status === 'done'
).length

const totalTasks = tasks.length

const activeProjectList = projects.filter(
  project => project.status === 'active'
)

const activeProjects = activeProjectList.length
  const trackedHours = 6.2
  const chartData = weeklyActivity

  const dueThisWeek = activeProjectList.filter(project => {
  if (!project.dueDate) return false

  const today = new Date()
  const dueDate = new Date(project.dueDate)

  const diff =
    (dueDate.getTime() - today.getTime()) /
    (1000 * 60 * 60 * 24)

  return diff >= 0 && diff <= 7
}).length

  // Helper function to safely render status icons without object collision
  const renderStatusIcon = (status: string) => {
    switch (status) {
      case 'in-progress':
        return <Timer className="w-3.5 h-3.5 text-primary" />
      case 'done':
        return <CheckCircle2 className="w-3.5 h-3.5 text-[#12bb9c]" />
      case 'blocked':
        return <AlertCircle className="w-3.5 h-3.5 text-red-400" />
      default:
        return <Circle className="w-3.5 h-3.5 text-muted-foreground" />
    }
  }
const getProjectProgress = (projectId: string) => {
  const projectTasks = tasks.filter(
    task => task.projectId === projectId
  )

  if (projectTasks.length === 0) {
    return 0
  }

  const completedTasks = projectTasks.filter(
    task => task.completed || task.status === 'done'
  ).length

  return Math.round(
    (completedTasks / projectTasks.length) * 100
  )
}
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="p-6 space-y-6 max-w-[1400px] mx-auto"
    >
      {/* Stats row */}
      <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<CheckSquare className="w-4 h-4" />}
          label="Tasks Today"
          value={`${completedToday}/${totalTasks}`}
          sub={`${incompleteTasks.length} due soon`}
          color="text-primary"
          bg="bg-primary/10"
        />
        <StatCard
          icon={<Clock className="w-4 h-4" />}
          label="Hours Tracked"
          value={`${trackedHours}h`}
          sub="↑ 12% vs yesterday"
          color="text-chart-2"
          bg="bg-chart-2/10"
        />
        <StatCard
          icon={<Target className="w-4 h-4" />}
          label="Active Projects"
          value={String(activeProjects)}
          sub={`${dueThisWeek} due this week`}
          color="text-chart-3"
          bg="bg-chart-3/10"
        />
        <StatCard
          icon={<TrendingUp className="w-4 h-4" />}
          label="Productivity"
          value="87%"
          sub="↑ 5% this week"
          color="text-chart-4"
          bg="bg-chart-4/10"
        />
      </motion.div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left col — Tasks + Activity */}
        <div className="lg:col-span-2 space-y-6">
          {/* Today's Tasks */}
          <motion.div variants={item} className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <div>
                <h2 className="text-sm font-semibold text-foreground">Today&apos;s Tasks</h2>
                <p className="text-xs text-muted-foreground mt-0.5">{incompleteTasks.length} tasks remaining</p>
              </div>
              <button 
                onClick={() => onNavigate?.('tasks')}
                className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
              >
                View all <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <div className="divide-y divide-border">
              {incompleteTasks.length === 0 ? (
                <div className="px-5 py-8 text-center text-sm text-muted-foreground">
                  All caught up for today!
                </div>
              ) : (
                incompleteTasks.map((task, i) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + i * 0.04 }}
                    className="flex items-center gap-3 px-5 py-3.5 hover:bg-muted/30 transition-colors group"
                  >
                    <div className="shrink-0">{renderStatusIcon(task.status)}</div>
                    <div className="flex-1 min-w-0">
                      <p className={cn('text-sm font-medium truncate', task.completed && 'line-through text-muted-foreground')}>
                        {task.title}
                      </p>
                      {task.projectId && (
                        <p className="text-xs text-muted-foreground mt-0.5">{task.projectId}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={cn('w-1.5 h-1.5 rounded-full', priorityDot[task.priority] || 'bg-muted-foreground')} />
                      {task.dueDate && (
                        <span className="text-[10px] text-muted-foreground" suppressHydrationWarning>
                          {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>

          {/* Activity Chart */}
          <motion.div variants={item} className="bg-card rounded-2xl border border-border shadow-card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-semibold text-foreground">Weekly Activity</h2>
                <p className="text-xs text-muted-foreground mt-0.5">Tasks completed this week</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-primary/70 inline-block" />Tasks</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-chart-2/70 inline-block" />Hours</span>
              </div>
            </div>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -30, bottom: 0 }}>
                  <defs>
                    <linearGradient id="tasksGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="oklch(0.65 0.2 264)" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="oklch(0.65 0.2 264)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="hoursGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="oklch(0.7 0.16 220)" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="oklch(0.7 0.16 220)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Tooltip
                    contentStyle={{
                      background: 'var(--card)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: 'var(--foreground)',
                      boxShadow: '0 4px 12px oklch(0 0 0 / 10%)',
                    }}
                    cursor={{ stroke: 'var(--border)', strokeWidth: 1 }}
                  />
                  <Area type="monotone" dataKey="tasks" stroke="oklch(0.65 0.2 264)" strokeWidth={2} fill="url(#tasksGrad)" dot={false} />
                  <Area type="monotone" dataKey="hours" stroke="oklch(0.7 0.16 220)" strokeWidth={2} fill="url(#hoursGrad)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-7 mt-2">
              {chartData.map(d => (
                <div key={d.day} className="text-center text-[10px] text-muted-foreground">{d.day}</div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right col */}
        <div className="space-y-6">
          {/* Habits */}
          <motion.div variants={item} className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <h2 className="text-sm font-semibold text-foreground">Today&apos;s Habits</h2>
              <Flame className="w-4 h-4 text-orange-400" />
            </div>
            <div className="p-4 space-y-3">
              {todayHabits.map((habit, i) => (
                <motion.div
                  key={habit.id}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.05 }}
                  className="flex items-center gap-3"
                >
                  <button
                    onClick={() => toggleHabit(habit.id)}
                    className={cn(
                      'w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center transition-all',
                      habit.completedToday
                        ? 'border-transparent bg-[#12bb9c]'
                        : 'border-border hover:border-primary',
                    )}
                    aria-label={`Mark ${habit.name} as ${habit.completedToday ? 'incomplete' : 'complete'}`}
                  >
                    {habit.completedToday && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={cn('text-xs font-medium truncate transition-colors', habit.completedToday && 'text-muted-foreground line-through')}>
                      {habit.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Flame className={cn("w-3 h-3", habit.completedToday ? "text-orange-400" : "text-muted-foreground/50")} />
                    <span className={cn("text-[10px] font-medium", habit.completedToday ? "text-orange-400" : "text-muted-foreground/50")}>
                      {habit.completedToday ? habit.streak + 1 : habit.streak}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Goals */}
          <motion.div variants={item} className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <h2 className="text-sm font-semibold text-foreground">Goals</h2>
              <button className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 transition-colors">
                View all <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              {activeGoals.map((goal, i) => {
                const pct = Math.round((goal.progress / goal.target) * 100)
                return (
                  <motion.div
                    key={goal.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 + i * 0.05 }}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <p className="text-xs font-medium text-foreground truncate">{goal.title}</p>
                      <span className="text-xs text-muted-foreground shrink-0 ml-2">{pct}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ delay: 0.3 + i * 0.05, duration: 0.8, ease: 'easeOut' }}
                        className="h-full rounded-full"
                        style={{ background: goal.color }}
                      />
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-[10px] text-muted-foreground">
                        {goal.unit === '$' ? `$${goal.progress.toLocaleString()}` : `${goal.progress} ${goal.unit}`}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        of {goal.unit === '$' ? `$${goal.target.toLocaleString()}` : `${goal.target} ${goal.unit}`}
                      </span>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>

          {/* Meetings */}
          <motion.div variants={item} className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <h2 className="text-sm font-semibold text-foreground">Upcoming Meetings</h2>
              <Calendar className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="divide-y divide-border">
              {todayMeetings.map((meeting, i) => (
                <motion.div
                  key={meeting.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 + i * 0.05 }}
                  className="flex items-start gap-3 px-4 py-3 hover:bg-muted/30 transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Zap className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">{meeting.title}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      <ClientTime isoString={meeting.startTime} /> · {meeting.attendees.length} attendees
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Projects quick view */}
<motion.div
  variants={item}
  className="bg-card rounded-2xl border border-border shadow-card overflow-hidden"
>
  {/* Header */}
  <div className="flex items-center justify-between px-5 py-4 border-b border-border">
    <div>
      <h2 className="text-sm font-semibold text-foreground">
        Active Projects
      </h2>

      <p className="text-[10px] text-muted-foreground mt-0.5">
        {activeProjectList.length} active
      </p>
    </div>

    <button
      onClick={() => onNavigate?.('projects')}
      className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
    >
      View all
      <ArrowRight className="w-3 h-3" />
    </button>
  </div>

  {/* Projects */}
  <div className="p-4 space-y-4">

    {activeProjectList.length === 0 ? (
      <div className="py-4 text-center">
        <p className="text-xs text-muted-foreground">
          No active projects
        </p>

        <button
          onClick={() => onNavigate?.('projects')}
          className="text-[11px] text-primary mt-1 hover:underline"
        >
          Create a project
        </button>
      </div>
    ) : (
      activeProjectList.slice(0, 3).map((project, i) => {
        const progress = getProjectProgress(project.id)

        const projectTasks = tasks.filter(
          task => task.projectId === project.id
        )

        const completedTasks = projectTasks.filter(
          task =>
            task.completed ||
            task.status === 'done'
        ).length

        return (
          <motion.div
            key={project.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              delay: 0.25 + i * 0.05,
            }}
            className="group"
          >
            {/* Project name + progress */}
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{
                    background: project.color,
                  }}
                />

                <p className="text-xs font-medium text-foreground truncate">
                  {project.name}
                </p>
              </div>

              <span className="text-xs text-muted-foreground shrink-0 ml-2">
                {progress}%
              </span>
            </div>

            {/* Progress */}
            <div className="w-full h-1 bg-muted rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{
                  width: `${progress}%`,
                }}
                transition={{
                  delay: 0.35 + i * 0.05,
                  duration: 0.7,
                  ease: 'easeOut',
                }}
                className="h-full rounded-full"
                style={{
                  background: project.color,
                }}
              />
            </div>

            {/* Task count + due date */}
            <div className="flex items-center justify-between mt-1.5">
              <span className="text-[10px] text-muted-foreground">
                {completedTasks}/{projectTasks.length} tasks
              </span>

              {project.dueDate && (
                <span
                  className="text-[10px] text-muted-foreground"
                  suppressHydrationWarning
                >
                  Due{' '}
                  {new Date(
                    project.dueDate
                  ).toLocaleDateString(
                    'en-US',
                    {
                      month: 'short',
                      day: 'numeric',
                    }
                  )}
                </span>
              )}
            </div>
          </motion.div>
        )
      })
    )}

    {/* More projects */}
    {activeProjectList.length > 3 && (
      <button
        onClick={() => onNavigate?.('projects')}
        className="w-full pt-2 text-[11px] text-muted-foreground hover:text-primary transition-colors"
      >
        +{activeProjectList.length - 3} more projects
      </button>
    )}

  </div>
</motion.div>
        </div>
      </div>
    </motion.div>
  )
}

function ClientTime({ isoString }: { isoString: string }) {
  const [label, setLabel] = useState<string>('')

  useEffect(() => {
    setLabel(
      new Date(isoString).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }),
    )
  }, [isoString])

  return <span suppressHydrationWarning>{label}</span>
}

function StatCard({
  icon,
  label,
  value,
  sub,
  color,
  bg,
}: {
  icon: React.ReactNode
  label: string
  value: string
  sub: string
  color: string
  bg: string
}) {

  
  return (
    <div className="bg-card rounded-2xl border border-border shadow-card p-5 flex flex-col gap-3 hover:shadow-card-hover transition-shadow">
      <div className="flex items-center justify-between">
        <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', bg)}>
          <span className={color}>{icon}</span>
        </div>
      </div>
      <div>
        <p className="text-2xl font-semibold text-foreground tracking-tight">{value}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
      </div>
      <p className="text-[10px] text-muted-foreground border-t border-border pt-2">{sub}</p>
    </div>
  )
}
'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Plus, Video, Phone, Mic, Calendar, Users, Clock, ExternalLink, ArrowRight } from 'lucide-react'
import { meetings } from '@/lib/data'
import { cn } from '@/lib/utils'

const typeConfig = {
  meeting: { icon: Users, color: 'text-primary', bg: 'bg-primary/10' },
  call: { icon: Phone, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-500/10' },
  interview: { icon: Mic, color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-500/10' },
  review: { icon: Video, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-500/10' },
}

export function MeetingsView() {
  const [today, setToday] = useState<Date | null>(null)

  useEffect(() => {
    setToday(new Date())
  }, [])

  return (
    <div className="p-6 max-w-[1000px] mx-auto space-y-6">
      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-3 gap-4"
      >
        <div className="bg-card rounded-2xl border border-border shadow-card p-5">
          <p className="text-xs text-muted-foreground">Today</p>
          <p className="text-2xl font-semibold text-foreground mt-1">2</p>
          <p className="text-xs text-muted-foreground mt-0.5">meetings scheduled</p>
        </div>
        <div className="bg-card rounded-2xl border border-border shadow-card p-5">
          <p className="text-xs text-muted-foreground">This Week</p>
          <p className="text-2xl font-semibold text-foreground mt-1">7</p>
          <p className="text-xs text-muted-foreground mt-0.5">meetings total</p>
        </div>
        <div className="bg-card rounded-2xl border border-border shadow-card p-5">
          <p className="text-xs text-muted-foreground">Time in Meetings</p>
          <p className="text-2xl font-semibold text-foreground mt-1">8.5h</p>
          <p className="text-xs text-muted-foreground mt-0.5">this week</p>
        </div>
      </motion.div>

      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-foreground">Upcoming Meetings</h2>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-all">
          <Plus className="w-3.5 h-3.5" />
          Schedule Meeting
        </button>
      </div>

      {/* Meeting list */}
      <div className="space-y-3">
        {meetings.map((meeting, i) => {
          const start = new Date(meeting.startTime)
          const end = new Date(meeting.endTime)
          const duration = Math.round((end.getTime() - start.getTime()) / (1000 * 60))
          const timeStr = start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
          const dateStr = start.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
          const t = typeConfig[meeting.type]
          const Icon = t.icon
          const isToday = today ? start.toDateString() === today.toDateString() : false

          return (
            <motion.div
              key={meeting.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07, duration: 0.3 }}
              className="bg-card rounded-2xl border border-border shadow-card p-5 hover:shadow-card-hover transition-all group"
            >
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', t.bg)}>
                  <Icon className={cn('w-5 h-5', t.color)} />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">{meeting.title}</h3>
                      {meeting.description && (
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{meeting.description}</p>
                      )}
                    </div>
                    {isToday && (
                      <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-medium shrink-0">Today</span>
                    )}
                  </div>

                  {/* Meta */}
                  <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      <span suppressHydrationWarning>{dateStr}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span suppressHydrationWarning>{timeStr}</span> · {duration} min
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5" />
                      {meeting.attendees.join(', ')}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-all">
                    <Video className="w-3.5 h-3.5" />
                    Join
                  </button>
                  <button className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground transition-all">
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

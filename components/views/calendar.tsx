'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { meetings } from '@/lib/data'
import { cn } from '@/lib/utils'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

const eventColors = [
  'bg-primary/15 text-primary border-l-2 border-primary',
  'bg-chart-2/15 text-chart-2 border-l-2 border-chart-2',
  'bg-chart-3/15 text-chart-3 border-l-2 border-chart-3',
  'bg-chart-5/15 text-chart-5 border-l-2 border-chart-5',
]

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay()
}

export function CalendarView() {
  const [today, setToday] = useState<Date | null>(null)
  const [year, setYear] = useState(2026)
  const [month, setMonth] = useState(7) // August 2026
  const [selectedDay, setSelectedDay] = useState<number | null>(3)

  useEffect(() => {
    const now = new Date()
    setToday(now)
    setYear(now.getFullYear())
    setMonth(now.getMonth())
    setSelectedDay(now.getDate())
  }, [])

  const daysInMonth = getDaysInMonth(year, month)
  const firstDay = getFirstDayOfMonth(year, month)
  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7

  const prevMonth = () => {
    if (month === 0) { setYear(y => y - 1); setMonth(11) }
    else setMonth(m => m - 1)
  }
  const nextMonth = () => {
    if (month === 11) { setYear(y => y + 1); setMonth(0) }
    else setMonth(m => m + 1)
  }

  const selectedMeetings = selectedDay ? meetings.slice(0, 2) : []

  return (
    <div className="flex h-full overflow-hidden">
      {/* Main calendar */}
      <div className="flex-1 flex flex-col p-6 overflow-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <button onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-all">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <motion.h2
              key={`${year}-${month}`}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-lg font-semibold text-foreground min-w-[160px] text-center"
            >
              {MONTHS[month]} {year}
            </motion.h2>
            <button onClick={nextMonth} className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-all">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { if (today) { setYear(today.getFullYear()); setMonth(today.getMonth()); setSelectedDay(today.getDate()) } }}
              className="px-3 py-1.5 rounded-lg border border-border text-xs text-foreground hover:bg-accent transition-all"
            >
              Today
            </button>
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-all">
              <Plus className="w-3.5 h-3.5" />
              New Event
            </button>
          </div>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 mb-2">
          {DAYS.map(d => (
            <div key={d} className="text-center text-xs font-medium text-muted-foreground py-2">
              {d}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <motion.div
          key={`${year}-${month}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="grid grid-cols-7 gap-px bg-border rounded-2xl overflow-hidden border border-border flex-1"
        >
          {Array.from({ length: totalCells }).map((_, idx) => {
            const dayNum = idx - firstDay + 1
            const isValid = dayNum > 0 && dayNum <= daysInMonth
            const isToday = isValid && today !== null && dayNum === today.getDate() && month === today.getMonth() && year === today.getFullYear()
            const isSelected = isValid && dayNum === selectedDay
            const hasEvents = isValid && [3, 5, 8, 12, 15, 17, 20, 22].includes(dayNum)

            return (
              <button
                key={idx}
                onClick={() => isValid && setSelectedDay(dayNum)}
                disabled={!isValid}
                className={cn(
                  'aspect-[1/1.2] p-2 flex flex-col items-center bg-card hover:bg-accent/50 transition-colors text-sm relative',
                  !isValid && 'opacity-0 pointer-events-none',
                  isSelected && 'bg-primary/10 hover:bg-primary/15',
                )}
              >
                <span
                  className={cn(
                    'w-7 h-7 flex items-center justify-center rounded-full text-sm font-medium transition-all',
                    isToday && 'bg-primary text-primary-foreground',
                    isSelected && !isToday && 'ring-2 ring-primary text-primary font-semibold',
                    !isToday && !isSelected && 'text-foreground hover:bg-accent',
                  )}
                >
                  {isValid ? dayNum : ''}
                </span>

                {/* Event dots */}
                {hasEvents && (
                  <div className="flex gap-0.5 mt-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary/60" />
                    <span className="w-1.5 h-1.5 rounded-full bg-chart-2/60" />
                  </div>
                )}
              </button>
            )
          })}
        </motion.div>
      </div>

      {/* Events sidebar */}
      <div className="w-72 shrink-0 border-l border-border flex flex-col bg-muted/10 overflow-auto">
        <div className="p-4 border-b border-border">
          <h3 className="text-sm font-semibold text-foreground">
            {selectedDay
              ? `${MONTHS[month]} ${selectedDay}`
              : 'Select a day'}
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {selectedMeetings.length > 0 ? `${selectedMeetings.length} events` : 'No events'}
          </p>
        </div>

        <div className="flex-1 p-3 space-y-3 overflow-auto">
          {selectedMeetings.length > 0 ? (
            selectedMeetings.map((m, i) => {
              const start = new Date(m.startTime)
              const end = new Date(m.endTime)
              const startTime = start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
              const endTime = end.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
              const timeStr = `${startTime} – ${endTime}`
              return (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className={cn('p-3 rounded-xl text-xs', eventColors[i % eventColors.length])}
                >
                  <p className="font-semibold">{m.title}</p>
                  <p className="mt-1 opacity-80" suppressHydrationWarning>{timeStr}</p>
                  {m.attendees.length > 0 && (
                    <p className="mt-1 opacity-70">{m.attendees.join(', ')}</p>
                  )}
                </motion.div>
              )
            })
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-xs text-muted-foreground">No events scheduled</p>
              <button className="mt-3 text-xs text-primary hover:text-primary/80 transition-colors">
                + Add event
              </button>
            </div>
          )}
        </div>

        {/* Mini upcoming */}
        <div className="p-4 border-t border-border">
          <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-3">Upcoming</p>
          {meetings.slice(0, 3).map(m => {
            const start = new Date(m.startTime)
            return (
              <div key={m.id} className="flex items-center gap-2.5 py-2">
                <div className="text-center shrink-0">
                  <p className="text-[10px] text-muted-foreground uppercase" suppressHydrationWarning>{start.toLocaleDateString('en-US', { month: 'short' })}</p>
                  <p className="text-sm font-bold text-foreground leading-none">{start.getDate()}</p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-foreground truncate">{m.title}</p>
                  <p className="text-[10px] text-muted-foreground" suppressHydrationWarning>
                    {start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

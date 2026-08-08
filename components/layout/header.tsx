'use client'

import { motion } from 'framer-motion'
import { Sun, Moon, Plus, Search } from 'lucide-react'
import { useState, useEffect } from 'react'
import type { ActiveView } from './sidebar'

const viewTitles: Record<ActiveView, { title: string; description: string }> = {
  dashboard: { title: 'Dashboard', description: "Good morning, Jane. Here\u2019s your day at a glance." },
  tasks: { title: 'Tasks', description: 'Manage and prioritize your work' },
  projects: { title: 'Projects', description: 'Track progress across all your projects' },
  goals: { title: 'Goals', description: 'Stay focused on what matters most' },
  notes: { title: 'Notes', description: 'Capture ideas and information' },
  calendar: { title: 'Calendar', description: 'Visualize your schedule' },
  meetings: { title: 'Meetings', description: 'Upcoming calls and collaborations' },
  time: { title: 'Time Tracking', description: 'Log and analyze how you spend your time' },
  analytics: { title: 'Analytics', description: 'Productivity insights and trends' },
  habits: { title: 'Habits', description: 'Build consistent daily routines' },
  documents: { title: 'Documents', description: 'Your knowledge base' },
  ai: { title: 'AI Assistant', description: 'Your intelligent productivity co-pilot' },
}

interface HeaderProps {
  activeView: ActiveView
  darkMode: boolean
  onToggleDark: () => void
  onOpenCommand: () => void
}

export function Header({ activeView, darkMode, onToggleDark, onOpenCommand }: HeaderProps) {
  const info = viewTitles[activeView]
  const [today, setToday] = useState('')

  useEffect(() => {
    setToday(
      new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      }),
    )
  }, [])

  return (
    <header className="h-14 border-b border-border bg-background/80 backdrop-blur-sm flex items-center px-6 gap-4 shrink-0 sticky top-0 z-10">
      <div className="flex-1 min-w-0">
        <motion.div
          key={activeView}
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="flex items-baseline gap-3"
        >
          <h1 className="text-base font-semibold text-foreground truncate">{info.title}</h1>
          <span className="text-sm text-muted-foreground hidden sm:block truncate">{info.description}</span>
        </motion.div>
      </div>

      <div className="flex items-center gap-2">
        {/* Date */}
        <span className="text-xs text-muted-foreground hidden md:block">{today}</span>

        {/* Search / Command */}
        <button
          onClick={onOpenCommand}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-muted/60 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors text-xs"
          aria-label="Open command palette"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="hidden sm:block">Search</span>
          <kbd className="font-mono hidden sm:block">⌘K</kbd>
        </button>

        {/* Dark mode toggle */}
        <button
          onClick={onToggleDark}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-all"
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          <motion.div
            key={darkMode ? 'sun' : 'moon'}
            initial={{ rotate: -20, opacity: 0, scale: 0.8 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            transition={{ duration: 0.18 }}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </motion.div>
        </button>

        {/* Quick add */}
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-all text-xs font-medium shadow-sm">
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:block">New</span>
        </button>
      </div>
    </header>
  )
}

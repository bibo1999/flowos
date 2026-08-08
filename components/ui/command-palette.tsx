'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  LayoutDashboard,
  CheckSquare,
  FolderKanban,
  Target,
  StickyNote,
  Calendar,
  Users,
  Clock,
  BarChart3,
  Repeat2,
  FileText,
  Sparkles,
  ArrowRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ActiveView } from '@/components/layout/sidebar'

interface CommandItem {
  id: string
  label: string
  description: string
  view: ActiveView
  icon: React.FC<{ className?: string }>
  keywords: string[]
}

const commands: CommandItem[] = [
  { id: 'dashboard', label: 'Dashboard', description: 'Overview of your day', view: 'dashboard', icon: LayoutDashboard, keywords: ['home', 'overview', 'summary'] },
  { id: 'tasks', label: 'Tasks', description: 'Manage your tasks', view: 'tasks', icon: CheckSquare, keywords: ['todo', 'checklist', 'work'] },
  { id: 'projects', label: 'Projects', description: 'Track project progress', view: 'projects', icon: FolderKanban, keywords: ['project', 'board', 'kanban'] },
  { id: 'goals', label: 'Goals', description: 'Your goals and milestones', view: 'goals', icon: Target, keywords: ['objectives', 'okr', 'targets'] },
  { id: 'habits', label: 'Habits', description: 'Daily habit tracking', view: 'habits', icon: Repeat2, keywords: ['routine', 'streak', 'daily'] },
  { id: 'notes', label: 'Notes', description: 'Capture your thoughts', view: 'notes', icon: StickyNote, keywords: ['note', 'capture', 'write', 'memo'] },
  { id: 'documents', label: 'Documents', description: 'Your document library', view: 'documents', icon: FileText, keywords: ['doc', 'wiki', 'file'] },
  { id: 'calendar', label: 'Calendar', description: 'View your schedule', view: 'calendar', icon: Calendar, keywords: ['schedule', 'date', 'event'] },
  { id: 'meetings', label: 'Meetings', description: 'Upcoming calls and meetings', view: 'meetings', icon: Users, keywords: ['call', 'meeting', 'standup'] },
  { id: 'time', label: 'Time Tracking', description: 'Log your time', view: 'time', icon: Clock, keywords: ['timer', 'track', 'log', 'hours'] },
  { id: 'analytics', label: 'Analytics', description: 'Productivity insights', view: 'analytics', icon: BarChart3, keywords: ['stats', 'metrics', 'charts', 'insights'] },
  { id: 'ai', label: 'AI Assistant', description: 'Your intelligent co-pilot', view: 'ai', icon: Sparkles, keywords: ['ai', 'chat', 'assistant', 'help'] },
]

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
  onNavigate: (view: ActiveView) => void
}

export function CommandPalette({ open, onClose, onNavigate }: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const filtered = query.trim()
    ? commands.filter(c =>
        c.label.toLowerCase().includes(query.toLowerCase()) ||
        c.description.toLowerCase().includes(query.toLowerCase()) ||
        c.keywords.some(k => k.includes(query.toLowerCase())),
      )
    : commands

  useEffect(() => {
    if (open) {
      setQuery('')
      setSelected(0)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  useEffect(() => {
    setSelected(0)
  }, [query])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelected(v => Math.min(v + 1, filtered.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelected(v => Math.max(v - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (filtered[selected]) onNavigate(filtered[selected].view)
    } else if (e.key === 'Escape') {
      onClose()
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Palette */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="fixed top-[20vh] left-1/2 -translate-x-1/2 w-full max-w-lg z-50"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
          >
            <div className="bg-card border border-border rounded-2xl shadow-elevated overflow-hidden">
              {/* Search input */}
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border">
                <Search className="w-4 h-4 text-muted-foreground shrink-0" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Search views, actions..."
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
                  aria-label="Search command palette"
                />
                <kbd className="text-[10px] text-muted-foreground bg-muted border border-border rounded px-1.5 py-0.5 font-mono">ESC</kbd>
              </div>

              {/* Results */}
              <div className="max-h-80 overflow-y-auto py-2">
                {filtered.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-center">
                    <p className="text-sm text-muted-foreground">No results for &ldquo;{query}&rdquo;</p>
                  </div>
                ) : (
                  <>
                    <p className="px-4 py-1.5 text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                      Navigate to
                    </p>
                    {filtered.map((cmd, i) => {
                      const Icon = cmd.icon
                      const isSelected = selected === i
                      return (
                        <button
                          key={cmd.id}
                          onClick={() => onNavigate(cmd.view)}
                          onMouseEnter={() => setSelected(i)}
                          className={cn(
                            'w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors',
                            isSelected ? 'bg-primary/8 text-foreground' : 'text-foreground hover:bg-muted/50',
                          )}
                        >
                          <div className={cn(
                            'w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors',
                            isSelected ? 'bg-primary/15' : 'bg-muted',
                          )}>
                            <Icon className={cn('w-3.5 h-3.5', isSelected ? 'text-primary' : 'text-muted-foreground')} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{cmd.label}</p>
                            <p className="text-xs text-muted-foreground truncate">{cmd.description}</p>
                          </div>
                          {isSelected && (
                            <ArrowRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                          )}
                        </button>
                      )
                    })}
                  </>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center gap-4 px-4 py-2.5 border-t border-border bg-muted/30">
                <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <kbd className="bg-background border border-border rounded px-1 py-0.5 font-mono text-[9px]">↑↓</kbd>
                  Navigate
                </span>
                <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <kbd className="bg-background border border-border rounded px-1 py-0.5 font-mono text-[9px]">↵</kbd>
                  Open
                </span>
                <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <kbd className="bg-background border border-border rounded px-1 py-0.5 font-mono text-[9px]">ESC</kbd>
                  Close
                </span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

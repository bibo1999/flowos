'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, Pin, Tag, Clock, MoreHorizontal, StickyNote, Bold, Italic, Underline, Heading1, Heading2, List } from 'lucide-react'
import { notes, type Note } from '@/lib/data'
import { cn } from '@/lib/utils'

const tagColors: Record<string, string> = {
  product: 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400',
  strategy: 'bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400',
  research: 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400',
  ux: 'bg-pink-50 dark:bg-pink-500/10 text-pink-600 dark:text-pink-400',
  engineering: 'bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400',
  meetings: 'bg-cyan-50 dark:bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
  investors: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  competition: 'bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400',
  'tech-debt': 'bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400',
  writing: 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return `${days}d ago`
}

const formatActions = [
  { icon: Bold, label: 'Bold', shortcut: '⌘B' },
  { icon: Italic, label: 'Italic', shortcut: '⌘I' },
  { icon: Underline, label: 'Underline', shortcut: '⌘U' },
  { icon: Heading1, label: 'Heading 1', shortcut: '' },
  { icon: Heading2, label: 'Heading 2', shortcut: '' },
  { icon: List, label: 'Bullet List', shortcut: '' },
]

export function NotesView() {
  const [query, setQuery] = useState('')
  const [localNotes, setLocalNotes] = useState(notes)
  const [selected, setSelected] = useState<Note>(notes.find(n => n.pinned) ?? notes[0])

  const filtered = query.trim()
    ? localNotes.filter(n =>
        n.title.toLowerCase().includes(query.toLowerCase()) ||
        n.content.toLowerCase().includes(query.toLowerCase()) ||
        n.tags?.some(t => t.includes(query.toLowerCase())),
      )
    : localNotes

  const pinned = filtered.filter(n => n.pinned)
  const unpinned = filtered.filter(n => !n.pinned)

  const togglePin = (id: string) => {
    setLocalNotes(prev => prev.map(n => n.id === id ? { ...n, pinned: !n.pinned } : n))
    if (selected?.id === id) setSelected(prev => ({ ...prev, pinned: !prev.pinned }))
  }

  return (
    <div className="flex h-full overflow-hidden">
      {/* ── Sidebar ── */}
      <div className="w-64 lg:w-72 border-r border-border flex flex-col shrink-0 bg-sidebar">
        <div className="px-4 py-3 border-b border-border space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Notes</h2>
            <button
              className="w-7 h-7 rounded-lg flex items-center justify-center bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-sm"
              aria-label="New note"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search notes..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-muted/60 rounded-lg outline-none placeholder:text-muted-foreground text-foreground focus:bg-muted transition-colors"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {pinned.length > 0 && (
            <>
              <p className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                <Pin className="w-2.5 h-2.5" /> Pinned
              </p>
              {pinned.map((note, i) => (
                <NoteItem
                  key={note.id}
                  note={note}
                  isSelected={selected?.id === note.id}
                  onSelect={() => setSelected(note)}
                  index={i}
                />
              ))}
              {unpinned.length > 0 && (
                <p className="px-2 pt-3 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  All Notes
                </p>
              )}
            </>
          )}
          {unpinned.map((note, i) => (
            <NoteItem
              key={note.id}
              note={note}
              isSelected={selected?.id === note.id}
              onSelect={() => setSelected(note)}
              index={i}
            />
          ))}
          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center px-4">
              <StickyNote className="w-8 h-8 text-muted-foreground/30 mb-3" />
              <p className="text-xs text-muted-foreground">No notes match your search</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Editor ── */}
      <div className="flex-1 flex flex-col overflow-hidden bg-background">
        <AnimatePresence mode="wait">
          {selected ? (
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="flex flex-col h-full"
            >
              {/* Toolbar */}
              <div className="flex items-center gap-2 px-6 py-2.5 border-b border-border bg-background/80 backdrop-blur-sm shrink-0">
                <div className="flex items-center gap-0.5">
                  {formatActions.map(({ icon: Icon, label, shortcut }) => (
                    <button
                      key={label}
                      title={shortcut ? `${label} ${shortcut}` : label}
                      className="w-7 h-7 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-all"
                      aria-label={label}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>

                <div className="h-4 w-px bg-border mx-1" />

                {/* Tags */}
                <div className="flex items-center gap-1.5 flex-wrap flex-1">
                  {selected.tags?.map(tag => (
                    <span
                      key={tag}
                      className={cn(
                        'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium',
                        tagColors[tag] ?? 'bg-muted text-muted-foreground',
                      )}
                    >
                      <Tag className="w-2.5 h-2.5" />
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 shrink-0 text-[11px] text-muted-foreground">
                  <Clock className="w-3 h-3" />
                  <span>{timeAgo(selected.updatedAt)}</span>
                </div>

                <button
                  onClick={() => togglePin(selected.id)}
                  className={cn(
                    'p-1.5 rounded-lg transition-all',
                    selected.pinned
                      ? 'text-primary bg-primary/10'
                      : 'text-muted-foreground hover:text-foreground hover:bg-accent',
                  )}
                  aria-label={selected.pinned ? 'Unpin note' : 'Pin note'}
                >
                  <Pin className="w-3.5 h-3.5" />
                </button>
                <button className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-all">
                  <MoreHorizontal className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto">
                <div className="max-w-2xl mx-auto px-8 lg:px-16 py-10">
                  <input
                    defaultValue={selected.title}
                    placeholder="Untitled"
                    className="w-full text-2xl font-bold text-foreground bg-transparent outline-none placeholder:text-muted-foreground/50 mb-6"
                  />

                  <div className="flex items-center gap-3 mb-8 pb-6 border-b border-border">
                    <span className="text-xs text-muted-foreground" suppressHydrationWarning>
                      Last edited {new Date(selected.updatedAt).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  <textarea
                    defaultValue={selected.content}
                    placeholder="Start writing..."
                    className="w-full text-[15px] leading-relaxed text-foreground bg-transparent outline-none resize-none min-h-[400px] placeholder:text-muted-foreground/40"
                  />
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 flex flex-col items-center justify-center text-center p-8"
            >
              <div className="w-16 h-16 rounded-2xl bg-muted/40 flex items-center justify-center mb-4">
                <StickyNote className="w-7 h-7 text-muted-foreground/40" />
              </div>
              <p className="text-sm font-medium text-foreground">Select a note to read</p>
              <p className="text-xs text-muted-foreground mt-1">Or create a new note to get started</p>
              <button className="mt-5 flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all">
                <Plus className="w-4 h-4" />
                New Note
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function NoteItem({
  note,
  isSelected,
  onSelect,
  index,
}: {
  note: Note
  isSelected: boolean
  onSelect: () => void
  index: number
}) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.035 }}
      onClick={onSelect}
      className={cn(
        'w-full text-left px-3 py-2.5 rounded-xl transition-all mb-0.5 group',
        isSelected
          ? 'bg-primary/10'
          : 'hover:bg-accent',
      )}
    >
      <div className="flex items-center justify-between gap-1 mb-0.5">
        <p className={cn('text-xs font-semibold truncate', isSelected ? 'text-primary' : 'text-foreground')}>
          {note.title}
        </p>
        {note.pinned && (
          <Pin className="w-2.5 h-2.5 text-primary shrink-0" />
        )}
      </div>
      <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">
        {note.content}
      </p>
      <p className="text-[10px] text-muted-foreground/70 mt-1.5">{timeAgo(note.updatedAt)}</p>
    </motion.button>
  )
}

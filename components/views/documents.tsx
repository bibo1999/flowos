'use client'

import { motion } from 'framer-motion'
import { Plus, FileText, File, FileImage, Search, Grid3x3, List, Clock, Users, Star } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'

const docs = [
  { id: 'd1', title: 'Product Requirements Doc', type: 'doc', size: '24 KB', updatedAt: '2026-08-02', collaborators: 3, starred: true, tags: ['product'] },
  { id: 'd2', title: 'Design System Guidelines', type: 'doc', size: '48 KB', updatedAt: '2026-08-01', collaborators: 2, starred: false, tags: ['design'] },
  { id: 'd3', title: 'Q3 OKRs', type: 'doc', size: '16 KB', updatedAt: '2026-07-31', collaborators: 4, starred: true, tags: ['strategy'] },
  { id: 'd4', title: 'API Documentation', type: 'doc', size: '92 KB', updatedAt: '2026-07-30', collaborators: 1, starred: false, tags: ['engineering'] },
  { id: 'd5', title: 'Brand Assets v2', type: 'image', size: '4.2 MB', updatedAt: '2026-07-28', collaborators: 2, starred: false, tags: ['design'] },
  { id: 'd6', title: 'Investor Pitch Deck', type: 'pdf', size: '3.8 MB', updatedAt: '2026-07-25', collaborators: 5, starred: true, tags: ['business'] },
]

const fileIcon = {
  doc: FileText,
  image: FileImage,
  pdf: File,
}

const fileColor = {
  doc: 'text-primary bg-primary/10',
  image: 'text-chart-2 bg-chart-2/10',
  pdf: 'text-chart-5 bg-chart-5/10',
}

type ViewMode = 'grid' | 'list'

export function DocumentsView() {
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [search, setSearch] = useState('')

  const filtered = docs.filter(d => d.title.toLowerCase().includes(search.toLowerCase()))
  const starred = filtered.filter(d => d.starred)
  const rest = filtered.filter(d => !d.starred)

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-6 py-3 border-b border-border bg-background/60 backdrop-blur-sm sticky top-14 z-10">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search documents..."
            className="pl-8 pr-3 py-1.5 rounded-lg bg-muted/60 border border-transparent focus:border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>

        <div className="ml-auto flex items-center gap-2">
          <div className="flex items-center gap-0.5 bg-muted/60 rounded-lg p-0.5">
            <button
              onClick={() => setViewMode('grid')}
              className={cn('p-1.5 rounded-md transition-all', viewMode === 'grid' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground')}
            >
              <Grid3x3 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn('p-1.5 rounded-md transition-all', viewMode === 'list' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground')}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-all">
            <Plus className="w-3.5 h-3.5" />
            New Doc
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 max-w-[1400px] mx-auto w-full space-y-6">
        {starred.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
              <h2 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Starred</h2>
            </div>
            <DocGrid docs={starred} viewMode={viewMode} />
          </section>
        )}

        <section>
          <h2 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4">All Documents</h2>
          <DocGrid docs={rest} viewMode={viewMode} startIndex={starred.length} />
        </section>
      </div>
    </div>
  )
}

function DocGrid({ docs: items, viewMode, startIndex = 0 }: { docs: typeof docs; viewMode: ViewMode; startIndex?: number }) {
  if (viewMode === 'grid') {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
        {items.map((doc, i) => {
          const Icon = fileIcon[doc.type as keyof typeof fileIcon] ?? FileText
          const colorClass = fileColor[doc.type as keyof typeof fileColor] ?? fileColor.doc
          return (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: (startIndex + i) * 0.05, duration: 0.25 }}
              className="bg-card rounded-2xl border border-border shadow-card p-5 hover:shadow-card-hover hover:-translate-y-0.5 transition-all group cursor-pointer"
            >
              <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mb-4', colorClass.split(' ').slice(1).join(' '))}>
                <Icon className={cn('w-5 h-5', colorClass.split(' ')[0])} />
              </div>
              <h3 className="text-sm font-medium text-foreground line-clamp-2 mb-1">{doc.title}</h3>
              <p className="text-[11px] text-muted-foreground">{doc.size}</p>
              <div className="flex items-center gap-3 mt-3 pt-3 border-t border-border text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  {doc.collaborators}
                </span>
                <span className="flex items-center gap-1 ml-auto" suppressHydrationWarning>
                  <Clock className="w-3 h-3" />
                  {new Date(doc.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              </div>
            </motion.div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
      <div className="divide-y divide-border">
        {items.map((doc, i) => {
          const Icon = fileIcon[doc.type as keyof typeof fileIcon] ?? FileText
          const colorClass = fileColor[doc.type as keyof typeof fileColor] ?? fileColor.doc
          return (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: (startIndex + i) * 0.04 }}
              className="flex items-center gap-4 px-5 py-3.5 hover:bg-muted/20 transition-colors group cursor-pointer"
            >
              <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0', colorClass.split(' ').slice(1).join(' '))}>
                <Icon className={cn('w-4 h-4', colorClass.split(' ')[0])} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{doc.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  {doc.tags.map(t => (
                    <span key={t} className="text-[10px] text-muted-foreground">{t}</span>
                  ))}
                </div>
              </div>
              <span className="text-xs text-muted-foreground hidden md:block">{doc.size}</span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground hidden md:flex">
                <Users className="w-3 h-3" />
                {doc.collaborators}
              </span>
              <span className="text-xs text-muted-foreground" suppressHydrationWarning>
                {new Date(doc.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
              {doc.starred && <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500 shrink-0" />}
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

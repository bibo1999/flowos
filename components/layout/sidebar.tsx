'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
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
  Settings,
  ChevronDown,
  Plus,
  Search,
  Bell,
  Zap,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { type Task } from '@/lib/data'

export type ActiveView =
  | 'dashboard'
  | 'tasks'
  | 'projects'
  | 'goals'
  | 'notes'
  | 'calendar'
  | 'meetings'
  | 'time'
  | 'analytics'
  | 'habits'
  | 'documents'
  | 'ai'

interface NavItem {
  id: ActiveView
  label: string
  icon: React.FC<{ className?: string }>
  badge?: number
}

const workNav: NavItem[] = [
  { id: 'notes', label: 'Notes', icon: StickyNote },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'meetings', label: 'Meetings', icon: Users, badge: 2 },
  { id: 'time', label: 'Time Tracking', icon: Clock },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
]

interface SidebarProps {
  activeView: ActiveView
  onNavigate: (view: ActiveView) => void
  collapsed: boolean
  onToggleCollapse: () => void
  tasks?: Task[] // Added tasks prop to calculate dynamic badge count
}

export function Sidebar({ activeView, onNavigate, collapsed, onToggleCollapse, tasks = [] }: SidebarProps) {
  const [workspaceExpanded, setWorkspaceExpanded] = useState(true)

  // Dynamically calculate pending or uncompleted tasks count
  const pendingTasksCount = tasks.filter(task => !task.completed && task.status !== 'done').length

  const mainNav: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare, badge: pendingTasksCount > 0 ? pendingTasksCount : undefined },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'goals', label: 'Goals', icon: Target },
    { id: 'habits', label: 'Habits', icon: Repeat2 },
  ]

  return (
    <motion.aside
      animate={{ width: collapsed ? 60 : 240 }}
      transition={{ type: 'spring', stiffness: 400, damping: 40 }}
      className="relative flex flex-col h-full bg-sidebar border-r border-sidebar-border overflow-hidden shrink-0"
    >
      {/* Logo */}
      <div className="flex items-center h-14 px-3 border-b border-sidebar-border shrink-0">
        <button
          onClick={onToggleCollapse}
          className="flex items-center gap-2.5 min-w-0 group"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4 text-primary-foreground" />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
                className="font-semibold text-sm text-foreground tracking-tight"
              >
                FlowOS
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* Search */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="px-3 py-2"
          >
            <button className="w-full flex items-center gap-2 px-3 py-1.5 rounded-md bg-muted/60 hover:bg-muted transition-colors text-muted-foreground text-sm">
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span className="text-sm">Search...</span>
              <kbd className="ml-auto text-[10px] bg-background border border-border rounded px-1 py-0.5 font-mono">⌘K</kbd>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-2 py-1 space-y-0.5">
        {/* Main section */}
        <NavSection
          items={mainNav}
          activeView={activeView}
          onNavigate={onNavigate}
          collapsed={collapsed}
        />

        {/* Divider */}
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-2"
            >
              <button
                onClick={() => setWorkspaceExpanded(v => !v)}
                className="w-full flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors uppercase tracking-wider"
              >
                <span>Workspace</span>
                <ChevronDown className={cn('w-3 h-3 ml-auto transition-transform', !workspaceExpanded && '-rotate-90')} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Work section */}
        <AnimatePresence>
          {(workspaceExpanded || collapsed) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-0.5"
            >
              <NavSection
                items={workNav}
                activeView={activeView}
                onNavigate={onNavigate}
                collapsed={collapsed}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* AI Assistant */}
        <div className="pt-1">
          <NavItem
            item={{ id: 'ai', label: 'AI Assistant', icon: Sparkles }}
            active={activeView === 'ai'}
            onNavigate={onNavigate}
            collapsed={collapsed}
            highlight
          />
        </div>
      </nav>

      {/* Footer */}
      <div className="border-t border-sidebar-border p-2 space-y-0.5">
        <button
          className={cn(
            'w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-all text-sm',
            collapsed && 'justify-center px-0',
          )}
          aria-label="Notifications"
        >
          <div className="relative shrink-0">
            <Bell className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-primary" />
          </div>
          {!collapsed && <span>Notifications</span>}
        </button>

        <button
          className={cn(
            'w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-all text-sm',
            collapsed && 'justify-center px-0',
          )}
          aria-label="Settings"
        >
          <Settings className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Settings</span>}
        </button>

        {/* User */}
        <button
          className={cn(
            'w-full flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-accent transition-all',
            collapsed && 'justify-center',
          )}
          aria-label="User profile"
        >
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-chart-2 shrink-0 flex items-center justify-center">
            <span className="text-xs font-semibold text-white">JD</span>
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 text-left min-w-0"
              >
                <p className="text-xs font-medium text-foreground truncate">Jane Doe</p>
                <p className="text-[10px] text-muted-foreground truncate">jane@flowos.app</p>
              </motion.div>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  )
}

function NavSection({
  items,
  activeView,
  onNavigate,
  collapsed,
}: {
  items: NavItem[]
  activeView: ActiveView
  onNavigate: (view: ActiveView) => void
  collapsed: boolean
}) {
  return (
    <>
      {items.map(item => (
        <NavItem
          key={item.id}
          item={item}
          active={activeView === item.id}
          onNavigate={onNavigate}
          collapsed={collapsed}
        />
      ))}
    </>
  )
}

function NavItem({
  item,
  active,
  onNavigate,
  collapsed,
  highlight,
}: {
  item: NavItem
  active: boolean
  onNavigate: (view: ActiveView) => void
  collapsed: boolean
  highlight?: boolean
}) {
  const Icon = item.icon
  return (
    <button
      onClick={() => onNavigate(item.id)}
      title={collapsed ? item.label : undefined}
      className={cn(
        'w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm transition-all relative group',
        collapsed && 'justify-center px-0 py-2',
        active
          ? 'bg-primary/10 text-primary font-medium'
          : 'text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent',
        highlight && !active && 'text-primary/80 hover:text-primary',
      )}
      aria-current={active ? 'page' : undefined}
    >
      {active && (
        <motion.div
          layoutId="nav-indicator"
          className="absolute inset-0 bg-primary/10 rounded-lg"
          transition={{ type: 'spring', stiffness: 500, damping: 40 }}
        />
      )}
      <Icon className={cn('w-4 h-4 shrink-0 relative z-10', highlight && 'text-primary')} />
      <AnimatePresence>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 text-left relative z-10 truncate"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>
      {!collapsed && item.badge !== undefined && item.badge > 0 && (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="relative z-10 ml-auto bg-primary/15 text-primary text-[10px] font-semibold rounded-full px-1.5 h-4 flex items-center justify-center shrink-0"
        >
          {item.badge}
        </motion.span>
      )}
    </button>
  )
}
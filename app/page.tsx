'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sidebar, type ActiveView } from '@/components/layout/sidebar'
import { Header } from '@/components/layout/header'
import { DashboardView } from '@/components/views/dashboard'
import { TasksView } from '@/components/views/tasks'
import { ProjectsView } from '@/components/views/projects'
import { GoalsView } from '@/components/views/goals'
import { HabitsView } from '@/components/views/habits'
import { NotesView } from '@/components/views/notes'
import { DocumentsView } from '@/components/views/documents'
import { CalendarView } from '@/components/views/calendar'
import { MeetingsView } from '@/components/views/meetings'
import { TimeTrackingView } from '@/components/views/time-tracking'
import { AnalyticsView } from '@/components/views/analytics'
import { AIAssistantView } from '@/components/views/ai-assistant'
import { CommandPalette } from '@/components/ui/command-palette'
import { tasks, projects, type Task, type Project } from '@/lib/data'

export default function FlowOS() {
  // const [activeView, setActiveView] = useState('dashboard')
  const [activeView, setActiveView] = useState<ActiveView>('dashboard')
const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

const [darkMode, setDarkMode] = useState(() => {
  if (typeof window === 'undefined') {
    return false
  }

  return localStorage.getItem('flowos-theme') === 'dark'
})

const [commandOpen, setCommandOpen] = useState(false)

const [localTasks, setLocalTasks] = useState<Task[]>([])
const [localProjects, setLocalProjects] = useState<Project[]>([])

// Dark mode
useEffect(() => {
  const root = document.documentElement

  if (darkMode) {
    root.classList.add('dark')
    root.classList.remove('light')
    localStorage.setItem('flowos-theme', 'dark')
  } else {
    root.classList.add('light')
    root.classList.remove('dark')
    localStorage.setItem('flowos-theme', 'light')
  }
}, [darkMode])

// Load tasks and projects
useEffect(() => {
  const savedTasks = localStorage.getItem('kb-tasks')
  const savedProjects = localStorage.getItem('kb-projects')

  if (savedTasks) {
    setLocalTasks(JSON.parse(savedTasks))
  } else {
    setLocalTasks(tasks)
  }

  if (savedProjects) {
    setLocalProjects(JSON.parse(savedProjects))
  } else {
    setLocalProjects(projects)
  }
}, [])

// Save tasks
useEffect(() => {
  if (localTasks.length > 0) {
    localStorage.setItem('kb-tasks', JSON.stringify(localTasks))
  }
}, [localTasks])

// Save projects
useEffect(() => {
  if (localProjects.length > 0) {
    localStorage.setItem('kb-projects', JSON.stringify(localProjects))
  }
}, [localProjects])

  // Keyboard shortcuts
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setCommandOpen(v => !v)
      }
      if ((e.metaKey || e.ctrlKey) && e.key === '\\') {
        e.preventDefault()
        setSidebarCollapsed(v => !v)
      }
    },
    [],
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar
        activeView={activeView}
        onNavigate={setActiveView}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(v => !v)}
      />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header
          activeView={activeView}
          darkMode={darkMode}
          onToggleDark={() => setDarkMode(v => !v)}
          onOpenCommand={() => setCommandOpen(true)}
        />

        <main className="flex-1 overflow-y-auto overflow-x-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="h-full"
            >
              {/* {activeView === 'dashboard' && <DashboardView onNavigate={setActiveView} />} */}
              {activeView === 'dashboard' && (
  <DashboardView
    onNavigate={setActiveView}
    tasks={localTasks}
    projects={localProjects}
  />
)}
              {activeView === 'tasks' && (
                  <TasksView
                    tasks={localTasks}
                    projects={localProjects}
                    onTasksChange={setLocalTasks}
                  />
                )}
              {/* {activeView === 'projects' && <ProjectsView />} */}
              {activeView === 'projects' && (
                <ProjectsView
                  projects={localProjects}
                  tasks={localTasks}
                  onProjectsChange={setLocalProjects}
                  onTasksChange={setLocalTasks}
                />
              )}
              {activeView === 'goals' && <GoalsView />}
              {activeView === 'habits' && <HabitsView />}
              {activeView === 'notes' && <NotesView />}
              {activeView === 'documents' && <DocumentsView />}
              {activeView === 'calendar' && <CalendarView />}
              {activeView === 'meetings' && <MeetingsView />}
              {activeView === 'time' && <TimeTrackingView />}
              {activeView === 'analytics' && <AnalyticsView />}
              {activeView === 'ai' && <AIAssistantView />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onNavigate={(view) => {
          setActiveView(view)
          setCommandOpen(false)
        }}
      />
    </div>
  )
}

'use client'

import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus,
  Filter,
  CheckCircle2,
  Circle,
  Timer,
  AlertCircle,
  XCircle,
  Clock,
  Tag,
  LayoutList,
  Kanban,
  Edit2,
  Trash2,
  X,
  Check
} from 'lucide-react'
// import { tasks, type Task, type Status, type Priority } from '@/lib/data'
import { type Task, type Project, type Status, type Priority } from '@/lib/data'
import { cn } from '@/lib/utils'

type ViewMode = 'list' | 'kanban'

const emptyTask = {
  title: '',
  description: '',
  projectId: '',
  status: 'todo' as Status,
  priority: 'medium' as Priority,
  dueDate: '',
  tags: '',
  timeLogged: 0,
}

export function TasksView({
  tasks,
  projects,
  onTasksChange,
}: {
  tasks: Task[]
  projects: Project[]
  onTasksChange: (tasks: Task[]) => void
}) {
  const [isMounted, setIsMounted] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode>('kanban')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  
  // State Initialization
  // const [localTasks, setLocalTasks] = useState<Task[]>(tasks)
  const [columns, setColumns] = useState<string[]>(['todo', 'in-progress', 'blocked', 'done'])
  const [customConfigs, setCustomConfigs] = useState<Record<string, { label: string; iconType: string; color: string }>>({})

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newTask, setNewTask] = useState(emptyTask)

  // 1. Load data from localStorage on initial mount
  // 1. Load local Tasks view settings on initial mount
useEffect(() => {
  setIsMounted(true)

  const savedCols = localStorage.getItem('kb-cols')
  if (savedCols) {
    setColumns(JSON.parse(savedCols))
  }

  const savedConfigs = localStorage.getItem('kb-configs')
  if (savedConfigs) {
    setCustomConfigs(JSON.parse(savedConfigs))
  }
}, [])

  // 2. Sync state changes back to localStorage automatically
  useEffect(() => {
  if (isMounted) {
    localStorage.setItem('kb-cols', JSON.stringify(columns))
    localStorage.setItem('kb-configs', JSON.stringify(customConfigs))
  }
}, [columns, customConfigs, isMounted])

  const renderIcon = (iconType: string, className: string = "w-3.5 h-3.5") => {
    switch (iconType) {
      case 'timer': return <Timer className={className} />
      case 'check-circle': return <CheckCircle2 className={className} />
      case 'alert-circle': return <AlertCircle className={className} />
      case 'x-circle': return <XCircle className={className} />
      default: return <Circle className={className} />
    }
  }

  const getColumnConfig = (status: string) => {
    switch (status) {
      case 'todo':
        return { label: 'To Do', iconType: 'circle', color: 'text-muted-foreground' }
      case 'in-progress':
        return { label: 'In Progress', iconType: 'timer', color: 'text-primary' }
      case 'done':
        return { label: 'Done', iconType: 'check-circle', color: 'text-[#12bb9c]' }
      case 'blocked':
        return { label: 'Blocked', iconType: 'alert-circle', color: 'text-red-400' }
      case 'cancelled':
        return { label: 'Cancelled', iconType: 'x-circle', color: 'text-muted-foreground' }
      default:
        if (customConfigs[status]) return customConfigs[status]
        return { label: status, iconType: 'circle', color: 'text-muted-foreground' }
    }
  }

  const getPriorityConfig = (priority: Priority) => {
    switch (priority) {
      case 'urgent':
        return { label: 'Urgent', dot: 'bg-red-400', bg: 'bg-red-50 dark:bg-red-500/10', text: 'text-red-500' }
      case 'high':
        return { label: 'High', dot: 'bg-orange-400', bg: 'bg-orange-50 dark:bg-orange-500/10', text: 'text-orange-500' }
      case 'medium':
        return { label: 'Medium', dot: 'bg-blue-400', bg: 'bg-blue-50 dark:bg-blue-500/10', text: 'text-blue-500' }
      case 'low':
        return { label: 'Low', dot: 'bg-[#12bb9c]', bg: 'bg-[#12bb9c]/10 dark:bg-[#12bb9c]/10', text: 'text-[#12bb9c]' }
      default:
        return { label: 'Medium', dot: 'bg-blue-400', bg: 'bg-blue-50 dark:bg-blue-500/10', text: 'text-blue-500' }
    }
  }

  // const filtered = filterStatus === 'all' ? localTasks : localTasks.filter(t => t.status === filterStatus)
  const filtered = filterStatus === 'all'
  ? tasks
  : tasks.filter(t => t.status === filterStatus)

  const groupedByStatus = columns.reduce((acc, col) => {
    acc[col] = filtered.filter(t => t.status === col)
    return acc
  }, {} as Record<string, Task[]>)

  const toggleTask = (id: string) => {
  onTasksChange(
    tasks.map(t =>
      t.id === id
        ? {
            ...t,
            completed: !t.completed,
            status: !t.completed
              ? ('done' as Status)
              : ('todo' as Status),
          }
        : t,
    ),
  )
}

  const handleDelete = (id: string) => {
  onTasksChange(tasks.filter(t => t.id !== id))
}

  const handleEdit = (task: Task) => {
    setEditingId(task.id)
    setNewTask({
      title: task.title,
      description: task.description || '',
      projectId: task.projectId || '',
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate || '',
      tags: task.tags?.join(', ') || '',
      timeLogged: task.timeLogged || 0,
    })
    setIsModalOpen(true)
  }

  const handleSave = () => {
    if (!newTask.title.trim()) return

    const taskPayload = {
      ...newTask,
      tags: newTask.tags ? (typeof newTask.tags === 'string' ? newTask.tags.split(',').map(t => t.trim()) : newTask.tags) : [],
      completed: newTask.status === 'done',
    }

    if (editingId) {
  onTasksChange(
    tasks.map(t =>
      t.id === editingId
        ? { ...t, ...taskPayload } as Task
        : t
    )
  )
} else {
  onTasksChange([
    ...tasks,
    {
      id: Date.now().toString(),
      ...taskPayload,
    } as Task,
  ])
}
    
    setIsModalOpen(false)
    setNewTask(emptyTask)
    setEditingId(null)
  }

  const openAddModal = () => {
    setEditingId(null)
    setNewTask(emptyTask)
    setIsModalOpen(true)
  }

  const handleAddColumn = (name: string, index?: number) => {
    const id = name.toLowerCase().replace(/\s+/g, '-')
    if (!id || columns.includes(id)) return

    setCustomConfigs(prev => ({
      ...prev,
      [id]: { label: name, iconType: 'circle', color: 'text-foreground' }
    }))
    setColumns(prev => {
      const updated = [...prev]
      if (index !== undefined) {
        updated.splice(index, 0, id)
      } else {
        updated.push(id)
      }
      return updated
    })
  }

  const handleDeleteColumn = (id: string) => {
  onTasksChange(
    tasks.map(t =>
      t.status === id
        ? { ...t, status: 'todo' as Status }
        : t
    )
  )

  setColumns(prev => prev.filter(c => c !== id))
}

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDrop = (e: React.DragEvent, targetStatus: string) => {
  e.preventDefault()

  const taskId = e.dataTransfer.getData('taskId')

  if (taskId) {
    onTasksChange(
      tasks.map(t =>
        t.id === taskId
          ? {
              ...t,
              status: targetStatus as Status,
              completed: targetStatus === 'done',
            }
          : t
      )
    )
  }
}

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  if (!isMounted) return <div className="h-full w-full bg-background flex-1" />

  return (
    <div className="flex flex-col h-full relative">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-6 py-3 border-b border-border bg-background/60 backdrop-blur-sm sticky top-0 z-20 overflow-x-auto">
        <div className="flex items-center gap-1 bg-muted/60 rounded-lg p-0.5 shrink-0">
          {['all', ...columns].map(s => {
            const config = getColumnConfig(s)
            return (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={cn(
                  'px-3 py-1 rounded-md text-xs font-medium transition-all whitespace-nowrap',
                  filterStatus === s
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {s === 'all' ? 'All' : config.label}
                {s !== 'all' && (
                  <span className="ml-1.5 text-[10px] text-muted-foreground">
                    {tasks.filter(t => t.status === s).length}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        <div className="ml-auto flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-0.5 bg-muted/60 rounded-lg p-0.5">
            <button
              onClick={() => setViewMode('list')}
              className={cn('p-1.5 rounded-md transition-all', viewMode === 'list' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground')}
              aria-label="List view"
            >
              <LayoutList className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={cn('p-1.5 rounded-md transition-all', viewMode === 'kanban' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground')}
              aria-label="Kanban view"
            >
              <Kanban className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={openAddModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Task
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden flex flex-col relative z-0">
        {viewMode === 'list' ? (
          <ListView 
            tasks={filtered} 
            onToggle={toggleTask} 
            onEdit={handleEdit} 
            onDelete={handleDelete} 
            getColumnConfig={getColumnConfig}
            renderIcon={renderIcon}
            getPriorityConfig={getPriorityConfig}
          />
        ) : (
          <KanbanView 
            columns={columns}
            grouped={groupedByStatus} 
            onToggle={toggleTask} 
            onEdit={handleEdit} 
            onDelete={handleDelete}
            getColumnConfig={getColumnConfig}
            renderIcon={renderIcon}
            getPriorityConfig={getPriorityConfig}
            onDragStart={handleDragStart}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onAddColumn={handleAddColumn}
            onDeleteColumn={handleDeleteColumn}
          />
        )}
      </div>

      {/* Task Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-card border border-border shadow-lg rounded-xl w-full max-w-md overflow-hidden"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <h3 className="text-sm font-semibold">{editingId ? 'Edit Task' : 'Create Task'}</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              <div className="p-4 space-y-4">
                <div>
                  <label className="text-xs font-medium mb-1 block text-muted-foreground">Title *</label>
                  <input
                    type="text"
                    value={newTask.title}
                    onChange={e => setNewTask({ ...newTask, title: e.target.value })}
                    className="w-full text-sm px-3 py-2 bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Task title"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium mb-1 block text-muted-foreground">Status</label>
                    <select
                      value={newTask.status}
                      onChange={e => setNewTask({ ...newTask, status: e.target.value as Status })}
                      className="w-full text-sm px-3 py-2 bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      {columns.map(c => (
                        <option key={c} value={c}>{getColumnConfig(c).label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium mb-1 block text-muted-foreground">Priority</label>
                    <select
                      value={newTask.priority}
                      onChange={e => setNewTask({ ...newTask, priority: e.target.value as Priority })}
                      className="w-full text-sm px-3 py-2 bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      {(['urgent', 'high', 'medium', 'low'] as Priority[]).map(key => (
                        <option key={key} value={key}>{getPriorityConfig(key).label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium mb-1 block text-muted-foreground">Project</label>
                    <select
                        value={newTask.projectId}
                        onChange={e =>
                          setNewTask({
                            ...newTask,
                            projectId: e.target.value,
                          })
                        }
                        className="w-full text-sm px-3 py-2 bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
                      >
                        <option value="">Select a project</option>

                        {projects.map(project => (
                          <option key={project.id} value={project.id}>
                            {project.name}
                          </option>
                        ))}
                      </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium mb-1 block text-muted-foreground">Due Date</label>
                    <input
                      type="date"
                      value={newTask.dueDate}
                      onChange={e => setNewTask({ ...newTask, dueDate: e.target.value })}
                      className="w-full text-sm px-3 py-2 bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium mb-1 block text-muted-foreground">Tags (comma separated)</label>
                  <input
                    type="text"
                    value={newTask.tags}
                    onChange={e => setNewTask({ ...newTask, tags: e.target.value })}
                    className="w-full text-sm px-3 py-2 bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="frontend, bug, ui"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-border bg-muted/20">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={!newTask.title.trim()}
                  className="px-3 py-1.5 text-xs font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  {editingId ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function KanbanView({
  columns,
  grouped,
  onToggle,
  onEdit,
  onDelete,
  getColumnConfig,
  renderIcon,
  getPriorityConfig,
  onDragStart,
  onDrop,
  onDragOver,
  onAddColumn,
  onDeleteColumn
}: {
  columns: string[]
  grouped: Record<string, Task[]>
  onToggle: (id: string) => void
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
  getColumnConfig: (status: string) => { label: string; iconType: string; color: string }
  renderIcon: (iconType: string, className?: string) => React.ReactNode
  getPriorityConfig: (priority: Priority) => { label: string; dot: string; bg: string; text: string }
  onDragStart: (e: React.DragEvent, taskId: string) => void
  onDrop: (e: React.DragEvent, status: string) => void
  onDragOver: (e: React.DragEvent) => void
  onAddColumn: (name: string, index?: number) => void
  onDeleteColumn: (id: string) => void
}) {
  const [addingIndex, setAddingIndex] = useState<number | null>(null)
  const [newColName, setNewColName] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  const handleCreateColumn = () => {
    if (newColName.trim() && addingIndex !== null) {
      onAddColumn(newColName.trim(), addingIndex)
      setNewColName('')
      setAddingIndex(null)
    }
  }

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    const onWheel = (e: WheelEvent) => {
      if (e.shiftKey || e.deltaX !== 0) return

      const columnContent = (e.target as HTMLElement).closest('.kanban-column-content')
      if (columnContent) {
        const { scrollHeight, clientHeight, scrollTop } = columnContent
        const canScrollVertical = scrollHeight > clientHeight
        
        if (canScrollVertical) {
           if (e.deltaY < 0 && scrollTop > 0) return
           if (e.deltaY > 0 && Math.ceil(scrollTop + clientHeight) < scrollHeight) return
        }
      }

      e.preventDefault()
      el.scrollLeft += e.deltaY
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const handleDragOverContainer = (e: React.DragEvent) => {
    onDragOver(e)

    if (!scrollRef.current) return
    const { clientX } = e
    const { left, right } = scrollRef.current.getBoundingClientRect()
    
    const edgeThreshold = 100
    const scrollSpeed = 15

    if (clientX < left + edgeThreshold) {
      scrollRef.current.scrollLeft -= scrollSpeed
    } else if (clientX > right - edgeThreshold) {
      scrollRef.current.scrollLeft += scrollSpeed
    }
  }

  return (
    <div 
      ref={scrollRef}
      onDragOver={handleDragOverContainer}
      className="flex px-6 py-6 overflow-x-auto h-full pb-8 snap-x snap-mandatory sm:snap-none items-start w-full relative"
    >
      <HoverDivider index={0} addingIndex={addingIndex} setAddingIndex={setAddingIndex} newColName={newColName} setNewColName={setNewColName} onSubmit={handleCreateColumn} />

      {columns.map((status, index) => {
        const s = getColumnConfig(status)
        const colTasks = grouped[status] || []

        return (
          <React.Fragment key={status}>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col gap-3 min-w-[85vw] sm:min-w-[300px] w-[85vw] sm:w-[300px] shrink-0 snap-center sm:snap-align-none h-full"
              onDrop={(e) => onDrop(e, status)}
            >
              <div className="flex items-center justify-between px-1 group">
                <div className="flex items-center gap-2">
                  <span className={s.color}>{renderIcon(s.iconType)}</span>
                  <span className="text-sm font-medium text-foreground">{s.label}</span>
                  <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">
                    {colTasks.length}
                  </span>
                </div>
                <button 
                  onClick={() => onDeleteColumn(status)} 
                  className="p-1.5 rounded hover:bg-red-500/10 text-muted-foreground hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                  title="Delete Status"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="kanban-column-content flex flex-col gap-3 min-h-[150px] bg-muted/10 rounded-2xl p-2 border border-transparent hover:border-border/50 transition-colors h-[calc(100%-2rem)] overflow-y-auto">
                {colTasks.map((task, i) => (
                  <KanbanCard 
                    key={task.id} 
                    task={task} 
                    index={i} 
                    onToggle={onToggle} 
                    onEdit={onEdit} 
                    onDelete={onDelete}
                    onDragStart={onDragStart} 
                    getPriorityConfig={getPriorityConfig}
                  />
                ))}
                {colTasks.length === 0 && (
                  <div className="flex items-center justify-center h-20 rounded-xl border-2 border-dashed border-border/50 text-xs text-muted-foreground pointer-events-none">
                    Drop tasks here
                  </div>
                )}
              </div>
            </motion.div>

            <HoverDivider 
              index={index + 1} 
              addingIndex={addingIndex} 
              setAddingIndex={setAddingIndex} 
              newColName={newColName} 
              setNewColName={setNewColName} 
              onSubmit={handleCreateColumn} 
            />
          </React.Fragment>
        )
      })}
    </div>
  )
}

function HoverDivider({ index, addingIndex, setAddingIndex, newColName, setNewColName, onSubmit }: any) {
  const isAdding = addingIndex === index

  return (
    <div className="group relative flex items-center justify-center w-8 shrink-0 h-[80%] mx-2">
      <div className="absolute inset-0 w-full h-full z-0 cursor-crosshair" />
      <div className={cn("w-0.5 h-[60%] rounded-full transition-colors z-0 pointer-events-none", isAdding ? "bg-primary/50" : "bg-transparent group-hover:bg-border")} />
      <button 
        onClick={() => setAddingIndex(index)} 
        className={cn("absolute bg-background border shadow-sm rounded-full p-1 z-10 transition-all hover:scale-110", isAdding ? "opacity-0 pointer-events-none" : "opacity-0 group-hover:opacity-100 border-border text-muted-foreground hover:text-primary hover:border-primary")}
      >
        <Plus className="w-3.5 h-3.5" />
      </button>

      {isAdding && (
        <div className="absolute top-10 left-1/2 -translate-x-1/2 bg-card border border-border shadow-lg rounded-xl p-3 w-56 z-50 animate-in fade-in zoom-in-95">
          <input
            autoFocus
            type="text"
            placeholder="New status name..."
            value={newColName}
            onChange={(e) => setNewColName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSubmit()}
            className="w-full text-sm px-3 py-2 bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary mb-2"
          />
          <div className="flex gap-2 justify-end">
            <button onClick={() => { setAddingIndex(null); setNewColName(''); }} className="p-1.5 text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
            <button onClick={onSubmit} className="p-1.5 bg-primary text-primary-foreground rounded hover:bg-primary/90">
              <Check className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function KanbanCard({ 
  task, 
  index, 
  onToggle,
  onEdit,
  onDelete,
  onDragStart,
  getPriorityConfig
}: { 
  task: Task; 
  index: number; 
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onDragStart: (e: React.DragEvent, taskId: string) => void;
  getPriorityConfig: (priority: Priority) => { label: string; dot: string; bg: string; text: string }
}) {
  const p = getPriorityConfig(task.priority)

  return (
    <motion.div
      draggable
      onDragStart={(e: any) => onDragStart(e, task.id)}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.04, duration: 0.25 }}
      className="bg-card rounded-xl border border-border shadow-card p-4 hover:shadow-card-hover hover:-translate-y-0.5 transition-all group cursor-grab active:cursor-grabbing relative"
    >
      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
         <button onClick={() => onEdit(task)} className="p-1 bg-background/80 backdrop-blur text-muted-foreground hover:text-foreground rounded transition-colors">
          <Edit2 className="w-3 h-3" />
        </button>
        <button onClick={() => onDelete(task.id)} className="p-1 bg-background/80 backdrop-blur text-muted-foreground hover:text-red-500 rounded transition-colors">
          <Trash2 className="w-3 h-3" />
        </button>
      </div>

      <div className="flex items-start gap-2.5 pr-10">
        <button
          onClick={() => onToggle(task.id)}
          className={cn(
            'w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all mt-0.5 shrink-0',
            task.completed ? 'border-transparent bg-[#12bb9c]' : 'border-border group-hover:border-primary',
          )}
        >
          {task.completed && <CheckCircle2 className="w-3 h-3 text-white" />}
        </button>
        <div className="flex-1 min-w-0">
          <p className={cn('text-sm font-medium leading-snug', task.completed && 'line-through text-muted-foreground')}>
            {task.title}
          </p>
          {task.projectId && (
            <p className="text-[11px] text-muted-foreground mt-1">{task.projectId}</p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border">
        <span className={cn('inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium', p.bg, p.text)}>
          <span className={cn('w-1.5 h-1.5 rounded-full', p.dot)} />
          {p.label}
        </span>
        {task.dueDate && (
          <span className="text-[10px] text-muted-foreground ml-auto flex items-center gap-1" suppressHydrationWarning>
            <Clock className="w-3 h-3" />
            {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        )}
      </div>
    </motion.div>
  )
}

function ListView({
  tasks,
  onToggle,
  onEdit,
  onDelete,
  getColumnConfig,
  renderIcon,
  getPriorityConfig
}: {
  tasks: Task[]
  onToggle: (id: string) => void
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
  getColumnConfig: (status: string) => { label: string; iconType: string; color: string }
  renderIcon: (iconType: string, className?: string) => React.ReactNode
  getPriorityConfig: (priority: Priority) => { label: string; dot: string; bg: string; text: string }
}) {
  return (
    <div className="w-full px-6 py-6 h-full overflow-auto">
      <div className="overflow-x-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="min-w-[900px] bg-card rounded-2xl border border-border shadow-card overflow-hidden"
        >
          <div className="grid grid-cols-[48px_minmax(300px,1fr)_160px_120px_120px_80px] gap-4 px-5 py-3 border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
            <div></div>
            <div>Task</div>
            <div>Project</div>
            <div>Due Date</div>
            <div>Priority</div>
            <div className="text-right">Actions</div>
          </div>

          {tasks.length === 0 ? (
            <EmptyState
              message="No tasks found"
              sub="Add a task or change your filter"
            />
          ) : (
            <div className="divide-y divide-border">
              {tasks.map((task, i) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  index={i}
                  onToggle={onToggle}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  getColumnConfig={getColumnConfig}
                  renderIcon={renderIcon}
                  getPriorityConfig={getPriorityConfig}
                />
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}

function TaskRow({ 
  task, 
  index, 
  onToggle, 
  onEdit, 
  onDelete,
  getColumnConfig,
  renderIcon,
  getPriorityConfig
}: { 
  task: Task; 
  index: number; 
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  getColumnConfig: (status: string) => { label: string; iconType: string; color: string }
  renderIcon: (iconType: string, className?: string) => React.ReactNode
  getPriorityConfig: (priority: Priority) => { label: string; dot: string; bg: string; text: string }
}) {
  const s = getColumnConfig(task.status)
  const p = getPriorityConfig(task.priority)

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03, duration: 0.25 }}
      className="grid grid-cols-[48px_minmax(300px,1fr)_160px_120px_120px_80px] gap-4 items-center px-5 py-3.5 hover:bg-muted/20 transition-colors group"
    >
      <button
        onClick={() => onToggle(task.id)}
        className={cn(
          'w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all shrink-0',
          task.completed
      ? 'border-transparent bg-[#12bb9c]'
      : 'border-border group-hover:border-primary',
  )}
>
  {task.completed && (
    <CheckCircle2 className="w-3 h-3 text-white" />
  )}
      </button>

      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className={cn('text-sm font-medium truncate', task.completed && 'line-through text-muted-foreground')}>
            {task.title}
          </span>
          {task.tags?.map(tag => (
            <span key={tag} className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-muted text-[10px] text-muted-foreground shrink-0">
              <Tag className="w-2.5 h-2.5" />{tag}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className={cn('flex items-center gap-1 text-xs', s.color)}>
            {renderIcon(s.iconType)} {s.label}
          </span>
          {task.timeLogged !== undefined && task.timeLogged > 0 && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="w-3 h-3" />
              {task.timeLogged}h
            </span>
          )}
        </div>
      </div>

      <div className="w-full">
        {task.projectId && <span className="text-xs text-muted-foreground truncate block">{task.projectId}</span>}
      </div>

      <div className="w-full">
        {task.dueDate && (
          <span className="text-xs text-muted-foreground" suppressHydrationWarning>
            {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        )}
      </div>

      <div className="w-full">
        <span className={cn('inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-medium', p.bg, p.text)}>
          <span className={cn('w-1.5 h-1.5 rounded-full', p.dot)} />
          {p.label}
        </span>
      </div>

      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={() => onEdit(task)} className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors">
          <Edit2 className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => onDelete(task.id)} className="p-1.5 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-md transition-colors">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  )
}

function EmptyState({
  message,
  sub,
}: {
  message: string
  sub: string
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-12 h-12 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
        <CheckCircle2 className="w-6 h-6 text-muted-foreground" />
      </div>

      <p className="text-sm font-medium text-foreground">
        {message}
      </p>

      <p className="text-xs text-muted-foreground mt-1">
        {sub}
      </p>
    </div>
  )
}
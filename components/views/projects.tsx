'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus,
  Users,
  Calendar,
  CheckSquare,
  MoreHorizontal,
  X,
  Pencil,
  Trash2,
} from 'lucide-react'
import { type Project, type ProjectStatus, type Task } from '@/lib/data'
import { cn } from '@/lib/utils'


const statusConfig: Record<
  ProjectStatus,
  {
    label: string
    color: string
    bg: string
    dot: string
  }
> = {
  active: {
    label: 'Active',
    color: 'text-green-600',
    bg: 'bg-green-50 dark:bg-green-500/10',
    dot: 'bg-green-500',
  },

  paused: {
    label: 'Paused',
    color: 'text-yellow-600',
    bg: 'bg-yellow-50 dark:bg-yellow-500/10',
    dot: 'bg-yellow-500',
  },

  completed: {
    label: 'Completed',
    color: 'text-blue-600',
    bg: 'bg-blue-50 dark:bg-blue-500/10',
    dot: 'bg-blue-500',
  },

  archived: {
    label: 'Archived',
    color: 'text-muted-foreground',
    bg: 'bg-muted',
    dot: 'bg-muted-foreground',
  },
}
const emptyProject = {
  name: '',
  description: '',
  status: 'active' as ProjectStatus,
  color: '#12bb9c',
  members: 1,
  dueDate: '',
}
export function ProjectsView({
  projects,
  tasks,
  onProjectsChange,
  onTasksChange,
}: {
  projects: Project[]
  tasks: Task[]
  onProjectsChange: (projects: Project[]) => void
  onTasksChange: (tasks: Task[]) => void
}) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newProject, setNewProject] = useState(emptyProject)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null)
  const openCreateModal = () => {
  setEditingId(null)
  setNewProject(emptyProject)
  setIsModalOpen(true)
}
const openDeleteModal = (project: Project) => {
  setProjectToDelete(project)
  setIsDeleteModalOpen(true)
}
const handleDeleteProject = () => {
  if (!projectToDelete) return

  const projectId = projectToDelete.id

  // Delete the project
  onProjectsChange(
    projects.filter(project => project.id !== projectId)
  )

  // Unassign tasks from the deleted project
  onTasksChange(
    tasks.map(task =>
      task.projectId === projectId
        ? {
            ...task,
            projectId: '',
          }
        : task
    )
  )

  setIsDeleteModalOpen(false)
  setProjectToDelete(null)
}

const openEditModal = (project: Project) => {
  setEditingId(project.id)

  setNewProject({
    name: project.name,
    description: project.description || '',
    status: project.status,
    color: project.color || '#12bb9c',
    members: project.members || 1,
    dueDate: project.dueDate || '',
  })

  setIsModalOpen(true)
}

const closeModal = () => {
  setIsModalOpen(false)
  setEditingId(null)
  setNewProject(emptyProject)
}
const handleSaveProject = () => {
  if (!newProject.name.trim()) return

  if (editingId) {
    onProjectsChange(
      projects.map(project =>
        project.id === editingId
          ? {
              ...project,
              ...newProject,
              name: newProject.name.trim(),
            }
          : project
      )
    )
  } else {
    const project: Project = {
      id: Date.now().toString(),
      name: newProject.name.trim(),
      description: newProject.description.trim(),
      status: newProject.status,
      color: newProject.color,
      members: newProject.members,
      dueDate: newProject.dueDate,
    }

    onProjectsChange([
      ...projects,
      project,
    ])
  }

  closeModal()
}
// const handleDeleteProject = (projectId: string) => {
//   const project = projects.find(p => p.id === projectId)

//   if (!project) return

//   const confirmed = window.confirm(
//     `Delete "${project.name}"? Tasks assigned to this project will remain, but will no longer belong to a project.`
//   )

//   if (!confirmed) return

//   onProjectsChange(
//     projects.filter(project => project.id !== projectId)
//   )
// }

  const getProjectTasks = (projectId: string) => {
    return tasks.filter(task => task.projectId === projectId)
  }

  const getProjectStats = (projectId: string) => {
    const projectTasks = getProjectTasks(projectId)

    const totalTasks = projectTasks.length

    const completedTasks = projectTasks.filter(
      task => task.status === 'done' || task.completed
    ).length

    const progress =
      totalTasks > 0
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0

    return {
      tasks: projectTasks,
      totalTasks,
      completedTasks,
      progress,
    }
  }

  const activeProjects = projects.filter(
    project => project.status === 'active'
  )

  const otherProjects = projects.filter(
    project => project.status !== 'active'
  )

  /*
   * Global task statistics
   */
  const totalTasks = tasks.length

  const completedTasks = tasks.filter(
    task => task.status === 'done' || task.completed
  ).length

  const averageProgress =
    projects.length > 0
      ? Math.round(
          projects.reduce(
            (total, project) =>
              total + getProjectStats(project.id).progress,
            0
          ) / projects.length
        )
      : 0

  return (
    <div className="p-5 md:p-6 space-y-6">

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-foreground">
            Projects
          </h1>

          <p className="text-sm text-muted-foreground mt-1">
            Manage your projects and track their progress.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          New Project
        </button>
      </div>

      {/* Header Stats */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        <MiniStat
          label="Projects"
          value={projects.length.toString()}
        />

        <MiniStat
          label="Tasks"
          value={`${completedTasks}/${totalTasks}`}
        />

        <MiniStat
          label="Active"
          value={activeProjects.length.toString()}
        />

        <MiniStat
          label="Avg Progress"
          value={`${averageProgress}%`}
          accent
        />
      </motion.div>

      {/* Active Projects */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-foreground">
            Active Projects
          </h2>
        </div>

        {activeProjects.length === 0 ? (
          <EmptyProjectsState
            message="No active projects"
            sub="Create a project to get started"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {activeProjects.map((project, i) => (
              <ProjectCard
                key={project.id}
                project={project}
                tasks={getProjectTasks(project.id)}
                stats={getProjectStats(project.id)}
                index={i}
                onEdit={openEditModal}
                onDelete={openDeleteModal}
                // onDelete={handleDeleteProject}
              />
            ))}
          </div>
        )}
      </div>

      {/* Other Projects */}
      {otherProjects.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-foreground mb-4">
            Other Projects
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {otherProjects.map((project, i) => (
              <ProjectCard
                key={project.id}
                project={project}
                tasks={getProjectTasks(project.id)}
                stats={getProjectStats(project.id)}
                index={i}
                onEdit={openEditModal}
                onDelete={openDeleteModal}
                // onDelete={handleDeleteProject}
              />
            ))}
          </div>
        </div>
      )}
    <AnimatePresence>
  {isModalOpen && (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
      onClick={closeModal}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-md bg-card border border-border rounded-xl shadow-lg overflow-hidden"
      >

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">
            {editingId ? 'Edit Project' : 'Create Project'}
          </h2>

          <button
            onClick={closeModal}
            className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <div className="p-4 space-y-4">

          {/* Name */}
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1.5">
              Project Name *
            </label>

            <input
              type="text"
              value={newProject.name}
              onChange={e =>
                setNewProject({
                  ...newProject,
                  name: e.target.value,
                })
              }
              placeholder="e.g. Website Redesign"
              className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1.5">
              Description
            </label>

            <textarea
              value={newProject.description}
              onChange={e =>
                setNewProject({
                  ...newProject,
                  description: e.target.value,
                })
              }
              placeholder="What is this project about?"
              rows={3}
              className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md outline-none focus:ring-1 focus:ring-primary resize-none"
            />
          </div>

          {/* Status + Members */}
          <div className="grid grid-cols-2 gap-4">

            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1.5">
                Status
              </label>

              <select
                value={newProject.status}
                onChange={e =>
                  setNewProject({
                    ...newProject,
                    status: e.target.value as ProjectStatus,
                  })
                }
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="completed">Completed</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1.5">
                Members
              </label>

              <input
                type="number"
                min={1}
                value={newProject.members}
                onChange={e =>
                  setNewProject({
                    ...newProject,
                    members: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

          </div>

          {/* Due Date */}
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1.5">
              Due Date
            </label>

            <input
              type="date"
              value={newProject.dueDate}
              onChange={e =>
                setNewProject({
                  ...newProject,
                  dueDate: e.target.value,
                })
              }
              className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Color */}
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1.5">
              Project Color
            </label>

            <div className="flex items-center gap-3">

              <input
                type="color"
                value={newProject.color}
                onChange={e =>
                  setNewProject({
                    ...newProject,
                    color: e.target.value,
                  })
                }
                className="w-10 h-10 rounded-md border border-border cursor-pointer bg-transparent"
              />

              <span className="text-xs text-muted-foreground">
                Choose a color for the project
              </span>

            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-border bg-muted/20">

          <button
            onClick={closeModal}
            className="px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            Cancel
          </button>

          <button
            onClick={handleSaveProject}
            disabled={!newProject.name.trim()}
            className="px-3 py-1.5 text-xs font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50"
          >
            {editingId ? 'Save Changes' : 'Create Project'}
          </button>

        </div>

      </motion.div>
    </motion.div>
  )}
</AnimatePresence>
<AnimatePresence>
  {isDeleteModalOpen && projectToDelete && (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
      onClick={() => {
        setIsDeleteModalOpen(false)
        setProjectToDelete(null)
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-sm bg-card border border-border rounded-xl shadow-lg overflow-hidden"
      >
        <div className="p-5">
          <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
            <Trash2 className="w-5 h-5 text-red-500" />
          </div>

          <h2 className="text-sm font-semibold text-foreground">
            Delete project?
          </h2>

          <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
            Are you sure you want to delete{' '}
            <span className="font-medium text-foreground">
              "{projectToDelete.name}"
            </span>
            ?
          </p>

          <p className="text-xs text-muted-foreground mt-2">
            Tasks assigned to this project will remain, but they will become
            unassigned.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-border bg-muted/20">
          <button
            onClick={() => {
              setIsDeleteModalOpen(false)
              setProjectToDelete(null)
            }}
            className="px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            Cancel
          </button>

          <button
            onClick={handleDeleteProject}
            className="px-3 py-1.5 text-xs font-medium bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
          >
            Delete Project
          </button>
        </div>
      </motion.div>
    </motion.div>
  )}
</AnimatePresence>
    </div>
  )
  
}


/* =========================================================
   PROJECT CARD
========================================================= */

function ProjectCard({
  project,
  tasks,
  stats,
  index,
  muted,
  onEdit,
  onDelete,
}: {
  project: Project
  tasks: Task[]
  stats: {
    totalTasks: number
    completedTasks: number
    progress: number
  }
  index: number
  muted?: boolean
  onEdit: (project: Project) => void
  onDelete: (project: Project) => void
}) {
  const status = statusConfig[project.status]
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: index * 0.06,
        duration: 0.3,
        ease: 'easeOut',
      }}
      className={cn(
        'bg-card rounded-2xl border border-border shadow-card p-5 hover:shadow-card-hover hover:-translate-y-0.5 transition-all group',
        muted && 'opacity-70 hover:opacity-100',
      )}
    >

      {/* Top Row */}
      <div className="flex items-start justify-between gap-3 mb-4">

        <div className="flex items-center gap-3 min-w-0">

          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold shrink-0"
            style={{ background: project.color }}
          >
            {project.name?.[0]?.toUpperCase()}
          </div>

          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-foreground truncate">
              {project.name}
            </h3>

            <span
              className={cn(
                'inline-flex items-center gap-1 text-[11px] font-medium mt-0.5',
                status.color
              )}
            >
              <span
                className={cn(
                  'w-1.5 h-1.5 rounded-full',
                  status.dot
                )}
              />

              {status.label}
            </span>
          </div>
        </div>

        {/* Project actions - we'll connect these in Step 3C */}
        <div className="relative">
  <button
    onClick={() => setMenuOpen(prev => !prev)}
    className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors opacity-0 group-hover:opacity-100"
    title="Project actions"
  >
    <MoreHorizontal className="w-4 h-4" />
  </button>

  <AnimatePresence>
    {menuOpen && (
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: -4 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: -4 }}
        className="absolute right-0 top-8 z-20 w-40 bg-card border border-border rounded-lg shadow-lg p-1"
      >
        <button
          onClick={() => {
            setMenuOpen(false)
            onEdit(project)
          }}
          className="w-full flex items-center gap-2 px-2.5 py-2 text-xs text-foreground rounded-md hover:bg-muted transition-colors"
        >
          <Pencil className="w-3.5 h-3.5" />
          Edit
        </button>

        <button
          onClick={() => {
            setMenuOpen(false)
            onDelete(project)
          }}
          className="w-full flex items-center gap-2 px-2.5 py-2 text-xs text-red-500 rounded-md hover:bg-red-500/10 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Delete
        </button>
      </motion.div>
    )}
  </AnimatePresence>
</div>

      </div>

      {/* Description */}
      {project.description && (
        <p className="text-xs text-muted-foreground mb-4 leading-relaxed line-clamp-2">
          {project.description}
        </p>
      )}

      {/* Progress */}
      <div className="mb-4">

        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-muted-foreground">
            Progress
          </span>

          <span className="text-xs font-semibold text-foreground">
            {stats.progress}%
          </span>
        </div>

        <div className="h-1.5 bg-muted rounded-full overflow-hidden">

          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${stats.progress}%` }}
            transition={{
              delay: 0.2 + index * 0.06,
              duration: 0.8,
              ease: 'easeOut',
            }}
            className="h-full rounded-full"
            style={{ background: project.color }}
          />

        </div>
      </div>

      {/* Meta */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground">

        <span className="flex items-center gap-1.5">
          <CheckSquare className="w-3.5 h-3.5" />
          {stats.completedTasks}/{stats.totalTasks}
        </span>

        {project.members && (
          <span className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            {project.members}
          </span>
        )}

        {project.dueDate && (
          <span className="flex items-center gap-1.5 ml-auto">
            <Calendar className="w-3.5 h-3.5" />

            <span suppressHydrationWarning>
              {new Date(project.dueDate).toLocaleDateString(
                'en-US',
                {
                  month: 'short',
                  day: 'numeric',
                }
              )}
            </span>
          </span>
        )}

      </div>

      {/* Task preview */}
      {tasks.length > 0 && (
        <div className="mt-4 pt-4 border-t border-border">

          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-medium text-muted-foreground">
              Tasks
            </span>

            <span className="text-[10px] text-muted-foreground">
              {tasks.length} total
            </span>
          </div>

          <div className="space-y-1.5">

            {tasks.slice(0, 3).map(task => (
              <div
                key={task.id}
                className="flex items-center gap-2 min-w-0"
              >
                <span
                  className={cn(
                    'w-1.5 h-1.5 rounded-full shrink-0',
                    task.status === 'done'
                      ? 'bg-[#12bb9c]'
                      : 'bg-muted-foreground'
                  )}
                />

                <span
                  className={cn(
                    'text-[11px] truncate',
                    task.completed &&
                      'line-through text-muted-foreground'
                  )}
                >
                  {task.title}
                </span>
              </div>
            ))}

            {tasks.length > 3 && (
              <p className="text-[10px] text-muted-foreground pt-1">
                +{tasks.length - 3} more tasks
              </p>
            )}

          </div>
        </div>
      )}

      {/* No Tasks */}
      {tasks.length === 0 && (
        <div className="mt-4 pt-4 border-t border-border">
          <p className="text-[11px] text-muted-foreground">
            No tasks assigned to this project.
          </p>
        </div>
      )}

    </motion.div>
  )
}


/* =========================================================
   MINI STAT
========================================================= */

function MiniStat({
  label,
  value,
  accent,
}: {
  label: string
  value: string
  accent?: boolean
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-xl border border-border shadow-card px-4 py-3"
    >
      <span className="text-xs text-muted-foreground">
        {label}
      </span>

      <p
        className={cn(
          'text-xl font-semibold mt-1',
          accent
            ? 'text-primary'
            : 'text-foreground'
        )}
      >
        {value}
      </p>
    </motion.div>
  )
}


/* =========================================================
   EMPTY STATE
========================================================= */

function EmptyProjectsState({
  message,
  sub,
}: {
  message: string
  sub: string
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center bg-card rounded-2xl border border-border">
      <div className="w-12 h-12 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
        {/* <TrendingUp className="w-6 h-6 text-muted-foreground" /> */}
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
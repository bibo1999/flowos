export type Priority = 'urgent' | 'high' | 'medium' | 'low'
export type Status = 'todo' | 'in-progress' | 'done' | 'cancelled' | 'blocked'
export type ProjectStatus = 'active' | 'paused' | 'completed' | 'archived'

export interface Task {
  id: string
  title: string
  description?: string
  status: Status
  priority: Priority
  projectId?: string
  dueDate?: string
  tags?: string[]
  timeEstimate?: number
  timeLogged?: number
  completed: boolean
}

export interface Project {
  id: string
  name: string
  description?: string
  status: ProjectStatus
  color: string
  progress: number
  tasks: number
  completedTasks: number
  dueDate?: string
  members?: number
}

export interface Goal {
  id: string
  title: string
  description?: string
  progress: number
  target: number
  unit: string
  dueDate: string
  status: 'on-track' | 'at-risk' | 'behind' | 'completed'
  color: string
}

export interface Habit {
  id: string
  name: string
  description?: string
  streak: number
  completedToday: boolean
  frequency: 'daily' | 'weekly'
  color: string
  completions: boolean[]
}

export interface Note {
  id: string
  title: string
  content: string
  tags?: string[]
  updatedAt: string
  pinned?: boolean
  color?: string
}

export interface Meeting {
  id: string
  title: string
  description?: string
  startTime: string
  endTime: string
  attendees: string[]
  status: 'upcoming' | 'live' | 'completed'
  type: 'meeting' | 'call' | 'interview' | 'review'
}

export interface TimeEntry {
  id: string
  task: string
  project: string
  duration: number
  date: string
  billable: boolean
}

// ─── Mock Data ───────────────────────────────────────────────────────────────

export const tasks: Task[] = [
  {
  id: 't1',
  title: 'Design the new onboarding flow',
  description: 'Revamp the user onboarding experience to improve activation rate',
  status: 'in-progress',
  priority: 'high',
  projectId: 'p1',
  dueDate: '2026-08-10',
  tags: ['design', 'ux'],
  timeEstimate: 8,
  timeLogged: 3,
  completed: false,
},
  {
    id: 't2',
    title: 'Set up CI/CD pipeline',
    description: 'Configure GitHub Actions for automated testing and deployment',
    status: 'todo',
    priority: 'urgent',
    projectId: 'p2',
    dueDate: '2026-08-07',
    tags: ['devops'],
    timeEstimate: 4,
    timeLogged: 0,
    completed: false,
  },
  {
    id: 't3',
    title: 'Write Q3 product brief',
    description: 'Document product vision and roadmap for Q3',
    status: 'done',
    priority: 'medium',
    projectId: 'p3',
    dueDate: '2026-08-01',
    tags: ['writing', 'product'],
    timeEstimate: 3,
    timeLogged: 2.5,
    completed: true,
  },
  {
    id: 't4',
    title: 'Integrate Stripe billing',
    description: 'Add subscription management and billing portal',
    status: 'in-progress',
    priority: 'high',
    projectId: 'p2',
    dueDate: '2026-08-15',
    tags: ['backend', 'payments'],
    timeEstimate: 12,
    timeLogged: 5,
    completed: false,
  },
  {
    id: 't5',
    title: 'User interviews — week 32',
    description: 'Conduct 5 user interviews for the new analytics feature',
    status: 'todo',
    priority: 'medium',
    projectId: 'p1',
    dueDate: '2026-08-12',
    tags: ['research'],
    timeEstimate: 6,
    timeLogged: 0,
    completed: false,
  },
  {
    id: 't6',
    title: 'Optimize database queries',
    description: 'Profile and optimize slow queries in the main dashboard',
    status: 'blocked',
    priority: 'high',
    projectId: 'p2',
    dueDate: '2026-08-09',
    tags: ['backend', 'performance'],
    timeEstimate: 5,
    timeLogged: 1,
    completed: false,
  },
  {
    id: 't7',
    title: 'Create component library docs',
    description: 'Document all shared components with Storybook',
    status: 'todo',
    priority: 'low',
    projectId: 'p1',
    dueDate: '2026-08-20',
    tags: ['docs', 'frontend'],
    timeEstimate: 10,
    timeLogged: 0,
    completed: false,
  },
  {
    id: 't8',
    title: 'Update privacy policy',
    description: 'Review and update privacy policy to comply with latest regulations',
    status: 'done',
    priority: 'urgent',
    projectId: 'p4',
    dueDate: '2026-07-28',
    tags: ['legal'],
    timeEstimate: 2,
    timeLogged: 2,
    completed: true,
  },
]

export const projects: Project[] = [
  {
    id: 'p1',
    name: 'Product Redesign',
    description: 'Complete overhaul of the product UI and UX',
    status: 'active',
    color: 'oklch(0.65 0.2 264)',
    progress: 42,
    tasks: 24,
    completedTasks: 10,
    dueDate: '2026-09-30',
    members: 5,
  },
  {
    id: 'p2',
    name: 'Infrastructure',
    description: 'Scalability and reliability improvements',
    status: 'active',
    color: 'oklch(0.62 0.16 220)',
    progress: 67,
    tasks: 18,
    completedTasks: 12,
    dueDate: '2026-08-31',
    members: 3,
  },
  {
    id: 'p3',
    name: 'Strategy',
    description: 'Q3/Q4 product strategy and planning',
    status: 'active',
    color: 'oklch(0.72 0.14 140)',
    progress: 80,
    tasks: 10,
    completedTasks: 8,
    dueDate: '2026-08-15',
    members: 4,
  },
  {
    id: 'p4',
    name: 'Legal',
    description: 'Compliance and legal documentation',
    status: 'completed',
    color: 'oklch(0.68 0.18 30)',
    progress: 100,
    tasks: 6,
    completedTasks: 6,
    dueDate: '2026-07-31',
    members: 2,
  },
  {
    id: 'p5',
    name: 'Mobile App',
    description: 'iOS and Android companion app',
    status: 'paused',
    color: 'oklch(0.7 0.15 300)',
    progress: 28,
    tasks: 32,
    completedTasks: 9,
    dueDate: '2026-12-01',
    members: 6,
  },
]

export const goals: Goal[] = [
  {
    id: 'g1',
    title: 'Reach $50k MRR',
    description: 'Hit monthly recurring revenue milestone',
    progress: 34200,
    target: 50000,
    unit: '$',
    dueDate: '2026-12-31',
    status: 'on-track',
    color: 'oklch(0.65 0.2 264)',
  },
  {
    id: 'g2',
    title: 'Ship 10 major features',
    description: 'Product roadmap delivery target for the year',
    progress: 6,
    target: 10,
    unit: 'features',
    dueDate: '2026-12-31',
    status: 'on-track',
    color: 'oklch(0.72 0.14 140)',
  },
  {
    id: 'g3',
    title: '1,000 active users',
    description: 'Monthly active user growth target',
    progress: 842,
    target: 1000,
    unit: 'users',
    dueDate: '2026-10-31',
    status: 'on-track',
    color: 'oklch(0.62 0.16 220)',
  },
  {
    id: 'g4',
    title: 'NPS score 70+',
    description: 'Customer satisfaction benchmark',
    progress: 58,
    target: 70,
    unit: 'NPS',
    dueDate: '2026-09-30',
    status: 'at-risk',
    color: 'oklch(0.68 0.18 30)',
  },
]

export const habits: Habit[] = [
  {
    id: 'h1',
    name: 'Deep Work Block',
    description: '2 hours of uninterrupted focus time',
    streak: 14,
    completedToday: true,
    frequency: 'daily',
    color: 'oklch(0.65 0.2 264)',
    completions: [true, true, false, true, true, true, false, true, true, true, true, true, true, true, false, false, true, true, true, true, true, true, true, true, false, true, true, false, true, true],
  },
  {
    id: 'h2',
    name: 'Morning Review',
    description: 'Review and plan the day ahead',
    streak: 21,
    completedToday: true,
    frequency: 'daily',
    color: 'oklch(0.72 0.14 140)',
    completions: [true, true, true, true, true, true, false, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, false, true, true, true, true, true],
  },
  {
    id: 'h3',
    name: 'Exercise',
    description: '30 minutes of physical activity',
    streak: 5,
    completedToday: false,
    frequency: 'daily',
    color: 'oklch(0.68 0.18 30)',
    completions: [false, true, true, false, true, true, false, false, true, false, true, true, false, true, false, false, false, true, true, true, false, true, true, false, false, true, true, false, false, false],
  },
  {
    id: 'h4',
    name: 'Read 30 min',
    description: 'Non-fiction or industry reading',
    streak: 9,
    completedToday: true,
    frequency: 'daily',
    color: 'oklch(0.7 0.15 300)',
    completions: [true, false, true, true, true, false, true, true, true, true, false, true, true, true, false, true, true, true, true, false, true, true, true, true, true, false, true, true, true, false],
  },
]

export const notes: Note[] = [
  {
    id: 'n1',
    title: 'Q3 Product Vision',
    content: 'Key themes for Q3: performance, collaboration, and AI integration. Focus on reducing time-to-value for new users.',
    tags: ['product', 'strategy'],
    updatedAt: '2026-08-02T14:30:00Z',
    pinned: true,
  },
  {
    id: 'n2',
    title: 'User Research Findings',
    content: 'Pain points: navigation complexity, missing bulk actions, slow load times. Top requests: better search, calendar sync, mobile app.',
    tags: ['research', 'ux'],
    updatedAt: '2026-08-01T09:15:00Z',
    pinned: true,
  },
  {
    id: 'n3',
    title: 'Meeting notes — investor call',
    content: 'Strong interest in enterprise tier. Need to show traction in SMB market first. Follow up on Series A timeline.',
    tags: ['meetings', 'investors'],
    updatedAt: '2026-07-31T16:00:00Z',
  },
  {
    id: 'n4',
    title: 'Tech debt backlog',
    content: 'Authentication refactor, query optimization, component library migration, legacy API cleanup.',
    tags: ['engineering', 'tech-debt'],
    updatedAt: '2026-07-29T11:00:00Z',
  },
  {
    id: 'n5',
    title: 'Competitive analysis notes',
    content: 'Linear excels at speed. Notion at flexibility. ClickUp at breadth. Our differentiation: AI-first, beautiful UX, unified OS.',
    tags: ['product', 'competition'],
    updatedAt: '2026-07-28T13:45:00Z',
  },
]

export const meetings: Meeting[] = [
  {
    id: 'm1',
    title: 'Weekly Product Sync',
    description: 'Review sprint progress and prioritize next week',
    startTime: '2026-08-03T10:00:00Z',
    endTime: '2026-08-03T11:00:00Z',
    attendees: ['Alex Chen', 'Sara Kim', 'Marcus Lee'],
    status: 'upcoming',
    type: 'meeting',
  },
  {
    id: 'm2',
    title: 'Design Review — Onboarding',
    description: 'Review new onboarding flow designs with the team',
    startTime: '2026-08-03T14:00:00Z',
    endTime: '2026-08-03T15:00:00Z',
    attendees: ['Sara Kim', 'Jordan Park'],
    status: 'upcoming',
    type: 'review',
  },
  {
    id: 'm3',
    title: '1:1 with CEO',
    startTime: '2026-08-04T09:00:00Z',
    endTime: '2026-08-04T09:30:00Z',
    attendees: ['David Wu'],
    status: 'upcoming',
    type: 'meeting',
  },
  {
    id: 'm4',
    title: 'Investor Update Call',
    description: 'Monthly update with Sequoia team',
    startTime: '2026-08-04T15:00:00Z',
    endTime: '2026-08-04T16:00:00Z',
    attendees: ['Michael Torres', 'Ana Silva'],
    status: 'upcoming',
    type: 'call',
  },
]

export const timeEntries: TimeEntry[] = [
  { id: 'te1', task: 'Design the new onboarding flow', project: 'Product Redesign', duration: 180, date: '2026-08-03', billable: true },
  { id: 'te2', task: 'Set up CI/CD pipeline', project: 'Infrastructure', duration: 90, date: '2026-08-03', billable: false },
  { id: 'te3', task: 'Write Q3 product brief', project: 'Strategy', duration: 150, date: '2026-08-02', billable: true },
  { id: 'te4', task: 'Integrate Stripe billing', project: 'Infrastructure', duration: 240, date: '2026-08-02', billable: true },
  { id: 'te5', task: 'User interviews — week 32', project: 'Product Redesign', duration: 120, date: '2026-08-01', billable: true },
]

export const weeklyActivity = [
  { day: 'Mon', tasks: 8, hours: 6.5 },
  { day: 'Tue', tasks: 12, hours: 7.2 },
  { day: 'Wed', tasks: 6, hours: 5.8 },
  { day: 'Thu', tasks: 14, hours: 8.1 },
  { day: 'Fri', tasks: 9, hours: 6.9 },
  { day: 'Sat', tasks: 3, hours: 2.5 },
  { day: 'Sun', tasks: 1, hours: 1.2 },
]

export const monthlyActivity = [
  { week: 'Wk 28', completed: 34, created: 41 },
  { week: 'Wk 29', completed: 42, created: 38 },
  { week: 'Wk 30', completed: 38, created: 45 },
  { week: 'Wk 31', completed: 51, created: 47 },
]

export const priorityColors: Record<Priority, string> = {
  urgent: 'oklch(0.7 0.19 22.2)',
  high: 'oklch(0.75 0.18 50)',
  medium: 'oklch(0.7 0.15 200)',
  low: 'oklch(0.65 0.1 140)',
}

export const statusColors: Record<Status, string> = {
  todo: 'oklch(0.58 0.01 264)',
  'in-progress': 'oklch(0.65 0.2 264)',
  done: 'oklch(0.65 0.15 140)',
  cancelled: 'oklch(0.58 0.01 264)',
  blocked: 'oklch(0.7 0.19 22.2)',
}

import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronDown,
  CircleHelp,
  Clock3,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  LockKeyhole,
  MoreHorizontal,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react'
import {
  BrowserRouter,
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useNavigate,
  useLocation,
  useParams,
  useSearchParams,
} from 'react-router-dom'
import './App.css'

const STORAGE_KEY = 'taskflow.tasks.v1'
const DEFAULT_DUE_DATE = '2026-08-28'
const STATUSES = ['Raised', 'Pending', 'Closed']
const PRIORITIES = ['High', 'Medium', 'Low']
const CATEGORIES = ['Academic', 'Personal']
const TODAY_LABEL = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
}).format(new Date()).toUpperCase()

const startingTasks = [
  {
    id: 'task-01',
    title: 'Finish the research proposal',
    description: 'Bring the literature review and research questions together for the first draft.',
    priority: 'High',
    category: 'Academic',
    raisedAt: '2026-12-11T09:30:00.000Z',
    dueDate: '2026-12-18',
    status: 'Pending',
  },
  {
    id: 'task-02',
    title: 'Plan next week’s study sessions',
    description: 'Block out focused revision time for each subject before the week gets busy.',
    priority: 'Medium',
    category: 'Academic',
    raisedAt: '2026-12-10T14:15:00.000Z',
    dueDate: '2026-12-16',
    status: 'Raised',
  },
  {
    id: 'task-03',
    title: 'Book a dentist appointment',
    description: 'Call the clinic and schedule a routine check-up.',
    priority: 'Low',
    category: 'Personal',
    raisedAt: '2026-12-09T08:00:00.000Z',
    dueDate: '2026-12-22',
    status: 'Raised',
  },
  {
    id: 'task-04',
    title: 'Submit the statistics assignment',
    description: 'Proofread the final answers and upload the completed assignment.',
    priority: 'High',
    category: 'Academic',
    raisedAt: '2026-12-06T11:45:00.000Z',
    dueDate: '2026-12-12',
    status: 'Closed',
  },
]

const TaskContext = createContext(null)

function readTasks() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === null) return { tasks: startingTasks, error: '' }

    const tasks = JSON.parse(saved)
    if (!Array.isArray(tasks)) {
      throw new Error('Saved task data must be a list.')
    }

    return { tasks, error: '' }
  } catch (error) {
    console.error('Unable to load saved tasks:', error)
    return { tasks: [], error: 'Saved tasks could not be loaded. You can still add new tasks.' }
  }
}

function TaskProvider({ children }) {
  const [savedState] = useState(readTasks)
  const [tasks, setTasks] = useState(savedState.tasks)
  const [storageError, setStorageError] = useState(savedState.error)
  const [accessEnabled, setAccessEnabled] = useState(true)

  const updateTasks = useCallback((nextTasksOrUpdater) => {
    const nextTasks = typeof nextTasksOrUpdater === 'function'
      ? nextTasksOrUpdater(tasks)
      : nextTasksOrUpdater
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTasks))
      setStorageError('')
    } catch (error) {
      console.error('Unable to save tasks:', error)
      setStorageError('Changes could not be saved to this browser. Check your storage settings.')
    }
    setTasks(nextTasks)
  }, [tasks])

  const value = useMemo(
    () => ({ tasks, setTasks: updateTasks, storageError, accessEnabled, setAccessEnabled }),
    [tasks, updateTasks, storageError, accessEnabled],
  )

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>
}

function useTaskContext() {
  const context = useContext(TaskContext)
  if (!context) throw new Error('Task components must be rendered inside TaskProvider.')
  return context
}

function formatDate(value, options = { month: 'short', day: 'numeric', year: 'numeric' }) {
  if (!value) return 'No date'
  const date = new Date(`${value.slice(0, 10)}T12:00:00`)
  return Number.isNaN(date.getTime()) ? 'Invalid date' : date.toLocaleDateString('en-US', options)
}

function formatRaisedAt(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Unknown'
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function pageTitle(pathname) {
  if (pathname === '/dashboard') return 'Dashboard'
  if (pathname === '/tasks') return 'All tasks'
  if (pathname === '/add-task') return 'New task'
  if (pathname === '/completed') return 'Completed tasks'
  return 'Task details'
}

function AppLayout() {
  const { storageError, accessEnabled, setAccessEnabled } = useTaskContext()
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [globalQuery, setGlobalQuery] = useState(searchParams.get('q') || '')

  const locationTitle = pageTitle(location.pathname)

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" to="/dashboard" aria-label="Taskflow home">
          <span className="brand-mark"><CheckCheck size={19} strokeWidth={2.5} /></span>
          <span>task<span className="brand-light">flow</span></span>
        </Link>

        <div className="workspace-switcher">
          <span className="workspace-avatar">S</span>
          <span className="workspace-copy"><strong>Student workspace</strong><small>Personal space</small></span>
          <ChevronDown size={16} className="muted-icon" />
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav className="primary-nav" aria-label="Main navigation">
          <NavLink to="/dashboard" aria-label="Dashboard" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <LayoutDashboard size={18} /><span>Dashboard</span>
          </NavLink>
          <NavLink to="/tasks" aria-label="All tasks" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <ListTodo size={18} /><span>All tasks</span>
          </NavLink>
          <NavLink to="/completed" aria-label="Completed tasks" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <Check size={18} /><span>Completed</span>
          </NavLink>
        </nav>

        <div className="nav-label nav-label-spaced">QUICK ACTION</div>
        <NavLink to="/add-task" className="new-task-link">
          <span className="plus-small"><Plus size={15} /></span> Create a task
        </NavLink>

        <div className="sidebar-bottom">
          <div className="access-card">
            <div className="access-card-heading">
              <span className={`access-indicator${accessEnabled ? ' enabled' : ''}`} />
              <span>Demo access</span>
              <span className="access-state">{accessEnabled ? 'ON' : 'OFF'}</span>
            </div>
            <p>Toggle access to test the protected Completed page.</p>
            <button
              type="button"
              className={`switch${accessEnabled ? ' on' : ''}`}
              role="switch"
              aria-checked={accessEnabled}
              aria-label="Toggle demo access for protected route"
              onClick={() => setAccessEnabled((enabled) => !enabled)}
            >
              <span />
            </button>
          </div>
          <button
            type="button"
            className="mobile-access-toggle"
            role="switch"
            aria-checked={accessEnabled}
            aria-label="Toggle demo access for protected route"
            title="Toggle demo access"
            onClick={() => setAccessEnabled((enabled) => !enabled)}
          ><ShieldCheck size={17} /></button>
          <div className="profile-row">
            <span className="profile-avatar">JD</span>
            <span className="profile-copy"><strong>Jamie Doe</strong><small>Free plan</small></span>
            <MoreHorizontal size={19} className="muted-icon" />
          </div>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>{locationTitle}</strong></div>
          <div className="topbar-actions">
            <form className="global-search" role="search" onSubmit={(event) => {
              event.preventDefault()
              const query = globalQuery.trim()
              navigate(query ? `/tasks?q=${encodeURIComponent(query)}` : '/tasks')
            }}>
              <Search size={16} />
              <input
                aria-label="Search tasks"
                placeholder="Search tasks..."
                value={globalQuery}
                onChange={(event) => setGlobalQuery(event.target.value)}
              />
              <kbd>⌘ K</kbd>
            </form>
            <Link to="/add-task" className="button button-primary topbar-create"><Plus size={16} /> New task</Link>
          </div>
        </header>
        {storageError && <div className="storage-alert" role="alert">{storageError}</div>}
        <main className="page-content">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/add-task" element={<TaskFormPage />} />
            <Route path="/tasks/:id" element={<TaskDetailsPage />} />
            <Route
              path="/completed"
              element={
                <ProtectedRoute>
                  <CompletedPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <footer className="app-footer"><span>© 2026 Taskflow</span><span><CircleHelp size={14} /> Made for a more focused day</span></footer>
      </div>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <TaskProvider>
        <AppLayout />
      </TaskProvider>
    </BrowserRouter>
  )
}

function ProtectedRoute({ children }) {
  const { accessEnabled } = useTaskContext()
  if (!accessEnabled) {
    return (
      <section className="locked-state">
        <span className="locked-icon"><LockKeyhole size={25} /></span>
        <span className="eyebrow">PROTECTED ROUTE</span>
        <h1>Access is turned off</h1>
        <p>This page is wrapped in a basic protected route. Turn on Demo access in the sidebar to view your completed tasks.</p>
        <Link to="/dashboard" className="button button-primary"><ArrowRight size={16} /> Back to dashboard</Link>
      </section>
    )
  }
  return children
}

function PageIntro({ eyebrow, title, description, action }) {
  return (
    <div className="page-intro">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  )
}

function DashboardPage() {
  const { tasks, setTasks } = useTaskContext()
  const counts = {
    total: tasks.length,
    raised: tasks.filter((task) => task.status === 'Raised').length,
    pending: tasks.filter((task) => task.status === 'Pending').length,
    closed: tasks.filter((task) => task.status === 'Closed').length,
    high: tasks.filter((task) => task.priority === 'High').length,
    openHigh: tasks.filter((task) => task.priority === 'High' && task.status !== 'Closed').length,
  }
  const cards = [
    { label: 'Total tasks', count: counts.total, Icon: ListTodo, tone: 'blue', href: '/tasks' },
    { label: 'Raised', count: counts.raised, Icon: Sparkles, tone: 'violet', href: '/tasks?status=Raised' },
    { label: 'Pending', count: counts.pending, Icon: Clock3, tone: 'amber', href: '/tasks?status=Pending' },
    { label: 'Closed', count: counts.closed, Icon: Check, tone: 'green', href: '/completed' },
    { label: 'High priority', count: counts.high, Icon: ArrowUp, tone: 'violet', href: '/tasks?priority=High' },
  ]
  const recentTasks = [...tasks].sort((a, b) => new Date(b.raisedAt) - new Date(a.raisedAt)).slice(0, 4)

  return (
    <>
      <PageIntro
        eyebrow={TODAY_LABEL}
        title="Your work, in focus."
        description="A little progress each day adds up to big results."
        action={<Link to="/add-task" className="button button-primary"><Plus size={16} /> Add a task</Link>}
      />
      <section className="welcome-banner">
        <div className="welcome-copy">
          <span className="welcome-kicker"><Sparkles size={14} /> YOUR PERSONAL OVERVIEW</span>
          <h2>Make room for what matters.</h2>
          <p>Keep your priorities clear and your next step close. You’ve got this.</p>
          <Link to="/tasks" className="welcome-link">View your tasks <ArrowRight size={15} /></Link>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="art-sun" />
          <div className="art-card art-card-back"><span /><span /><span /></div>
          <div className="art-card art-card-front"><span className="art-check"><Check size={15} /></span><span className="art-line" /><span className="art-line short" /></div>
          <div className="art-sparkle sparkle-one">✳</div><div className="art-sparkle sparkle-two">✦</div>
        </div>
      </section>

      <section className="stats-grid" aria-label="Task summary">
        {cards.map(({ label, count, Icon, tone, href }) => (
          <Link to={href} className="stat-card" key={label}>
            <div className={`stat-icon ${tone}`}><Icon size={18} /></div>
            <div className="stat-label">{label}</div>
            <div className="stat-value">{count}</div>
            <span className="stat-arrow"><ArrowUpRight size={15} /></span>
          </Link>
        ))}
      </section>

      <div className="dashboard-grid">
        <section className="panel recent-panel">
          <div className="panel-heading">
            <div><h2>Recent tasks</h2><p>Your latest additions, all in one place.</p></div>
            <Link className="text-link" to="/tasks">View all <ArrowRight size={14} /></Link>
          </div>
          {recentTasks.length ? (
            <div className="recent-list">
              {recentTasks.map((task) => <TaskRow key={task.id} task={task} compact onStatusChange={(status) => setTasks((items) => items.map((item) => item.id === task.id ? { ...item, status } : item))} />)}
            </div>
          ) : <EmptyState title="A fresh start" description="Add a task to get your day moving." action={<Link to="/add-task" className="text-link">Create a task <ArrowRight size={14} /></Link>} />}
        </section>

        <aside className="panel priority-panel">
          <div className="panel-heading"><div><h2>At a glance</h2><p>A quick pulse on your workload.</p></div><span className="panel-heading-icon"><SlidersHorizontal size={16} /></span></div>
          <Link to="/tasks?priority=High" className="priority-summary">
            <span className="priority-count">{counts.openHigh}</span>
            <span><strong>High priority</strong><small>Open tasks that need focus</small></span>
            <ArrowUpRight size={17} />
          </Link>
          <div className="priority-note"><span className="note-icon"><CalendarDays size={16} /></span><span><strong>One step at a time</strong><small>Pick one important task and get started.</small></span></div>
          <Link to="/completed" className="completed-shortcut"><span><CheckCheck size={16} /> Visit completed tasks</span><ArrowRight size={15} /></Link>
        </aside>
      </div>
    </>
  )
}

function TasksPage() {
  const { tasks, setTasks } = useTaskContext()
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const statusFilter = searchParams.get('status') || 'All statuses'
  const priorityFilter = searchParams.get('priority') || 'All priorities'
  const categoryFilter = searchParams.get('category') || 'All categories'

  const filteredTasks = useMemo(() => tasks.filter((task) => {
    const matchesText = `${task.title} ${task.description}`.toLowerCase().includes(query.toLowerCase())
    return matchesText
      && (statusFilter === 'All statuses' || task.status === statusFilter)
      && (priorityFilter === 'All priorities' || task.priority === priorityFilter)
      && (categoryFilter === 'All categories' || task.category === categoryFilter)
  }), [tasks, query, statusFilter, priorityFilter, categoryFilter])

  function updateFilter(key, value) {
    const next = new URLSearchParams(searchParams)
    if (value.startsWith('All ')) next.delete(key)
    else next.set(key, value)
    setSearchParams(next, { replace: true })
  }

  return (
    <>
      <PageIntro
        eyebrow="YOUR WORKSPACE"
        title="All tasks"
        description="Every task you’ve raised, organized in one place."
        action={<Link to="/add-task" className="button button-primary"><Plus size={16} /> Add a task</Link>}
      />
      <div className="list-toolbar">
        <label className="list-search"><Search size={16} /><input value={query} onChange={(event) => {
          const next = new URLSearchParams(searchParams)
          if (event.target.value) next.set('q', event.target.value)
          else next.delete('q')
          setSearchParams(next, { replace: true })
        }} placeholder="Search by task name..." aria-label="Search task list" /></label>
        <div className="filter-group">
          <label className="select-wrap"><span className="sr-only">Filter by status</span><select value={statusFilter} onChange={(event) => updateFilter('status', event.target.value)}><option>All statuses</option>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select><ChevronDown size={14} /></label>
          <label className="select-wrap"><span className="sr-only">Filter by priority</span><select value={priorityFilter} onChange={(event) => updateFilter('priority', event.target.value)}><option>All priorities</option>{PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}</select><ChevronDown size={14} /></label>
          <label className="select-wrap"><span className="sr-only">Filter by category</span><select value={categoryFilter} onChange={(event) => updateFilter('category', event.target.value)}><option>All categories</option>{CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select><ChevronDown size={14} /></label>
        </div>
      </div>
      <div className="list-meta"><span><strong>{filteredTasks.length}</strong> {filteredTasks.length === 1 ? 'task' : 'tasks'}</span><span>Sorted by recently added</span></div>
      {filteredTasks.length ? (
        <section className="task-list" aria-label="Tasks">
          {filteredTasks.map((task) => <TaskRow key={task.id} task={task} onDelete={() => setTasks((items) => items.filter((item) => item.id !== task.id))} onStatusChange={(status) => setTasks((items) => items.map((item) => item.id === task.id ? { ...item, status } : item))} />)}
        </section>
      ) : <EmptyState title="No tasks match those filters" description={tasks.length ? 'Try adjusting your search or filters.' : 'Create a task and it will show up here.'} action={<Link to="/add-task" className="button button-primary"><Plus size={15} /> Create a task</Link>} />}
    </>
  )
}

function TaskRow({ task, compact = false, onDelete, onStatusChange }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <article className={`task-row${compact ? ' compact' : ''}${task.status === 'Closed' ? ' is-closed' : ''}`}>
      <button
        className={`task-check${task.status === 'Closed' ? ' checked' : ''}`}
        type="button"
        title={task.status === 'Closed' ? 'Mark as pending' : 'Mark as complete'}
        aria-label={task.status === 'Closed' ? `Reopen ${task.title}` : `Complete ${task.title}`}
        onClick={() => onStatusChange?.(task.status === 'Closed' ? 'Pending' : 'Closed')}
      >{task.status === 'Closed' && <Check size={13} />}</button>
      <div className="task-main">
        <Link to={`/tasks/${encodeURIComponent(task.id)}`} className="task-title">{task.title}</Link>
        {!compact && <p className="task-description">{task.description || 'No description provided.'}</p>}
        <div className="task-tags">
          <span className={`status-badge status-${task.status.toLowerCase()}`}>{task.status}</span>
          <span className={`priority-badge priority-${task.priority.toLowerCase()}`}>{task.priority === 'High' ? <ArrowUp size={12} /> : task.priority === 'Low' ? <ArrowDown size={12} /> : null}{task.priority}</span>
          <span className="category-tag">{task.category}</span>
          {compact && <span className="task-due">Due {formatDate(task.dueDate, { month: 'short', day: 'numeric' })}</span>}
        </div>
      </div>
      {!compact && <div className="task-due-column"><span>Due date</span><strong>{formatDate(task.dueDate, { month: 'short', day: 'numeric', year: 'numeric' })}</strong></div>}
      {!compact && (
        <div className="task-row-actions">
          <label className="sr-only" htmlFor={`status-${task.id}`}>Update status for {task.title}</label>
          <select id={`status-${task.id}`} className="row-status-select" value={task.status} onChange={(event) => onStatusChange?.(event.target.value)} aria-label={`Update status for ${task.title}`}>
            {STATUSES.map((status) => <option key={status}>{status}</option>)}
          </select>
          <div className="row-menu-wrap">
            <button type="button" className="icon-button" aria-label={`More actions for ${task.title}`} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}><MoreHorizontal size={19} /></button>
            {menuOpen && <div className="row-menu"><Link to={`/tasks/${encodeURIComponent(task.id)}`} onClick={() => setMenuOpen(false)}>View details</Link><button type="button" onClick={() => { onDelete?.(); setMenuOpen(false) }}><Trash2 size={14} /> Delete task</button></div>}
          </div>
        </div>
      )}
    </article>
  )
}

function CompletedPage() {
  const { tasks, setTasks } = useTaskContext()
  const closedTasks = tasks.filter((task) => task.status === 'Closed').sort((a, b) => new Date(b.raisedAt) - new Date(a.raisedAt))
  return (
    <>
      <PageIntro eyebrow="LOOK HOW FAR YOU’VE COME" title="Completed tasks" description="Everything you’ve finished deserves a little recognition." action={<Link to="/tasks" className="button button-secondary"><ListTodo size={16} /> All tasks</Link>} />
      <div className="completed-banner"><span className="completed-banner-icon"><CheckCheck size={20} /></span><span><strong>{closedTasks.length} {closedTasks.length === 1 ? 'task' : 'tasks'} completed</strong><small>Every checked-off task is a win. Keep going.</small></span><Sparkles className="completed-sparkle" size={22} /></div>
      {closedTasks.length ? (
        <section className="task-list" aria-label="Completed tasks">
          {closedTasks.map((task) => <TaskRow key={task.id} task={task} onDelete={() => setTasks((items) => items.filter((item) => item.id !== task.id))} onStatusChange={(status) => setTasks((items) => items.map((item) => item.id === task.id ? { ...item, status } : item))} />)}
        </section>
      ) : <EmptyState title="Your next win is waiting" description="Tasks you mark complete will be collected here." action={<Link to="/tasks" className="text-link">Browse your tasks <ArrowRight size={14} /></Link>} />}
    </>
  )
}

function TaskDetailsPage() {
  const { id } = useParams()
  const { tasks, setTasks } = useTaskContext()
  const task = tasks.find((item) => item.id === id)

  if (!task) return <EmptyState title="Task not found" description="It may have been deleted, or the link may be incorrect." action={<Link to="/tasks" className="button button-secondary">Back to all tasks</Link>} />

  return (
    <>
      <div className="detail-back"><Link to="/tasks"><ArrowRight size={14} className="back-arrow" /> Back to all tasks</Link></div>
      <div className="detail-card">
        <div className="detail-topline"><span className="eyebrow">TASK DETAILS</span><Link to={`/add-task?edit=${encodeURIComponent(task.id)}`} className="button button-secondary">Edit task <ArrowUpRight size={15} /></Link></div>
        <div className="detail-title-row"><h1>{task.title}</h1><span className={`status-badge status-${task.status.toLowerCase()}`}>{task.status}</span></div>
        <p className="detail-description">{task.description || 'No description provided.'}</p>
        <div className="detail-divider" />
        <div className="detail-fields">
          <DetailField label="Priority"><span className={`priority-badge priority-${task.priority.toLowerCase()}`}>{task.priority}</span></DetailField>
          <DetailField label="Category"><span className="category-tag">{task.category}</span></DetailField>
          <DetailField label="Due date"><span className="detail-field-value"><CalendarDays size={15} />{formatDate(task.dueDate)}</span></DetailField>
          <DetailField label="Raised at"><span className="detail-field-value"><Clock3 size={15} />{formatRaisedAt(task.raisedAt)}</span></DetailField>
        </div>
        <div className="detail-actions">
          <button type="button" className="button button-primary" onClick={() => setTasks((items) => items.map((item) => item.id === task.id ? { ...item, status: item.status === 'Closed' ? 'Pending' : 'Closed' } : item))}>
            <Check size={16} /> {task.status === 'Closed' ? 'Reopen task' : 'Mark as complete'}
          </button>
          <Link to="/tasks" className="button button-quiet">Back to list</Link>
        </div>
      </div>
    </>
  )
}

function DetailField({ label, children }) {
  return <div className="detail-field"><span className="detail-label">{label}</span>{children}</div>
}

function TaskFormPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const editId = id || searchParams.get('edit')
  const { tasks } = useTaskContext()
  const existing = tasks.find((task) => task.id === editId)

  if (editId && !existing) {
    return <EmptyState title="Task not found" description="This task may have been deleted." action={<Link to="/tasks" className="button button-secondary">Back to all tasks</Link>} />
  }

  return <TaskEditor key={editId || 'new'} existing={existing} />
}

function TaskEditor({ existing }) {
  const { setTasks } = useTaskContext()
  const navigate = useNavigate()
  const [form, setForm] = useState(() => existing ? { ...existing } : {
    title: '',
    description: '',
    priority: 'Medium',
    category: 'Academic',
    dueDate: DEFAULT_DUE_DATE,
    status: 'Raised',
  })
  const [formError, setFormError] = useState('')

  function changeField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setFormError('')
  }

  function saveTask(event) {
    event.preventDefault()
    if (!form.title.trim()) {
      setFormError('Add a task title before saving.')
      return
    }

    if (existing) {
      setTasks((items) => items.map((item) => item.id === existing.id ? { ...item, ...form, title: form.title.trim() } : item))
      navigate(`/tasks/${encodeURIComponent(existing.id)}`)
    } else {
      const newTask = {
        ...form,
        id: globalThis.crypto?.randomUUID?.() || `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: form.title.trim(),
        raisedAt: new Date().toISOString(),
      }
      setTasks((items) => [newTask, ...items])
      navigate(`/tasks/${encodeURIComponent(newTask.id)}`)
    }
  }

  return (
    <>
      <PageIntro eyebrow={existing ? 'MAKE IT JUST RIGHT' : 'A NEW THING TO DO'} title={existing ? 'Edit task' : 'Create a task'} description={existing ? 'Update the details and keep moving forward.' : 'Get it out of your head and into your task list.'} />
      <form className="task-form-card" onSubmit={saveTask}>
        <div className="form-section-heading"><span className="form-section-icon"><FolderKanban size={17} /></span><span><strong>Task details</strong><small>Give your task a clear name and useful details.</small></span></div>
        <div className="form-fields">
          <label className="form-field form-field-wide"><span>Task title <b>*</b></span><input name="title" value={form.title} onChange={changeField} placeholder="e.g. Prepare for the biology exam" maxLength={120} required autoFocus /></label>
          <label className="form-field form-field-wide"><span>Description <small>Optional</small></span><textarea name="description" value={form.description} onChange={changeField} placeholder="Add a few details to help you get started..." rows={4} maxLength={1000} /></label>
          <label className="form-field"><span>Priority</span><select name="priority" value={form.priority} onChange={changeField}>{PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}</select></label>
          <label className="form-field"><span>Category</span><select name="category" value={form.category} onChange={changeField}>{CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></label>
          <label className="form-field"><span>Due date</span><input type="date" name="dueDate" value={form.dueDate} onChange={changeField} /></label>
          <label className="form-field"><span>Status</span><select name="status" value={form.status} onChange={changeField}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></label>
        </div>
        {formError && <p className="form-error" role="alert">{formError}</p>}
        <div className="form-footer"><span><ShieldCheck size={15} /> Your tasks are saved in this browser.</span><div><Link to="/tasks" className="button button-quiet">Cancel</Link><button type="submit" className="button button-primary">{existing ? 'Save changes' : 'Create task'} <ArrowRight size={15} /></button></div></div>
      </form>
    </>
  )
}

function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><ListTodo size={22} /></span>
      <h2>{title}</h2>
      <p>{description}</p>
      {action && <div className="empty-action">{action}</div>}
    </div>
  )
}

function NotFoundPage() {
  return <EmptyState title="This page wandered off" description="The page you’re looking for doesn’t exist." action={<Link to="/dashboard" className="button button-primary">Go to dashboard <ArrowRight size={15} /></Link>} />
}

export default App

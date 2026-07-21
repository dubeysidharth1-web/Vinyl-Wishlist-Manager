import { useEffect, useMemo, useState } from 'react'
import './App.css'

const columns = [
  { id: 'todo', title: 'To Do' },
  { id: 'in-progress', title: 'In Progress' },
  { id: 'done', title: 'Done' },
]

const statusOrder = ['todo', 'in-progress', 'done']

const initialTasks = [
  { id: 1, title: 'Review sprint brief', priority: 'High', status: 'todo' },
  { id: 2, title: 'Design the board layout', priority: 'Medium', status: 'in-progress' },
  { id: 3, title: 'Ship the final demo', priority: 'Low', status: 'done' },
]

function App() {
  const [tasks, setTasks] = useState(() => {
    if (typeof window === 'undefined') {
      return initialTasks
    }

    const savedTasks = window.localStorage.getItem('kanban-tasks')
    return savedTasks ? JSON.parse(savedTasks) : initialTasks
  })
  const [taskTitle, setTaskTitle] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [searchQuery, setSearchQuery] = useState('')
  const [editingTaskId, setEditingTaskId] = useState(null)
  const [editingText, setEditingText] = useState('')

  useEffect(() => {
    window.localStorage.setItem('kanban-tasks', JSON.stringify(tasks))
  }, [tasks])

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) {
      return tasks
    }

    return tasks.filter((task) => task.title.toLowerCase().includes(query))
  }, [searchQuery, tasks])

  const handleAddTask = (event) => {
    event.preventDefault()
    const trimmedTitle = taskTitle.trim()

    if (!trimmedTitle) {
      return
    }

    setTasks((currentTasks) => [
      ...currentTasks,
      {
        id: Date.now(),
        title: trimmedTitle,
        priority,
        status: 'todo',
      },
    ])
    setTaskTitle('')
    setPriority('Medium')
  }

  const handleDeleteTask = (taskId) => {
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId))
  }

  const handleMoveTask = (taskId, direction) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) => {
        if (task.id !== taskId) {
          return task
        }

        const currentIndex = statusOrder.indexOf(task.status)
        const targetIndex = direction === 'forward'
          ? Math.min(currentIndex + 1, statusOrder.length - 1)
          : Math.max(currentIndex - 1, 0)

        return { ...task, status: statusOrder[targetIndex] }
      }),
    )
  }

  const startEditing = (task) => {
    setEditingTaskId(task.id)
    setEditingText(task.title)
  }

  const saveEdit = (taskId) => {
    const trimmedTitle = editingText.trim()

    if (!trimmedTitle) {
      setEditingTaskId(null)
      setEditingText('')
      return
    }

    setTasks((currentTasks) =>
      currentTasks.map((task) => (task.id === taskId ? { ...task, title: trimmedTitle } : task)),
    )
    setEditingTaskId(null)
    setEditingText('')
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Sprint 05</p>
          <h1>Kanban Task Board</h1>
          <p className="hero-copy">
            Track work across the board, keep priorities visible, and persist everything in the browser.
          </p>
        </div>
        <label className="search-box" htmlFor="search">
          <span>Search</span>
          <input
            id="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Find a task"
          />
        </label>
      </header>

      <form className="task-form" onSubmit={handleAddTask}>
        <input
          value={taskTitle}
          onChange={(event) => setTaskTitle(event.target.value)}
          placeholder="Enter a new task"
        />
        <select value={priority} onChange={(event) => setPriority(event.target.value)}>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <button type="submit">Add Task</button>
      </form>

      <main className="board">
        {columns.map((column) => {
          const columnTasks = filteredTasks.filter((task) => task.status === column.id)

          return (
            <section className="column" key={column.id}>
              <div className="column-header">
                <h2>{column.title}</h2>
                <span>{columnTasks.length}</span>
              </div>

              <div className="task-list">
                {columnTasks.length === 0 ? (
                  <p className="empty-state">No tasks in this lane.</p>
                ) : (
                  columnTasks.map((task) => (
                    <article className={`task-card priority-${task.priority.toLowerCase()}`} key={task.id}>
                      <div className="task-top-row">
                        <span className="priority-pill">{task.priority}</span>
                        <div className="task-actions">
                          <button type="button" onClick={() => handleDeleteTask(task.id)}>
                            Delete
                          </button>
                        </div>
                      </div>

                      {editingTaskId === task.id ? (
                        <div className="edit-box">
                          <input
                            value={editingText}
                            onChange={(event) => setEditingText(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === 'Enter') {
                                event.preventDefault()
                                saveEdit(task.id)
                              }
                              if (event.key === 'Escape') {
                                setEditingTaskId(null)
                                setEditingText('')
                              }
                            }}
                          />
                          <button type="button" onClick={() => saveEdit(task.id)}>
                            Save
                          </button>
                        </div>
                      ) : (
                        <h3 onClick={() => startEditing(task)}>{task.title}</h3>
                      )}

                      <div className="movement-row">
                        <button
                          type="button"
                          onClick={() => handleMoveTask(task.id, 'backward')}
                          disabled={task.status === 'todo'}
                        >
                          ← Back
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveTask(task.id, 'forward')}
                          disabled={task.status === 'done'}
                        >
                          Forward →
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>
          )
        })}
      </main>
    </div>
  )
}

export default App

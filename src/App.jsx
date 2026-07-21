import { useEffect, useMemo, useState } from 'react'
import './App.css'

const STORAGE_KEY = 'vinyl-wishlist-manager-records'

const initialRecords = [
  {
    id: '1',
    title: 'Kind of Blue',
    artist: 'Miles Davis',
    genre: 'Jazz',
    format: 'LP',
    releaseYear: 1959,
    priority: 'High',
    status: 'Wishlist',
    notes: 'Classic reissue with gatefold sleeve.',
    createdAt: '2026-07-01T09:00:00.000Z',
  },
  {
    id: '2',
    title: 'If You Leave',
    artist: 'Nada Surf',
    genre: 'Alternative',
    format: 'LP',
    releaseYear: 1996,
    priority: 'Medium',
    status: 'Contacted',
    notes: 'Customer asked for a clean copy.',
    createdAt: '2026-07-05T10:30:00.000Z',
  },
  {
    id: '3',
    title: 'The Glow Pt. 2',
    artist: 'The Microphones',
    genre: 'Indie',
    format: 'EP',
    releaseYear: 2001,
    priority: 'Low',
    status: 'Available',
    notes: 'Already in stock from a recent drop.',
    createdAt: '2026-07-10T16:45:00.000Z',
  },
]

const emptyForm = {
  title: '',
  artist: '',
  genre: '',
  format: 'LP',
  releaseYear: '',
  priority: 'High',
  notes: '',
}

const statusOptions = ['Wishlist', 'Contacted', 'Available']
const priorityOptions = ['High', 'Medium', 'Low']
const formatOptions = ['LP', 'EP', 'Single', 'Box Set']

function sanitizeText(value) {
  return String(value ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '')
    .trim()
}

function validateRecord(formData) {
  const errors = {}
  const title = sanitizeText(formData.title)
  const artist = sanitizeText(formData.artist)
  const genre = sanitizeText(formData.genre)
  const releaseYearRaw = sanitizeText(formData.releaseYear)
  const releaseYear = Number(releaseYearRaw)

  if (!title) {
    errors.title = 'Title is required.'
  }

  if (!artist) {
    errors.artist = 'Artist is required.'
  }

  if (!genre) {
    errors.genre = 'Genre is required.'
  }

  if (!releaseYearRaw || Number.isNaN(releaseYear) || releaseYear < 1900 || releaseYear > new Date().getFullYear() + 2) {
    errors.releaseYear = 'Enter a valid release year.'
  }

  return errors
}

function App() {
  const [records, setRecords] = useState(initialRecords)
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [notification, setNotification] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('All Records')
  const [statusFilter, setStatusFilter] = useState('All Records')

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const storedRecords = window.localStorage.getItem(STORAGE_KEY)

        if (storedRecords) {
          const parsedRecords = JSON.parse(storedRecords)
          if (Array.isArray(parsedRecords) && parsedRecords.length > 0) {
            setRecords(parsedRecords)
          } else {
            setRecords(initialRecords)
          }
        } else {
          setRecords(initialRecords)
        }
      } catch {
        setRecords(initialRecords)
      } finally {
        setLoading(false)
      }
    }, 250)

    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (loading) {
      return
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
    } catch {
      // Ignore persistence failures to keep the app usable.
    }
  }, [loading, records])

  const stats = useMemo(() => ({
    total: records.length,
    highPriority: records.filter((record) => record.priority === 'High').length,
    contacted: records.filter((record) => record.status === 'Contacted').length,
    available: records.filter((record) => record.status === 'Available').length,
  }), [records])

  const visibleRecords = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return records.filter((record) => {
      const matchesQuery = !query || [record.title, record.artist, record.genre].some((value) => value.toLowerCase().includes(query))
      const matchesPriority = priorityFilter === 'All Records' || record.priority === priorityFilter
      const matchesStatus = statusFilter === 'All Records' || record.status === statusFilter

      return matchesQuery && matchesPriority && matchesStatus
    })
  }, [records, priorityFilter, searchQuery, statusFilter])

  const handleFieldChange = (field, value) => {
    setFormData((currentValues) => ({ ...currentValues, [field]: value }))
    setErrors((currentErrors) => ({ ...currentErrors, [field]: undefined }))
    if (notification) {
      setNotification('')
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const validationErrors = validateRecord(formData)
    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) {
      setNotification('Please correct the highlighted fields before saving.')
      return
    }

    const newRecord = {
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
      title: sanitizeText(formData.title),
      artist: sanitizeText(formData.artist),
      genre: sanitizeText(formData.genre),
      format: sanitizeText(formData.format),
      releaseYear: Number(sanitizeText(formData.releaseYear)),
      priority: formData.priority,
      status: 'Wishlist',
      notes: sanitizeText(formData.notes),
      createdAt: new Date().toISOString(),
    }

    setRecords((currentRecords) => [newRecord, ...currentRecords])
    setFormData(emptyForm)
    setErrors({})
    setNotification('Record added to the wishlist.')
    console.log('[Analytics] User interacted with Vinyl Wishlist Manager')
  }

  const handleStatusChange = (recordId, nextStatus) => {
    setRecords((currentRecords) => currentRecords.map((record) => (
      record.id === recordId ? { ...record, status: nextStatus } : record
    )))
  }

  const handleDeleteRecord = (recordId) => {
    setRecords((currentRecords) => currentRecords.filter((record) => record.id !== recordId))
    setNotification('Record removed from the wishlist.')
  }

  if (loading) {
    return <LoadingState />
  }

  return (
    <div className="app-shell">
      <Header />
      <StatsOverview stats={stats} />

      <div className="content-grid">
        <AddVinylForm
          formData={formData}
          errors={errors}
          notification={notification}
          onFieldChange={handleFieldChange}
          onSubmit={handleSubmit}
        />

        <section className="records-panel" aria-labelledby="records-heading">
          <SearchAndFilters
            searchQuery={searchQuery}
            priorityFilter={priorityFilter}
            statusFilter={statusFilter}
            onSearchChange={setSearchQuery}
            onPriorityChange={setPriorityFilter}
            onStatusChange={setStatusFilter}
          />

          <WishlistList
            records={visibleRecords}
            onStatusChange={handleStatusChange}
            onDelete={handleDeleteRecord}
          />
        </section>
      </div>
    </div>
  )
}

function Header() {
  return (
    <header className="app-header">
      <div className="header-copy">
        <p className="eyebrow">Indie record store operations</p>
        <h1>Vinyl Wishlist Manager</h1>
        <p className="hero-copy">
          Track customer demand, update handoffs, and keep the store floor stocked with the records people want most.
        </p>
      </div>
      <div className="header-badge" aria-label="Store tool status">
        <span className="badge-dot" />
        Live demand board
      </div>
    </header>
  )
}

function StatsOverview({ stats }) {
  return (
    <section className="stats-grid" aria-label="Wishlist summary">
      <article className="stat-card">
        <p className="stat-label">Total wishlist records</p>
        <p className="stat-value">{stats.total}</p>
      </article>
      <article className="stat-card">
        <p className="stat-label">High priority</p>
        <p className="stat-value">{stats.highPriority}</p>
      </article>
      <article className="stat-card">
        <p className="stat-label">Contacted</p>
        <p className="stat-value">{stats.contacted}</p>
      </article>
      <article className="stat-card">
        <p className="stat-label">Available</p>
        <p className="stat-value">{stats.available}</p>
      </article>
    </section>
  )
}

function AddVinylForm({ formData, errors, notification, onFieldChange, onSubmit }) {
  return (
    <section className="form-panel" aria-labelledby="add-vinyl-heading">
      <div className="section-heading">
        <h2 id="add-vinyl-heading">Add a vinyl request</h2>
        <p>Capture new demand with a clean record for your team.</p>
      </div>

      {notification ? (
        <div className="notification" role="status" aria-live="polite">
          {notification}
        </div>
      ) : null}

      <form className="vinyl-form" onSubmit={onSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="title">Vinyl title</label>
          <input
            id="title"
            name="title"
            type="text"
            value={formData.title}
            onChange={(event) => onFieldChange('title', event.target.value)}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'title-error' : undefined}
            placeholder="Enter the record title"
          />
          {errors.title ? <p id="title-error" className="error-message">{errors.title}</p> : null}
        </div>

        <div className="form-field">
          <label htmlFor="artist">Artist</label>
          <input
            id="artist"
            name="artist"
            type="text"
            value={formData.artist}
            onChange={(event) => onFieldChange('artist', event.target.value)}
            aria-invalid={Boolean(errors.artist)}
            aria-describedby={errors.artist ? 'artist-error' : undefined}
            placeholder="Enter the artist"
          />
          {errors.artist ? <p id="artist-error" className="error-message">{errors.artist}</p> : null}
        </div>

        <div className="form-field">
          <label htmlFor="genre">Genre</label>
          <input
            id="genre"
            name="genre"
            type="text"
            value={formData.genre}
            onChange={(event) => onFieldChange('genre', event.target.value)}
            aria-invalid={Boolean(errors.genre)}
            aria-describedby={errors.genre ? 'genre-error' : undefined}
            placeholder="Enter the genre"
          />
          {errors.genre ? <p id="genre-error" className="error-message">{errors.genre}</p> : null}
        </div>

        <div className="form-row">
          <div className="form-field">
            <label htmlFor="format">Format</label>
            <select id="format" name="format" value={formData.format} onChange={(event) => onFieldChange('format', event.target.value)}>
              {formatOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="releaseYear">Release year</label>
            <input
              id="releaseYear"
              name="releaseYear"
              type="number"
              min="1900"
              max="2100"
              value={formData.releaseYear}
              onChange={(event) => onFieldChange('releaseYear', event.target.value)}
              aria-invalid={Boolean(errors.releaseYear)}
              aria-describedby={errors.releaseYear ? 'releaseYear-error' : undefined}
              placeholder="e.g. 1996"
            />
            {errors.releaseYear ? <p id="releaseYear-error" className="error-message">{errors.releaseYear}</p> : null}
          </div>
        </div>

        <div className="form-row">
          <div className="form-field">
            <label htmlFor="priority">Priority</label>
            <select id="priority" name="priority" value={formData.priority} onChange={(event) => onFieldChange('priority', event.target.value)}>
              {priorityOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            name="notes"
            rows="4"
            value={formData.notes}
            onChange={(event) => onFieldChange('notes', event.target.value)}
            placeholder="Add any customer context or sourcing notes"
          />
        </div>

        <button className="primary-button" type="submit">
          Save vinyl request
        </button>
      </form>
    </section>
  )
}

function SearchAndFilters({ searchQuery, priorityFilter, statusFilter, onSearchChange, onPriorityChange, onStatusChange }) {
  return (
    <div className="search-and-filters" aria-label="Search and filters">
      <div className="form-field compact-field">
        <label htmlFor="search">Search records</label>
        <input
          id="search"
          type="search"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by title, artist, or genre"
        />
      </div>

      <div className="filter-row">
        <div className="form-field compact-field">
          <label htmlFor="priorityFilter">Priority</label>
          <select id="priorityFilter" value={priorityFilter} onChange={(event) => onPriorityChange(event.target.value)}>
            <option value="All Records">All Records</option>
            {priorityOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field compact-field">
          <label htmlFor="statusFilter">Status</label>
          <select id="statusFilter" value={statusFilter} onChange={(event) => onStatusChange(event.target.value)}>
            <option value="All Records">All Records</option>
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}

function WishlistList({ records, onStatusChange, onDelete }) {
  if (records.length === 0) {
    return <EmptyState title="No vinyl records match your search." description="Adjust the filters or add a new request to expand the wishlist." />
  }

  return (
    <div className="record-grid" role="list" aria-label="Vinyl wishlist records">
      {records.map((record) => (
        <VinylCard key={record.id} record={record} onStatusChange={onStatusChange} onDelete={onDelete} />
      ))}
    </div>
  )
}

function VinylCard({ record, onStatusChange, onDelete }) {
  const statusClassName = record.status.toLowerCase()

  return (
    <article className={`vinyl-card ${statusClassName}`} role="listitem">
      <div className="card-header">
        <div>
          <p className="priority-pill">{record.priority}</p>
          <h3>{record.title}</h3>
        </div>
        <button className="ghost-button" type="button" onClick={() => onDelete(record.id)}>
          Delete
        </button>
      </div>

      <dl className="detail-list">
        <div>
          <dt>Artist</dt>
          <dd>{record.artist}</dd>
        </div>
        <div>
          <dt>Genre</dt>
          <dd>{record.genre}</dd>
        </div>
        <div>
          <dt>Format</dt>
          <dd>{record.format}</dd>
        </div>
        <div>
          <dt>Release</dt>
          <dd>{record.releaseYear}</dd>
        </div>
      </dl>

      <div className="card-meta">
        <div className="form-field compact-field">
          <label className="sr-only" htmlFor={`status-${record.id}`}>
            Change status for {record.title}
          </label>
          <select id={`status-${record.id}`} value={record.status} onChange={(event) => onStatusChange(record.id, event.target.value)}>
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <p className="meta-text">Added {new Date(record.createdAt).toLocaleDateString()}</p>
      </div>

      {record.notes ? <p className="notes">{record.notes}</p> : null}
    </article>
  )
}

function EmptyState({ title, description }) {
  return (
    <div className="empty-state" role="status">
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  )
}

function LoadingState() {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <div className="loading-card">
        <p className="eyebrow">Preparing your workspace</p>
        <h2>Loading wishlist data…</h2>
        <p>Your vinyl demand board is being restored.</p>
      </div>
    </div>
  )
}

export default App

import { useEffect, useMemo, useState } from 'react'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

const emptyForm = {
  job_title: '',
  department: '',
  location: '',
  employment_type: 'Full-time',
  experience_range: '',
  number_of_openings: 1,
  hiring_manager: '',
  maximum_salary_budget: '',
  hiring_completion_date: '',
  job_description: '',
}

const fields = [
  ['job_title', 'Job Title'],
  ['department', 'Department'],
  ['location', 'Location'],
  ['experience_range', 'Experience Range'],
  ['hiring_manager', 'Hiring Manager'],
  ['maximum_salary_budget', 'Maximum Salary Budget', 'number'],
  ['hiring_completion_date', 'Hiring shall be completed by', 'date'],
  ['number_of_openings', 'Number of Openings', 'number'],
]

const formatDate = (date) =>
  new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(date))

const go = (path) => {
  window.history.pushState({}, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

const getNextPath = () =>
  new URLSearchParams(window.location.search).get('next') || '/candidate'

function Navigation({ publicPage = false, candidate, logout }) {
  return (
    <nav className="navigation">
      <button className="brand" onClick={() => go(publicPage ? '/jobs' : '/')}>
        SmartSkale
      </button>
      <div className="nav-actions">
        {candidate ? (
          <>
            <button className="nav-link" onClick={() => go('/candidate')}>
              Hi, {candidate.first_name}
            </button>
            <button className="nav-link" onClick={logout}>
              Logout
            </button>
          </>
        ) : (
          publicPage && (
            <button className="nav-link" onClick={() => go('/auth/login')}>
              Candidate Login
            </button>
          )
        )}
        <button className="nav-link" onClick={() => go(publicPage ? '/' : '/jobs')}>
          {publicPage ? 'Admin' : 'View Careers'}
        </button>
      </div>
    </nav>
  )
}

function ShareButton({ requisitionId, onMessage }) {
  const share = async (event) => {
    event.stopPropagation()
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/jobs/${requisitionId}`
      )
      onMessage('Link copied')
    } catch {
      onMessage('Could not copy the link. Please copy it from your address bar.')
    }
  }

  return (
    <button className="secondary" onClick={share}>
      Share
    </button>
  )
}

function Careers({ candidate, logout }) {
  const [jobs, setJobs] = useState([])
  const [filters, setFilters] = useState({
    search: '',
    department: '',
    location: '',
    experience_range: '',
  })
  const [message, setMessage] = useState('Loading open roles…')

  useEffect(() => {
    fetch(`${apiBaseUrl}/api/jobs`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        setJobs(data)
        setMessage('')
      })
      .catch(() =>
        setMessage('Unable to load jobs. Please start the backend server.')
      )
  }, [])

  const options = useMemo(
    () => ({
      department: [...new Set(jobs.map((j) => j.department))],
      location: [...new Set(jobs.map((j) => j.location))],
      experience_range: [...new Set(jobs.map((j) => j.experience_range))],
    }),
    [jobs]
  )

  const filtered = jobs.filter(
    (job) =>
      (!filters.search ||
        `${job.job_title} ${job.job_description}`
          .toLowerCase()
          .includes(filters.search.toLowerCase())) &&
      (!filters.department || job.department === filters.department) &&
      (!filters.location || job.location === filters.location) &&
      (!filters.experience_range ||
        job.experience_range === filters.experience_range)
  )

  const apply = (job) =>
    candidate
      ? go(`/apply/${job.requisition_id}/bio-data`)
      : go(
          `/auth/login?next=${encodeURIComponent(
            `/apply/${job.requisition_id}/bio-data`
          )}`
        )

  return (
    <main className="careers-shell">
      <Navigation publicPage candidate={candidate} logout={logout} />
      <header className="career-hero">
        <p className="eyebrow">Careers at SmartSkale</p>
        <h1>Find your next opportunity</h1>
        <p>
          Browse our currently open positions and discover where you can make
          an impact.
        </p>
      </header>

      <section className="filter-bar">
        <input
          aria-label="Search jobs"
          placeholder="Search job title or keyword"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
        {['department', 'location', 'experience_range'].map((name) => (
          <select
            key={name}
            aria-label={name}
            value={filters[name]}
            onChange={(e) => setFilters({ ...filters, [name]: e.target.value })}
          >
            <option value="">All {name.replace('_', ' ')}</option>
            {options[name].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        ))}
      </section>

      {message && (
        <p className="message" aria-live="polite">
          {message}
        </p>
      )}

      <section className="jobs-grid">
        {filtered.map((job) => (
          <article
            className="job-card"
            key={job.requisition_id}
            onClick={() => go(`/jobs/${job.requisition_id}`)}
          >
            <div>
              <p className="card-kicker">{job.department}</p>
              <h2>{job.job_title}</h2>
              <p className="job-meta">
                {job.location} · {job.employment_type}
              </p>
            </div>

            <div className="tag-row">
              <span>{job.experience_range}</span>
              <span>
                {job.number_of_openings} opening
                {job.number_of_openings === 1 ? '' : 's'}
              </span>
            </div>

            <p className="posted">Posted {formatDate(job.created_at)}</p>

            <div className="card-actions">
              <button
                className="secondary"
                onClick={(e) => {
                  e.stopPropagation()
                  go(`/jobs/${job.requisition_id}`)
                }}
              >
                View details
              </button>
              <button
                className="primary compact"
                onClick={(e) => {
                  e.stopPropagation()
                  apply(job)
                }}
              >
                Apply
              </button>
              <ShareButton
                requisitionId={job.requisition_id}
                onMessage={setMessage}
              />
            </div>
          </article>
        ))}
      </section>

      {!message && filtered.length === 0 && (
        <p className="empty-state">No published roles match these filters.</p>
      )}
    </main>
  )
}

function JobDetail({ requisitionId, candidate, logout }) {
  const [job, setJob] = useState(null)
  const [message, setMessage] = useState('Loading job details…')

  useEffect(() => {
    fetch(`${apiBaseUrl}/api/jobs/${encodeURIComponent(requisitionId)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        setJob(data)
        setMessage('')
      })
      .catch(() =>
        setMessage('This job is unavailable or is no longer published.')
      )
  }, [requisitionId])

  if (!job) {
    return (
      <main className="careers-shell">
        <Navigation publicPage candidate={candidate} logout={logout} />
        <p className="message">{message}</p>
        <button className="secondary" onClick={() => go('/jobs')}>
          Back to jobs
        </button>
      </main>
    )
  }

  const apply = () =>
    candidate
      ? go(`/apply/${job.requisition_id}/bio-data`)
      : go(
          `/auth/login?next=${encodeURIComponent(
            `/apply/${job.requisition_id}/bio-data`
          )}`
        )

  return (
    <main className="careers-shell">
      <Navigation publicPage candidate={candidate} logout={logout} />
      <button className="back-link" onClick={() => go('/jobs')}>
        ← All jobs
      </button>

      <article className="detail-panel">
        <p className="eyebrow">{job.department}</p>
        <h1>{job.job_title}</h1>
        <p className="job-meta">
          {job.location} · {job.employment_type} · {job.experience_range}
        </p>

        <div className="detail-actions">
          <button className="primary" onClick={apply}>
            Apply
          </button>
          <ShareButton
            requisitionId={job.requisition_id}
            onMessage={setMessage}
          />
        </div>

        {message && <p className="message">{message}</p>}

        <dl className="detail-grid">
          <div>
            <dt>Requisition ID</dt>
            <dd>{job.requisition_id}</dd>
          </div>
          <div>
            <dt>Number of Openings</dt>
            <dd>{job.number_of_openings}</dd>
          </div>
          <div>
            <dt>Hiring Manager</dt>
            <dd>{job.hiring_manager}</dd>
          </div>
          <div>
            <dt>Posted Date</dt>
            <dd>{formatDate(job.created_at)}</dd>
          </div>
        </dl>

        <section className="description">
          <h2>Job description</h2>
          <p>{job.job_description}</p>
        </section>
      </article>
    </main>
  )
}

function AuthPage({ mode, setSession }) {
  const isRegister = mode === 'register'
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    mobile_number: '',
    password: '',
  })
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setMessage('')

    try {
      const payload = isRegister
        ? form
        : { email: form.email, password: form.password }

      const response = await fetch(
        `${apiBaseUrl}/api/auth/${isRegister ? 'register' : 'login'}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to continue.')
      }

      setSession(data)
      go(getNextPath())
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSaving(false)
    }
  }

  const target = encodeURIComponent(getNextPath())

  return (
    <main className="auth-shell">
      <Navigation publicPage />
      <section className="auth-card">
        <p className="eyebrow">Candidate account</p>
        <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
        <p>
          {isRegister
            ? 'Register to begin applying for SmartSkale roles.'
            : 'Log in to continue your application.'}
        </p>

        {message && <p className="message">{message}</p>}

        <form onSubmit={submit}>
          {isRegister && (
            <div className="form-grid">
              <label>
                First Name
                <input
                  required
                  value={form.first_name}
                  onChange={(e) =>
                    setForm({ ...form, first_name: e.target.value })
                  }
                />
              </label>
              <label>
                Last Name
                <input
                  required
                  value={form.last_name}
                  onChange={(e) =>
                    setForm({ ...form, last_name: e.target.value })
                  }
                />
              </label>
            </div>
          )}

          <label>
            Email
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </label>

          {isRegister && (
            <label>
              Mobile Number
              <input
                required
                inputMode="tel"
                value={form.mobile_number}
                onChange={(e) =>
                  setForm({ ...form, mobile_number: e.target.value })
                }
              />
            </label>
          )}

          <label>
            Password
            <input
              required
              type="password"
              minLength="8"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            {isRegister && <small>Use at least 8 characters.</small>}
          </label>

          <button className="primary auth-submit" disabled={saving}>
            {saving
              ? 'Please wait…'
              : isRegister
                ? 'Register'
                : 'Login'}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister ? 'Already registered?' : 'New candidate?'}{' '}
          <button
            className="text-button"
            onClick={() =>
              go(`/auth/${isRegister ? 'login' : 'register'}?next=${target}`)
            }
          >
            {isRegister ? 'Log in' : 'Create an account'}
          </button>
        </p>
      </section>
    </main>
  )
}

function BioDataApplication({ requisitionId, candidate, token, logout }) {
  const [form, setForm] = useState({
    first_name: candidate.first_name || '',
    last_name: candidate.last_name || '',
    email: candidate.email || '',
    mobile_number: candidate.mobile_number || '',
    current_location: '',
    gender: '',
    date_of_birth: '',
    current_company: '',
    notice_period: '',
    current_address: '',
  })

  const [photo, setPhoto] = useState(null)
  const [photoUrl, setPhotoUrl] = useState(null)
  const [message, setMessage] = useState('Loading your saved Bio-Data…')
  const [saving, setSaving] = useState(false)
  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    fetch(
      `${apiBaseUrl}/api/candidate/application-drafts/${encodeURIComponent(
        requisitionId
      )}/bio-data`,
      { headers }
    )
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) {
          throw new Error(data.detail || 'Unable to load Bio-Data.')
        }
        return data
      })
      .then(({ draft }) => {
        if (draft) {
          setForm((current) => ({
            ...current,
            ...draft,
            date_of_birth: draft.date_of_birth || '',
          }))
          setPhotoUrl(
            draft.profile_photo_url
              ? `${apiBaseUrl}${draft.profile_photo_url}`
              : null
          )
        }
        setMessage('')
      })
      .catch((error) => setMessage(error.message))
  }, [requisitionId])

  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    setMessage('')

    try {
      const payload = Object.fromEntries(
        Object.entries(form).map(([key, value]) => [
          key,
          value === '' ? null : value,
        ])
      )

      const response = await fetch(
        `${apiBaseUrl}/api/candidate/application-drafts/${encodeURIComponent(
          requisitionId
        )}/bio-data`,
        {
          method: 'PUT',
          headers: { ...headers, 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      )

      const draft = await response.json()

      if (!response.ok) {
        throw new Error(draft.detail || 'Unable to save Bio-Data.')
      }

      if (photo) {
        const upload = new FormData()
        upload.append('photo', photo)

        const photoResponse = await fetch(
          `${apiBaseUrl}/api/candidate/application-drafts/${encodeURIComponent(
            requisitionId
          )}/profile-photo`,
          {
            method: 'POST',
            headers,
            body: upload,
          }
        )

        const photoDraft = await photoResponse.json()

        if (!photoResponse.ok) {
          throw new Error(
            photoDraft.detail || 'Unable to upload profile photo.'
          )
        }

        setPhotoUrl(`${apiBaseUrl}${photoDraft.profile_photo_url}`)
        setPhoto(null)
      }

      go(`/apply/${requisitionId}/education`)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="careers-shell">
      <Navigation publicPage candidate={candidate} logout={logout} />
      <button
        className="back-link"
        onClick={() => go(`/jobs/${requisitionId}`)}
      >
        ← Back to job
      </button>

      <section className="detail-panel application-panel">
        <p className="eyebrow">Application for {requisitionId}</p>
        <h1>Complete your profile</h1>

        <ol className="progress" aria-label="Application progress">
          {['Bio-Data', 'Education', 'Work Experience', 'Resume & Submit'].map(
            (step, index) => (
              <li className={index === 0 ? 'active' : ''} key={step}>
                <span>{index + 1}</span>
                {step}
              </li>
            )
          )}
        </ol>

        {message && (
          <p className="message" aria-live="polite">
            {message}
          </p>
        )}

        <form onSubmit={save}>
          <h2>Bio-Data</h2>

          <div className="form-grid">
            <label>
              First Name
              <input
                required
                value={form.first_name}
                onChange={(e) =>
                  setForm({ ...form, first_name: e.target.value })
                }
              />
            </label>

            <label>
              Last Name
              <input
                required
                value={form.last_name}
                onChange={(e) =>
                  setForm({ ...form, last_name: e.target.value })
                }
              />
            </label>

            <label>
              Email Address
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </label>

            <label>
              Mobile Number
              <input
                required
                inputMode="tel"
                value={form.mobile_number}
                onChange={(e) =>
                  setForm({ ...form, mobile_number: e.target.value })
                }
              />
            </label>

            <label>
              Current Location
              <input
                required
                value={form.current_location}
                onChange={(e) =>
                  setForm({ ...form, current_location: e.target.value })
                }
              />
            </label>

            <label>
              Gender
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
              >
                <option value="">Prefer not to say</option>
                <option>Female</option>
                <option>Male</option>
                <option>Non-binary</option>
                <option>Prefer to self-describe</option>
              </select>
            </label>

            <label>
              Date of Birth
              <input
                type="date"
                value={form.date_of_birth}
                onChange={(e) =>
                  setForm({ ...form, date_of_birth: e.target.value })
                }
              />
            </label>

            <label>
              Current Company
              <input
                value={form.current_company}
                onChange={(e) =>
                  setForm({ ...form, current_company: e.target.value })
                }
              />
            </label>

            <label>
              Notice Period
              <input
                placeholder="e.g. 30 days"
                value={form.notice_period}
                onChange={(e) =>
                  setForm({ ...form, notice_period: e.target.value })
                }
              />
            </label>

            <label>
              Profile Photo
              <small>Optional JPG or PNG, up to 5 MB.</small>
              <input
                type="file"
                accept="image/jpeg,image/png"
                onChange={(e) =>
                  setPhoto(e.target.files?.[0] || null)
                }
              />
              {photoUrl && (
                <img
                  className="profile-photo"
                  src={photoUrl}
                  alt="Uploaded profile"
                />
              )}
            </label>
          </div>

          <label>
            Current Address
            <textarea
              rows="4"
              value={form.current_address}
              onChange={(e) =>
                setForm({ ...form, current_address: e.target.value })
              }
            />
          </label>

          <button className="primary" disabled={saving}>
            {saving ? 'Saving…' : 'Continue'}
          </button>
        </form>
      </section>
    </main>
  )
}

function EducationApplication({ requisitionId, candidate, token, logout }) {
  const blankRecord = () => ({
    degree: '',
    specialization: '',
    institution: '',
    year_of_passing: '',
    grade: '',
    education_level: '',
  })

  const [records, setRecords] = useState([blankRecord()])
  const [message, setMessage] = useState('Loading saved education…')
  const [saving, setSaving] = useState(false)
  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    fetch(
      `${apiBaseUrl}/api/candidate/application-drafts/${encodeURIComponent(
        requisitionId
      )}/education`,
      { headers }
    )
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) {
          throw new Error(data.detail || 'Unable to load education.')
        }
        return data
      })
      .then((data) => {
        if (data.length) {
          setRecords(
            data.map(({ id, created_at, updated_at, ...record }) => ({
              ...record,
              year_of_passing: String(record.year_of_passing),
            }))
          )
        }
        setMessage('')
      })
      .catch((error) => setMessage(error.message))
  }, [requisitionId])

  const updateRecord = (index, field, value) =>
    setRecords((current) =>
      current.map((record, recordIndex) =>
        recordIndex === index
          ? { ...record, [field]: value }
          : record
      )
    )

  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    setMessage('')

    try {
      const payload = {
        records: records.map((record) => ({
          ...record,
          year_of_passing: Number(record.year_of_passing),
          specialization: record.specialization || null,
          grade: record.grade || null,
        })),
      }

      const response = await fetch(
        `${apiBaseUrl}/api/candidate/application-drafts/${encodeURIComponent(
          requisitionId
        )}/education`,
        {
          method: 'PUT',
          headers: { ...headers, 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to save education.')
      }

      setRecords(
        data.map(({ id, created_at, updated_at, ...record }) => ({
          ...record,
          year_of_passing: String(record.year_of_passing),
        }))
      )

      go(`/apply/${requisitionId}/work-experience`)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="careers-shell">
      <Navigation publicPage candidate={candidate} logout={logout} />

      <button
        className="back-link"
        onClick={() => go(`/apply/${requisitionId}/bio-data`)}
      >
        ← Bio-Data
      </button>

      <section className="detail-panel application-panel">
        <p className="eyebrow">Application for {requisitionId}</p>
        <h1>Education</h1>

        <ol className="progress" aria-label="Application progress">
          {['Bio-Data', 'Education', 'Work Experience', 'Resume & Submit'].map(
            (step, index) => (
              <li
                className={
                  index === 1
                    ? 'active'
                    : index < 1
                      ? 'complete'
                      : ''
                }
                key={step}
              >
                <span>{index < 1 ? '✓' : index + 1}</span>
                {step}
              </li>
            )
          )}
        </ol>

        {message && (
          <p className="message" aria-live="polite">
            {message}
          </p>
        )}

        <form onSubmit={save}>
          {records.map((record, index) => (
            <fieldset className="education-record" key={index}>
              <div className="section-heading">
                <h2>Education {index + 1}</h2>

                {records.length > 1 && (
                  <button
                    type="button"
                    className="danger"
                    onClick={() =>
                      setRecords((current) =>
                        current.filter(
                          (_, recordIndex) => recordIndex !== index
                        )
                      )
                    }
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="form-grid">
                <label>
                  Education Level
                  <select
                    required
                    value={record.education_level}
                    onChange={(e) =>
                      updateRecord(
                        index,
                        'education_level',
                        e.target.value
                      )
                    }
                  >
                    <option value="">Select level</option>
                    <option>High School</option>
                    <option>Diploma</option>
                    <option>Bachelor's</option>
                    <option>Master's</option>
                    <option>Doctorate</option>
                  </select>
                </label>

                <label>
                  Degree / Qualification
                  <input
                    required
                    value={record.degree}
                    onChange={(e) =>
                      updateRecord(index, 'degree', e.target.value)
                    }
                  />
                </label>

                <label>
                  Specialization
                  <input
                    value={record.specialization}
                    onChange={(e) =>
                      updateRecord(
                        index,
                        'specialization',
                        e.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Institution / University
                  <input
                    required
                    value={record.institution}
                    onChange={(e) =>
                      updateRecord(index, 'institution', e.target.value)
                    }
                  />
                </label>

                <label>
                  Year of Passing
                  <input
                    required
                    type="number"
                    min="1000"
                    max={new Date().getFullYear()}
                    value={record.year_of_passing}
                    onChange={(e) =>
                      updateRecord(
                        index,
                        'year_of_passing',
                        e.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Grade / Percentage / CGPA
                  <input
                    value={record.grade}
                    onChange={(e) =>
                      updateRecord(index, 'grade', e.target.value)
                    }
                  />
                </label>
              </div>
            </fieldset>
          ))}

          <div className="card-actions">
            <button
              type="button"
              className="secondary"
              onClick={() =>
                setRecords((current) => [...current, blankRecord()])
              }
            >
              Add education
            </button>

            <button className="primary" disabled={saving}>
              {saving ? 'Saving…' : 'Continue'}
            </button>
          </div>
        </form>
      </section>
    </main>
  )
}

function WorkExperienceApplication({
  requisitionId,
  candidate,
  token,
  logout,
}) {
  const blankRecord = () => ({
    employer: '',
    job_title: '',
    start_date: '',
    end_date: '',
    currently_working: false,
    responsibilities: '',
  })

  const [isFresher, setIsFresher] = useState(false)
  const [records, setRecords] = useState([])
  const [message, setMessage] = useState(
    'Loading saved work experience…'
  )
  const [saving, setSaving] = useState(false)
  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    fetch(
      `${apiBaseUrl}/api/candidate/application-drafts/${encodeURIComponent(
        requisitionId
      )}/work-experience`,
      { headers }
    )
      .then(async (response) => {
        const data = await response.json()

        if (!response.ok) {
          throw new Error(
            data.detail || 'Unable to load work experience.'
          )
        }

        return data
      })
      .then((data) => {
        setIsFresher(Boolean(data.is_fresher))
        setRecords(
          (data.records || []).map(
            ({ id, created_at, updated_at, ...record }) => record
          )
        )
        setMessage('')
      })
      .catch((error) => setMessage(error.message))
  }, [requisitionId])

  const updateRecord = (index, field, value) =>
    setRecords((current) =>
      current.map((record, recordIndex) =>
        recordIndex === index
          ? { ...record, [field]: value }
          : record
      )
    )

  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    setMessage('')

    try {
      const payload = {
        is_fresher: isFresher,
        records: isFresher
          ? []
          : records.map((record) => ({
              ...record,
              end_date: record.currently_working
                ? null
                : record.end_date || null,
              responsibilities: record.responsibilities || null,
            })),
      }

      const response = await fetch(
        `${apiBaseUrl}/api/candidate/application-drafts/${encodeURIComponent(
          requisitionId
        )}/work-experience`,
        {
          method: 'PUT',
          headers: {
            ...headers,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail || 'Unable to save work experience.'
        )
      }

      setIsFresher(Boolean(data.is_fresher))
      setRecords(data.records || [])
      setMessage('Work Experience saved.')
      go(`/apply/${requisitionId}/resume-submit`)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="careers-shell">
      <Navigation publicPage candidate={candidate} logout={logout} />

      <button
        className="back-link"
        onClick={() => go(`/apply/${requisitionId}/education`)}
      >
        ← Education
      </button>

      <section className="detail-panel application-panel">
        <p className="eyebrow">Application for {requisitionId}</p>
        <h1>Work Experience</h1>

        <ol className="progress" aria-label="Application progress">
          {['Bio-Data', 'Education', 'Work Experience', 'Resume & Submit'].map(
            (step, index) => (
              <li
                className={
                  index === 2
                    ? 'active'
                    : index < 2
                      ? 'complete'
                      : ''
                }
                key={step}
              >
                <span>{index < 2 ? '✓' : index + 1}</span>
                {step}
              </li>
            )
          )}
        </ol>

        {message && (
          <p className="message" aria-live="polite">
            {message}
          </p>
        )}

        <form onSubmit={save}>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={isFresher}
              onChange={(event) => {
                const checked = event.target.checked
                setIsFresher(checked)

                if (checked) {
                  setRecords([])
                } else if (!records.length) {
                  setRecords([blankRecord()])
                }
              }}
            />
            I am a Fresher / No work experience
          </label>

          {!isFresher &&
            records.map((record, index) => (
              <fieldset className="education-record" key={index}>
                <div className="section-heading">
                  <h2>Experience {index + 1}</h2>

                  {records.length > 1 && (
                    <button
                      type="button"
                      className="danger"
                      onClick={() =>
                        setRecords((current) =>
                          current.filter(
                            (_, recordIndex) => recordIndex !== index
                          )
                        )
                      }
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="form-grid">
                  <label>
                    Employer / Company Name
                    <input
                      required
                      value={record.employer}
                      onChange={(e) =>
                        updateRecord(
                          index,
                          'employer',
                          e.target.value
                        )
                      }
                    />
                  </label>

                  <label>
                    Job Title / Designation
                    <input
                      required
                      value={record.job_title}
                      onChange={(e) =>
                        updateRecord(
                          index,
                          'job_title',
                          e.target.value
                        )
                      }
                    />
                  </label>

                  <label>
                    Start Date
                    <input
                      required
                      type="date"
                      value={record.start_date}
                      onChange={(e) =>
                        updateRecord(
                          index,
                          'start_date',
                          e.target.value
                        )
                      }
                    />
                  </label>

                  <label>
                    End Date
                    <input
                      type="date"
                      disabled={record.currently_working}
                      value={record.end_date || ''}
                      onChange={(e) =>
                        updateRecord(
                          index,
                          'end_date',
                          e.target.value
                        )
                      }
                    />
                  </label>

                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={record.currently_working}
                      onChange={(e) =>
                        updateRecord(
                          index,
                          'currently_working',
                          e.target.checked
                        )
                      }
                    />
                    Currently Working Here
                  </label>
                </div>

                <label>
                  Key Responsibilities
                  <textarea
                    rows="4"
                    value={record.responsibilities || ''}
                    onChange={(e) =>
                      updateRecord(
                        index,
                        'responsibilities',
                        e.target.value
                      )
                    }
                  />
                </label>
              </fieldset>
            ))}

          {!isFresher && (
            <button
              type="button"
              className="secondary"
              onClick={() =>
                setRecords((current) => [...current, blankRecord()])
              }
            >
              Add experience
            </button>
          )}

          <div className="card-actions">
            <button className="primary" disabled={saving}>
              {saving ? 'Saving…' : 'Continue'}
            </button>
          </div>
        </form>
      </section>
    </main>
  )
}


function ResumeSubmitApplication({ requisitionId, candidate, token, logout }) {
  const [resume, setResume] = useState(null)
  const [coverNote, setCoverNote] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [message, setMessage] = useState('Loading resume details…')
  const [saving, setSaving] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [confirmation, setConfirmation] = useState(null)
  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    fetch(
      `${apiBaseUrl}/api/candidate/application-drafts/${encodeURIComponent(
        requisitionId
      )}/resume`,
      { headers }
    )
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) {
          throw new Error(data.detail || 'Unable to load resume details.')
        }
        return data
      })
      .then((data) => {
        setResume(data.resume)
        setCoverNote(data.cover_note || '')
        setMessage('')
      })
      .catch((error) => setMessage(error.message))
  }, [requisitionId, token])

  const uploadResume = async () => {
    if (!selectedFile) {
      setMessage('Please select a PDF, DOC, or DOCX resume first.')
      return
    }

    setSaving(true)
    setMessage('Uploading resume…')

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)

      const response = await fetch(
        `${apiBaseUrl}/api/candidate/application-drafts/${encodeURIComponent(
          requisitionId
        )}/resume`,
        {
          method: 'POST',
          headers,
          body: formData,
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to upload resume.')
      }

      setResume(data.resume)
      setSelectedFile(null)
      setMessage('Resume uploaded successfully.')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSaving(false)
    }
  }

  const saveCoverNote = async () => {
    setSaving(true)
    setMessage('Saving cover note…')

    try {
      const response = await fetch(
        `${apiBaseUrl}/api/candidate/application-drafts/${encodeURIComponent(
          requisitionId
        )}/cover-note`,
        {
          method: 'PUT',
          headers: { ...headers, 'Content-Type': 'application/json' },
          body: JSON.stringify({ cover_note: coverNote }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to save cover note.')
      }

      setResume(data.resume)
      setCoverNote(data.cover_note || '')
      setMessage('Cover note saved.')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSaving(false)
    }
  }

  const submitApplication = async () => {
    if (!resume) {
      setMessage('Please upload your resume before submitting.')
      return
    }

    setSubmitting(true)
    setMessage('Submitting application…')

    try {
      const response = await fetch(
        `${apiBaseUrl}/api/candidate/application-drafts/${encodeURIComponent(
          requisitionId
        )}/submit`,
        {
          method: 'POST',
          headers,
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to submit application.')
      }

      setConfirmation(data)
      setMessage('')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (confirmation) {
    return (
      <main className="careers-shell">
        <Navigation publicPage candidate={candidate} logout={logout} />
        <section className="detail-panel application-panel">
          <p className="eyebrow">Application submitted</p>
          <h1>Application submitted successfully</h1>
          <p>
            Your application has been received. Keep the application ID for
            future reference.
          </p>

          <dl className="detail-grid">
            <div>
              <dt>Application ID</dt>
              <dd>{confirmation.application_id}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{confirmation.status}</dd>
            </div>
          </dl>

          <div className="card-actions">
            <button className="primary" onClick={() => go('/candidate')}>
              Go to dashboard
            </button>
            <button className="secondary" onClick={() => go('/jobs')}>
              Browse jobs
            </button>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="careers-shell">
      <Navigation publicPage candidate={candidate} logout={logout} />

      <button
        className="back-link"
        onClick={() => go(`/apply/${requisitionId}/work-experience`)}
      >
        ← Work Experience
      </button>

      <section className="detail-panel application-panel">
        <p className="eyebrow">Application for {requisitionId}</p>
        <h1>Resume & Submit</h1>

        <ol className="progress" aria-label="Application progress">
          {['Bio-Data', 'Education', 'Work Experience', 'Resume & Submit'].map(
            (step, index) => (
              <li
                className={index === 3 ? 'active' : 'complete'}
                key={step}
              >
                <span>{index === 3 ? 4 : '✓'}</span>
                {step}
              </li>
            )
          )}
        </ol>

        {message && (
          <p className="message" aria-live="polite">
            {message}
          </p>
        )}

        <div className="section-heading">
          <h2>Upload Resume</h2>
        </div>

        <p>
          Upload your latest resume. Accepted formats: PDF, DOC, or DOCX.
          Maximum size: 5 MB.
        </p>

        {resume && (
          <div className="detail-panel">
            <strong>Current resume</strong>
            <p>{resume.original_filename}</p>
            <small>
              Uploaded:{' '}
              {resume.uploaded_at
                ? new Date(resume.uploaded_at).toLocaleString()
                : 'Available'}
            </small>
          </div>
        )}

        <label>
          Resume
          <input
            type="file"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={(event) =>
              setSelectedFile(event.target.files?.[0] || null)
            }
          />
        </label>

        <div className="card-actions">
          <button
            type="button"
            className="secondary"
            disabled={!selectedFile || saving}
            onClick={uploadResume}
          >
            {saving ? 'Uploading…' : 'Upload Resume'}
          </button>
        </div>

        <label>
          Cover Note
          <small>Optional. Maximum 500 words.</small>
          <textarea
            rows="7"
            value={coverNote}
            onChange={(event) => setCoverNote(event.target.value)}
            placeholder="Write a short note to the hiring team."
          />
        </label>

        <div className="card-actions">
          <button
            type="button"
            className="secondary"
            disabled={saving}
            onClick={saveCoverNote}
          >
            {saving ? 'Saving…' : 'Save Cover Note'}
          </button>
        </div>

        <section className="description">
          <h2>Final check</h2>
          <p>
            Make sure your Bio-Data, Education, Work Experience, resume, and
            cover note are correct before submitting. After submission, this
            application cannot be edited.
          </p>
        </section>

        <button
          type="button"
          className="primary"
          disabled={!resume || saving || submitting}
          onClick={submitApplication}
        >
          {submitting ? 'Submitting…' : 'Submit Application'}
        </button>
      </section>
    </main>
  )
}

function CandidateDashboard({ candidate, logout }) {
  return (
    <main className="careers-shell">
      <Navigation publicPage candidate={candidate} logout={logout} />
      <section className="detail-panel dashboard">
        <p className="eyebrow">Candidate dashboard</p>
        <h1>Welcome, {candidate.first_name}</h1>
        <p>
          Your candidate account is ready. Job applications will be
          available in the next feature step.
        </p>
        <dl className="detail-grid">
          <div>
            <dt>Email</dt>
            <dd>{candidate.email}</dd>
          </div>
          <div>
            <dt>Mobile Number</dt>
            <dd>{candidate.mobile_number}</dd>
          </div>
        </dl>
        <button className="primary" onClick={() => go('/jobs')}>
          Browse jobs
        </button>
      </section>
    </main>
  )
}

function Admin() {
  const [requisitions, setRequisitions] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [message, setMessage] = useState('Loading requisitions…')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch(`${apiBaseUrl}/api/admin/requisitions`)
      .then((response) =>
        response.ok ? response.json() : Promise.reject()
      )
      .then((data) => {
        setRequisitions(data)
        setMessage('')
      })
      .catch(() =>
        setMessage(
          'Unable to reach the backend. Start the FastAPI server on port 8000.'
        )
      )
  }, [])

  const request = async (path, options = {}) => {
    const response = await fetch(`${apiBaseUrl}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    })

    const body = await response.json()

    if (!response.ok) {
      throw new Error(body.detail || 'Something went wrong.')
    }

    return body
  }

  const submitForm = async (event) => {
    event.preventDefault()
    setSaving(true)

    try {
      const payload = {
        ...form,
        number_of_openings: Number(form.number_of_openings),
        maximum_salary_budget: Number(form.maximum_salary_budget),
      }

      const item = await request(
        editingId
          ? `/api/admin/requisitions/${editingId}`
          : '/api/admin/requisitions',
        {
          method: editingId ? 'PUT' : 'POST',
          body: JSON.stringify(payload),
        }
      )

      setRequisitions((current) =>
        editingId
          ? current.map((job) => (job.id === item.id ? item : job))
          : [item, ...current]
      )

      setMessage(
        editingId
          ? `${item.requisition_id} updated.`
          : `${item.requisition_id} saved as Draft.`
      )

      setForm(emptyForm)
      setEditingId(null)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSaving(false)
    }
  }

  const changeStatus = async (job, action) => {
    try {
      const item = await request(
        `/api/admin/requisitions/${job.id}/${action}`,
        { method: 'POST' }
      )

      setRequisitions((current) =>
        current.map((currentJob) =>
          currentJob.id === item.id ? item : currentJob
        )
      )

      setMessage(
        `${item.requisition_id} is now ${item.status}.`
      )
    } catch (error) {
      setMessage(error.message)
    }
  }

  const editJob = (job) => {
    setEditingId(job.id)
    setForm({
      ...emptyForm,
      ...job,
      maximum_salary_budget: String(job.maximum_salary_budget),
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <main className="admin-shell">
      <Navigation />

      <header>
        <p className="eyebrow">Administration</p>
        <h1>Job Requisition Management</h1>
        <p>Create, publish, edit, and close job openings.</p>
      </header>

      <section className="panel">
        <div className="section-heading">
          <h2>{editingId ? 'Edit requisition' : 'Create requisition'}</h2>
          {editingId && (
            <button
              className="secondary"
              onClick={() => {
                setForm(emptyForm)
                setEditingId(null)
              }}
            >
              Cancel edit
            </button>
          )}
        </div>

        <form onSubmit={submitForm}>
          <div className="form-grid">
            {fields.map(([name, label, type = 'text']) => (
              <label key={name}>
                {label}
                <input
                  required
                  min={
                    type === 'number'
                      ? name === 'number_of_openings'
                        ? 1
                        : 0
                      : undefined
                  }
                  type={type}
                  value={form[name]}
                  onChange={(e) =>
                    setForm({ ...form, [name]: e.target.value })
                  }
                />
              </label>
            ))}

            <label>
              Employment Type
              <select
                value={form.employment_type}
                onChange={(e) =>
                  setForm({
                    ...form,
                    employment_type: e.target.value,
                  })
                }
              >
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Contract</option>
                <option>Internship</option>
              </select>
            </label>
          </div>

          <label>
            Job Description
            <textarea
              required
              rows="5"
              value={form.job_description}
              onChange={(e) =>
                setForm({
                  ...form,
                  job_description: e.target.value,
                })
              }
            />
          </label>

          <button className="primary" disabled={saving}>
            {saving
              ? 'Saving…'
              : editingId
                ? 'Save changes'
                : 'Save as Draft'}
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="section-heading">
          <h2>All requisitions</h2>
          <span>{requisitions.length} total</span>
        </div>

        {message && (
          <p className="message" aria-live="polite">
            {message}
          </p>
        )}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Requisition</th>
                <th>Department</th>
                <th>Location</th>
                <th>Status</th>
                <th>Applications</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {requisitions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty">
                    No requisitions yet.
                  </td>
                </tr>
              ) : (
                requisitions.map((job) => (
                  <tr key={job.id}>
                    <td>
                      <strong>{job.job_title}</strong>
                      <small>
                        {job.requisition_id} · {job.employment_type}
                      </small>
                    </td>
                    <td>{job.department}</td>
                    <td>{job.location}</td>
                    <td>
                      <span
                        className={`badge ${job.status.toLowerCase()}`}
                      >
                        {job.status}
                      </span>
                    </td>
                    <td>{job.application_count}</td>
                    <td className="actions">
                      <button
                        className="secondary"
                        onClick={() => editJob(job)}
                      >
                        Edit
                      </button>

                      {job.status === 'Draft' && (
                        <button
                          className="primary compact"
                          onClick={() =>
                            changeStatus(job, 'publish')
                          }
                        >
                          Publish
                        </button>
                      )}

                      {job.status === 'Published' && (
                        <button
                          className="danger"
                          onClick={() =>
                            changeStatus(job, 'close')
                          }
                        >
                          Close
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}

export default function App() {
  const [path, setPath] = useState(window.location.pathname)

  const [session, setSessionState] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('candidateSession'))
    } catch {
      return null
    }
  })

  useEffect(() => {
    const update = () => setPath(window.location.pathname)

    window.addEventListener('popstate', update)

    return () => window.removeEventListener('popstate', update)
  }, [])

  useEffect(() => {
    if (!session?.access_token) return

    fetch(`${apiBaseUrl}/api/auth/me`, {
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    })
      .then((response) =>
        response.ok ? response.json() : Promise.reject()
      )
      .then((candidate) =>
        setSessionState((current) => ({
          ...current,
          candidate,
        }))
      )
      .catch(() => {
        sessionStorage.removeItem('candidateSession')
        setSessionState(null)
      })
  }, [session?.access_token])

  const setSession = (data) => {
    sessionStorage.setItem(
      'candidateSession',
      JSON.stringify(data)
    )
    setSessionState(data)
  }

  const logout = () => {
    sessionStorage.removeItem('candidateSession')
    setSessionState(null)
    go('/jobs')
  }

  const candidate = session?.candidate

  if (path.startsWith('/jobs/')) {
    return (
      <JobDetail
        requisitionId={decodeURIComponent(path.split('/')[2])}
        candidate={candidate}
        logout={logout}
      />
    )
  }

  if (
    path.startsWith('/apply/') &&
    path.endsWith('/education')
  ) {
    const parts = path.split('/')

    return candidate ? (
      <EducationApplication
        requisitionId={decodeURIComponent(parts[2])}
        candidate={candidate}
        token={session.access_token}
        logout={logout}
      />
    ) : (
      <AuthPage mode="login" setSession={setSession} />
    )
  }

  if (
    path.startsWith('/apply/') &&
    path.endsWith('/work-experience')
  ) {
    const parts = path.split('/')

    return candidate ? (
      <WorkExperienceApplication
        requisitionId={decodeURIComponent(parts[2])}
        candidate={candidate}
        token={session.access_token}
        logout={logout}
      />
    ) : (
      <AuthPage mode="login" setSession={setSession} />
    )
  }

  if (
    path.startsWith('/apply/') &&
    path.endsWith('/resume-submit')
  ) {
    const parts = path.split('/')

    return candidate ? (
      <ResumeSubmitApplication
        requisitionId={decodeURIComponent(parts[2])}
        candidate={candidate}
        token={session.access_token}
        logout={logout}
      />
    ) : (
      <AuthPage mode="login" setSession={setSession} />
    )
  }

  if (path.startsWith('/apply/')) {
    const parts = path.split('/')

    return candidate ? (
      <BioDataApplication
        requisitionId={decodeURIComponent(parts[2])}
        candidate={candidate}
        token={session.access_token}
        logout={logout}
      />
    ) : (
      <AuthPage mode="login" setSession={setSession} />
    )
  }

  if (path === '/jobs') {
    return <Careers candidate={candidate} logout={logout} />
  }

  if (path === '/auth/login') {
    return <AuthPage mode="login" setSession={setSession} />
  }

  if (path === '/auth/register') {
    return <AuthPage mode="register" setSession={setSession} />
  }

  if (path === '/candidate') {
    return candidate ? (
      <CandidateDashboard
        candidate={candidate}
        logout={logout}
      />
    ) : (
      <AuthPage mode="login" setSession={setSession} />
    )
  }

  return <Admin />
}
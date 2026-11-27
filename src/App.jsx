import { useEffect, useMemo, useState } from 'react'
import './App.css'

const ADMIN = {
  name: 'FindIt Admin',
  email: 'admin@findit.com',
  password: 'Admin@123',
  role: 'admin',
}

const SAMPLE_ITEMS = [
  {
    id: 1,
    name: 'Wireless Headphones',
    category: 'Electronics',
    location: 'College Library',
    type: 'Lost',
    date: '2026-11-12',
    icon: '🎧',
    description: 'Black wireless headphones.',
    ownerId: ADMIN.email,
    ownerName: ADMIN.name,
    status: 'Active',
  },
  {
    id: 2,
    name: 'Student ID Card',
    category: 'Documents',
    location: 'Main Block',
    type: 'Found',
    date: '2026-11-13',
    icon: '🪪',
    description: 'Student identity card.',
    ownerId: ADMIN.email,
    ownerName: ADMIN.name,
    status: 'Active',
  },
  {
    id: 3,
    name: 'Water Bottle',
    category: 'Accessories',
    location: 'Canteen',
    type: 'Lost',
    date: '2026-11-14',
    icon: '🧴',
    description: 'Blue water bottle.',
    ownerId: ADMIN.email,
    ownerName: ADMIN.name,
    status: 'Active',
  },
  {
    id: 4,
    name: 'Blue Backpack',
    category: 'Bags',
    location: 'Sports Ground',
    type: 'Found',
    date: '2026-11-14',
    icon: '🎒',
    description: 'Blue college backpack.',
    ownerId: ADMIN.email,
    ownerName: ADMIN.name,
    status: 'Active',
  },
]

const readStore = (key, fallback) => {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

function App() {
  // Users and predefined Admin account
  const [users, setUsers] = useState(() => {
    const savedUsers = readStore('findit-users', [])

    const adminExists = savedUsers.some(
      user => user.email === ADMIN.email
    )

    return adminExists ? savedUsers : [...savedUsers, ADMIN]
  })

  // Keep the login session after refreshing the page
  const [currentUser, setCurrentUser] = useState(() =>
    readStore('findit-session', null)
  )

  // Load saved reports and add ownership information to older reports
  const [items, setItems] = useState(() => {
    const savedItems = readStore('findit-items', SAMPLE_ITEMS)

    return savedItems.map(item => ({
      ...item,
      ownerId: item.ownerId || ADMIN.email,
      ownerName: item.ownerName || ADMIN.name,
      status: item.status || 'Active',
    }))
  })

  // Claim requests
  const [claims, setClaims] = useState(() =>
    readStore('findit-claims', [])
  )

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [page, setPage] = useState('home')

  // Authentication modal
  const [showAuth, setShowAuth] = useState(false)
  const [authMode, setAuthMode] = useState('login')
  const [showPassword, setShowPassword] = useState(false)

  const [authData, setAuthData] = useState({
    name: '',
    email: '',
    password: '',
  })

  // Report modal
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const [form, setForm] = useState({
    name: '',
    category: 'Electronics',
    type: 'Lost',
    location: '',
    date: new Date().toISOString().slice(0, 10),
    description: '',
  })

  // Selected claim
  const [selectedClaimId, setSelectedClaimId] = useState(null)

  // Save application data in LocalStorage
  useEffect(() => {
    localStorage.setItem('findit-users', JSON.stringify(users))
  }, [users])

  useEffect(() => {
    localStorage.setItem('findit-session', JSON.stringify(currentUser))
  }, [currentUser])

  useEffect(() => {
    localStorage.setItem('findit-items', JSON.stringify(items))
  }, [items])

  useEffect(() => {
    localStorage.setItem('findit-claims', JSON.stringify(claims))
  }, [claims])

  // User roles
  const isAdmin = currentUser?.role === 'admin'

  // Reports created by the logged-in user
  const myItems = items.filter(
    item => item.ownerId === currentUser?.email
  )

  // Claim requests sent by the logged-in user
  const myClaims = claims.filter(
    claim => claim.claimantEmail === currentUser?.email
  )

  // Claim requests received on the user's reports
  const receivedClaims = claims.filter(
    claim => myItems.some(item => item.id === claim.itemId)
  )

  // Get the selected claim
  const selectedClaim = claims.find(
    claim => claim.id === selectedClaimId
  )

  // Search and filter active reports
  const visibleItems = useMemo(() => {
    return items.filter(item => {
      const matchesSearch =
        `${item.name} ${item.location} ${item.category}`
          .toLowerCase()
          .includes(search.toLowerCase())

      const matchesFilter =
        filter === 'All' || item.type === filter

      const isActive = item.status !== 'Completed'

      return matchesSearch && matchesFilter && isActive
    })
  }, [items, search, filter])

  // Navigate between application pages
  const nav = target => {
    setPage(target)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  // Open the report form
  const openForm = (type = 'Lost') => {
    if (!currentUser) {
      setAuthMode('login')
      setShowAuth(true)
      return
    }

    setEditingId(null)

    setForm({
      name: '',
      category: 'Electronics',
      type,
      location: '',
      date: new Date().toISOString().slice(0, 10),
      description: '',
    })

    setShowForm(true)
  }

  // Edit an existing report
  const handleEdit = item => {
    setEditingId(item.id)

    setForm({
      name: item.name,
      category: item.category,
      type: item.type,
      location: item.location,
      date: item.date,
      description: item.description || '',
    })

    setShowForm(true)
  }

  // Add or update a report
  const handleSubmit = event => {
    event.preventDefault()

    if (!currentUser) {
      setShowAuth(true)
      return
    }

    if (editingId !== null) {
      setItems(oldItems =>
        oldItems.map(item =>
          item.id === editingId
            ? { ...item, ...form, id: editingId }
            : item
        )
      )

      alert('Report updated successfully!')
    } else {
      const newItem = {
        ...form,
        id: Date.now(),
        icon: '📦',
        ownerId: currentUser.email,
        ownerName: currentUser.name,
        status: 'Active',
        createdAt: new Date().toISOString(),
      }

      setItems(oldItems => [newItem, ...oldItems])

      alert('Your report has been published!')
    }

    setShowForm(false)
    setEditingId(null)
    setFilter('All')
    setSearch('')
  }

  // Delete a report
  const deleteItem = id => {
    const item = items.find(entry => entry.id === id)

    if (!item) return

    // Admin can delete any report.
    // Normal users can delete only their own reports.
    if (!isAdmin && item.ownerId !== currentUser?.email) {
      alert('You cannot delete another user’s report.')
      return
    }

    const confirmed = window.confirm(
      'Delete this report? Related claim requests will also be removed.'
    )

    if (!confirmed) return

    setItems(oldItems =>
      oldItems.filter(entry => entry.id !== id)
    )

    setClaims(oldClaims =>
      oldClaims.filter(claim => claim.itemId !== id)
    )
  }

  // Authentication form input
  const handleAuthChange = event => {
    setAuthData({
      ...authData,
      [event.target.name]: event.target.value,
    })
  }

  // Sign up
  const handleSignup = event => {
    event.preventDefault()

    const email = authData.email.trim().toLowerCase()

    if (!authData.name.trim()) {
      alert('Please enter your name.')
      return
    }

    if (authData.password.length < 6) {
      alert('Password must contain at least 6 characters.')
      return
    }

    const existingUser = users.find(
      user => user.email.toLowerCase() === email
    )

    if (existingUser) {
      alert('This email is already registered.')
      return
    }

    const newUser = {
      name: authData.name.trim(),
      email,
      password: authData.password,
      role: 'user',
    }

    setUsers(oldUsers => [...oldUsers, newUser])

    setCurrentUser({
      name: newUser.name,
      email: newUser.email,
      role: 'user',
    })

    setAuthData({
      name: '',
      email: '',
      password: '',
    })

    setShowAuth(false)

    alert('Account created successfully!')
  }

  // Login
  const handleLogin = event => {
    event.preventDefault()

    const email = authData.email.trim().toLowerCase()

    const user = users.find(
      entry =>
        entry.email.toLowerCase() === email &&
        entry.password === authData.password
    )

    if (!user) {
      alert('Incorrect email or password.')
      return
    }

    setCurrentUser({
      name: user.name,
      email: user.email,
      role: user.role || 'user',
    })

    setAuthData({
      name: '',
      email: '',
      password: '',
    })

    setShowAuth(false)

    alert(`Welcome, ${user.name}!`)
  }

  // Logout
  const handleLogout = () => {
    setCurrentUser(null)
    setPage('home')
    setSelectedClaimId(null)

    alert('Logged out successfully!')
  }

  // Send a claim request
  const requestClaim = item => {
    if (!currentUser) {
      setAuthMode('login')
      setShowAuth(true)
      return
    }

    if (item.ownerId === currentUser.email) {
      alert("You cannot claim your own report.")
      return
    }

    if (item.type !== 'Found') {
      alert('You can request a claim only on Found reports.')
      return
    }

    const alreadyRequested = claims.some(
      claim =>
        claim.itemId === item.id &&
        claim.claimantEmail === currentUser.email &&
        !['Rejected', 'Completed'].includes(claim.status)
    )

    if (alreadyRequested) {
      alert('You already have an active request for this item.')
      return
    }

    const newClaim = {
      id: Date.now(),
      itemId: item.id,
      itemName: item.name,

      reporterEmail: item.ownerId,
      reporterName: item.ownerName || 'Report owner',

      claimantEmail: currentUser.email,
      claimantName: currentUser.name,

      status: 'Pending',

      question: '',
      answer: '',

      meetingLocation: '',
      meetingTime: '',
      meetingConfirmed: false,

      reporterHandedOver: false,
      claimantReceived: false,

      createdAt: new Date().toISOString(),
    }

    setClaims(oldClaims => [newClaim, ...oldClaims])

    alert('Claim request sent to the reporter!')
  }

  // Update a claim
  const updateClaim = (id, updates) => {
    setClaims(oldClaims =>
      oldClaims.map(claim =>
        claim.id === id
          ? {
              ...claim,
              ...updates,
              updatedAt: new Date().toISOString(),
            }
          : claim
      )
    )
  }

  // Reporter asks a verification question
  const sendVerificationQuestion = (claim, question) => {
    if (!question.trim()) {
      alert('Please enter a verification question.')
      return
    }

    updateClaim(claim.id, {
      question: question.trim(),
      answer: '',
      status: 'Question Asked',
    })

    alert('Verification question sent!')
  }

  // Claimant answers verification question
  const answerVerification = (claim, answer) => {
    if (!answer.trim()) {
      alert('Please enter your answer.')
      return
    }

    updateClaim(claim.id, {
      answer: answer.trim(),
      status: 'Answered',
    })

    alert('Your answer has been sent!')
  }

  // Reporter accepts or rejects a claim
  const setClaimDecision = (claim, accepted) => {
    updateClaim(claim.id, {
      status: accepted ? 'Accepted' : 'Rejected',
    })

    alert(
      accepted
        ? 'Claim accepted! You can now arrange the handover.'
        : 'Claim request rejected.'
    )
  }

  // Reporter proposes a handover meeting
  const saveMeeting = (claim, location, time) => {
    if (!location.trim() || !time) {
      alert('Please enter both the meeting location and date/time.')
      return
    }

    updateClaim(claim.id, {
      meetingLocation: location.trim(),
      meetingTime: time,
      meetingConfirmed: false,
    })

    alert('Meeting proposal sent to the claimant!')
  }

  // Claimant confirms the meeting
  const confirmMeeting = claim => {
    updateClaim(claim.id, {
      meetingConfirmed: true,
    })

    alert('Meeting details confirmed!')
  }

  // Reporter confirms physical handover
  const markHandedOver = claim => {
    updateClaim(claim.id, {
      reporterHandedOver: true,
      status: 'Handover in progress',
    })

    alert('Handover marked. Waiting for claimant confirmation.')
  }

  // Claimant confirms receipt
  const confirmReceipt = claim => {
    updateClaim(claim.id, {
      claimantReceived: true,
      status: 'Completed',
    })

    setItems(oldItems =>
      oldItems.map(item =>
        item.id === claim.itemId
          ? { ...item, status: 'Completed' }
          : item
      )
    )

    alert('Item recovery completed successfully!')
  }

  // Claims visible to Admin
  const allClaims = isAdmin ? claims : receivedClaims

  return (
    <div className="app">

      {/* NAVIGATION */}
      <nav className="navbar">
        <button
          className="logo logo-button"
          onClick={() => nav('home')}
        >
          Find<span>It.</span>
        </button>

        <div className="nav-links">
          <button onClick={() => nav('home')}>Home</button>
          <button onClick={() => nav('browse')}>Browse Items</button>

          {currentUser && (
            <button onClick={() => nav('dashboard')}>
              Dashboard
            </button>
          )}

          {isAdmin && (
            <button onClick={() => nav('admin')}>
              Admin
            </button>
          )}
        </div>

        <div className="nav-user">
          {currentUser ? (
            <>
              <span className="welcome-user">
                Hi, {currentUser.name}
              </span>

              <button className="login-btn" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <button
              className="login-btn"
              onClick={() => {
                setAuthMode('login')
                setShowAuth(true)
              }}
            >
              Login / Sign Up
            </button>
          )}
        </div>
      </nav>

      {/* HOME PAGE */}
      {page === 'home' && (
        <main>
          <section className="hero" id="home">
            <div className="hero-content">
              <span className="tag">
                YOUR CAMPUS LOST & FOUND PLATFORM
              </span>

              <h1>
                Lost something?
                <br />
                Let's <span>find it.</span>
              </h1>

              <p>
                A smarter way to report lost belongings, find missing items
                and reconnect people with what matters.
              </p>

              <div className="hero-actions">
                <button
                  className="primary-btn"
                  onClick={() => nav('browse')}
                >
                  Explore Items →
                </button>

                <button
                  className="secondary-btn"
                  onClick={() => openForm('Lost')}
                >
                  Report an Item +
                </button>
              </div>
            </div>

            <div className="hero-art">
              <div className="art-circle">🔎</div>
              <div className="floating-card">
                🎒 &nbsp; Lost Backpack
              </div>
              <div className="floating-card second-card">
                🪪 &nbsp; Found ID Card
              </div>
            </div>
          </section>

          <section className="stats">
            <div>
              <h2>{items.length}+</h2>
              <p>Items Reported</p>
            </div>

            <div>
              <h2>
                {items.filter(item => item.type === 'Found').length}+
              </h2>
              <p>Found Items</p>
            </div>

            <div>
              <h2>
                {claims.filter(claim => claim.status === 'Completed').length}+
              </h2>
              <p>Items Recovered</p>
            </div>
          </section>

          <section className="cta">
            <h2>Found something? Help someone find it.</h2>
            <p>Your small action can make someone's day better.</p>

            <button
              className="primary-btn"
              onClick={() => openForm('Found')}
            >
              Report Found Item +
            </button>
          </section>
        </main>
      )}

      {/* BROWSE ITEMS PAGE */}
      {page === 'browse' && (
        <main className="items-section">
          <div className="section-heading">
            <span className="tag">EXPLORE CAMPUS REPORTS</span>
            <h2>Browse Items</h2>
            <p>
              Search lost and found reports. Sign in to report or request a claim.
            </p>
          </div>

          <input
            className="search-input"
            placeholder="Search by item name, category or location..."
            value={search}
            onChange={event => setSearch(event.target.value)}
          />

          <div className="filters">
            {['All', 'Lost', 'Found'].map(option => (
              <button
                key={option}
                className={
                  filter === option ? 'filter active' : 'filter'
                }
                onClick={() => setFilter(option)}
              >
                {option}
              </button>
            ))}
          </div>

          <div className="item-grid">
            {visibleItems.map(item => (
              <article className="item-card" key={item.id}>
                <div className="item-image">
                  {item.icon || '📦'}
                </div>

                <div className="item-details">
                  <span className={`status ${item.type.toLowerCase()}`}>
                    {item.type}
                  </span>

                  <h3>{item.name}</h3>
                  <p>📍 {item.location}</p>
                  <p>📅 {item.date}</p>
                  <p>{item.category}</p>

                  <p className="reported-by">
                    Reported by: {item.ownerName || 'Campus User'}
                  </p>

                  <button
                    className="view-btn"
                    onClick={() =>
                      alert(item.description || 'No description provided.')
                    }
                  >
                    View Details →
                  </button>

                  {item.type === 'Found' && (
                    <button
                      className="primary-btn small-btn"
                      onClick={() => requestClaim(item)}
                    >
                      Request to Claim
                    </button>
                  )}

                  {currentUser &&
                    (isAdmin || item.ownerId === currentUser.email) && (
                      <>
                        <button
                          className="view-btn"
                          onClick={() => handleEdit(item)}
                        >
                          Edit Report
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => deleteItem(item.id)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                </div>
              </article>
            ))}

            {visibleItems.length === 0 && (
              <p className="empty-message">
                No matching active reports found.
              </p>
            )}
          </div>
        </main>
      )}

      {/* USER DASHBOARD */}
      {page === 'dashboard' && currentUser && (
        <main className="dashboard-section">
          <div className="section-heading">
            <span className="tag">YOUR FINDIT ACCOUNT</span>
            <h2>My Dashboard</h2>
            <p>
              Manage your reports and follow your claim requests.
            </p>
          </div>

          <div className="dashboard-actions">
            <button
              className="primary-btn"
              onClick={() => openForm('Lost')}
            >
              Report Lost Item +
            </button>

            <button
              className="secondary-btn"
              onClick={() => openForm('Found')}
            >
              Report Found Item +
            </button>

            <button
              className="secondary-btn"
              onClick={() => nav('browse')}
            >
              Browse Items
            </button>
          </div>

          <h3 className="subheading">
            My Reports ({myItems.length})
          </h3>

          <div className="simple-list">
            {myItems.map(item => (
              <div className="simple-row" key={item.id}>
                <div>
                  <strong>{item.name}</strong>
                  <p>
                    {item.type} · {item.location} · {item.status || 'Active'}
                  </p>
                </div>

                <div className="row-actions">
                  <button
                    className="view-btn"
                    onClick={() => handleEdit(item)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => deleteItem(item.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}

            {myItems.length === 0 && (
              <p className="empty-message">
                You haven't published any reports yet.
              </p>
            )}
          </div>

          <h3 className="subheading">
            My Claim Requests ({myClaims.length})
          </h3>

          <ClaimList
            claims={myClaims}
            onSelect={claim => {
              setSelectedClaimId(claim.id)
              nav('claim-detail')
            }}
          />

          <h3 className="subheading">
            Requests on My Reports ({receivedClaims.length})
          </h3>

          <ClaimList
            claims={receivedClaims}
            onSelect={claim => {
              setSelectedClaimId(claim.id)
              nav('claim-detail')
            }}
          />
        </main>
      )}

      {/* CLAIM DETAILS AND WORKFLOW */}
      {page === 'claim-detail' && selectedClaim && currentUser && (
        <main className="dashboard-section">
          <button
            className="back-btn"
            onClick={() => nav(isAdmin ? 'admin' : 'dashboard')}
          >
            ← Back
          </button>

          <div className="section-heading">
            <span className="tag">CLAIM WORKFLOW</span>
            <h2>{selectedClaim.itemName}</h2>
            <p>
              Claim status: <strong>{selectedClaim.status}</strong>
            </p>
          </div>

          <div className="workflow-card">
            <p>
              <strong>Reporter:</strong> {selectedClaim.reporterName}
              {' '}({selectedClaim.reporterEmail})
            </p>

            <p>
              <strong>Claimant:</strong> {selectedClaim.claimantName}
              {' '}({selectedClaim.claimantEmail})
            </p>

            <p>
              <strong>Request date:</strong>{' '}
              {new Date(selectedClaim.createdAt).toLocaleString()}
            </p>

            {/* REPORTER ASKS VERIFICATION QUESTION */}
            {selectedClaim.status === 'Pending' &&
              (isAdmin || selectedClaim.reporterEmail === currentUser.email) && (
                <QuestionForm
                  onSend={question =>
                    sendVerificationQuestion(selectedClaim, question)
                  }
                />
              )}

            {/* DISPLAY QUESTION AND ANSWER */}
            {selectedClaim.question && (
              <div className="message-panel">
                <p>
                  <strong>Verification question from reporter:</strong>
                </p>

                <p>{selectedClaim.question}</p>

                {selectedClaim.answer && (
                  <p>
                    <strong>Claimant's answer:</strong>{' '}
                    {selectedClaim.answer}
                  </p>
                )}
              </div>
            )}

            {/* CLAIMANT ANSWERS */}
            {selectedClaim.status === 'Question Asked' &&
              selectedClaim.claimantEmail === currentUser.email && (
                <AnswerForm
                  onSend={answer =>
                    answerVerification(selectedClaim, answer)
                  }
                />
              )}

            {/* REPORTER ACCEPTS OR REJECTS */}
            {selectedClaim.status === 'Answered' &&
              (isAdmin || selectedClaim.reporterEmail === currentUser.email) && (
                <div className="button-line">
                  <button
                    className="primary-btn"
                    onClick={() => setClaimDecision(selectedClaim, true)}
                  >
                    Accept Claim
                  </button>

                  <button
                    className="danger-btn"
                    onClick={() => setClaimDecision(selectedClaim, false)}
                  >
                    Reject Claim
                  </button>
                </div>
              )}

            {/* REPORTER PROPOSES MEETING */}
            {selectedClaim.status === 'Accepted' &&
              (isAdmin || selectedClaim.reporterEmail === currentUser.email) && (
                <MeetingForm
                  onSave={(location, time) =>
                    saveMeeting(selectedClaim, location, time)
                  }
                />
              )}

            {/* MEETING INFORMATION */}
            {selectedClaim.meetingLocation && (
              <div className="message-panel">
                <p>
                  <strong>Meeting location:</strong>{' '}
                  {selectedClaim.meetingLocation}
                </p>

                <p>
                  <strong>Date and time:</strong>{' '}
                  {new Date(selectedClaim.meetingTime).toLocaleString()}
                </p>

                <p>
                  <strong>Confirmation:</strong>{' '}
                  {selectedClaim.meetingConfirmed
                    ? 'Confirmed'
                    : 'Waiting for claimant'}
                </p>
              </div>
            )}

            {/* CLAIMANT CONFIRMS MEETING */}
            {selectedClaim.meetingLocation &&
              !selectedClaim.meetingConfirmed &&
              selectedClaim.claimantEmail === currentUser.email && (
                <button
                  className="primary-btn"
                  onClick={() => confirmMeeting(selectedClaim)}
                >
                  Confirm Meeting
                </button>
              )}

            {/* REPORTER MARKS HANDOVER */}
            {selectedClaim.meetingConfirmed &&
              selectedClaim.status !== 'Completed' &&
              (isAdmin || selectedClaim.reporterEmail === currentUser.email) &&
              !selectedClaim.reporterHandedOver && (
                <button
                  className="primary-btn"
                  onClick={() => markHandedOver(selectedClaim)}
                >
                  Mark Item as Handed Over
                </button>
              )}

            {selectedClaim.reporterHandedOver && (
              <div className="message-panel">
                <p>
                  The reporter marked the item as handed over.
                </p>
              </div>
            )}

            {/* CLAIMANT CONFIRMS RECEIPT */}
            {selectedClaim.reporterHandedOver &&
              selectedClaim.claimantEmail === currentUser.email &&
              !selectedClaim.claimantReceived && (
                <button
                  className="primary-btn"
                  onClick={() => confirmReceipt(selectedClaim)}
                >
                  Confirm I Received the Item
                </button>
              )}

            {/* COMPLETION */}
            {selectedClaim.status === 'Completed' && (
              <p className="success-text">
                ✓ Item handover completed successfully.
              </p>
            )}

            {/* REJECTION */}
            {selectedClaim.status === 'Rejected' && (
              <p className="danger-text">
                This claim request was rejected. You can browse other reports.
              </p>
            )}
          </div>
        </main>
      )}

      {/* ADMIN DASHBOARD */}
      {page === 'admin' && isAdmin && (
        <main className="dashboard-section">
          <div className="section-heading">
            <span className="tag">ADMIN CONTROL PANEL</span>
            <h2>Admin Dashboard</h2>
            <p>
              Monitor reports, users and claim progress.
            </p>
          </div>

          <div className="admin-stats">
            <div>
              <strong>{items.length}</strong>
              <span>Reports</span>
            </div>

            <div>
              <strong>
                {users.filter(user => user.role !== 'admin').length}
              </strong>
              <span>Users</span>
            </div>

            <div>
              <strong>{claims.length}</strong>
              <span>Claims</span>
            </div>

            <div>
              <strong>
                {claims.filter(claim => claim.status === 'Completed').length}
              </strong>
              <span>Completed</span>
            </div>
          </div>

          <h3 className="subheading">All Reports</h3>

          <div className="simple-list">
            {items.map(item => (
              <div className="simple-row" key={item.id}>
                <div>
                  <strong>{item.name}</strong>
                  <p>
                    {item.type} · {item.ownerName} · {item.status || 'Active'}
                  </p>
                </div>

                <button
                  className="delete-btn"
                  onClick={() => deleteItem(item.id)}
                >
                  Remove Report
                </button>
              </div>
            ))}

            {items.length === 0 && (
              <p className="empty-message">No reports available.</p>
            )}
          </div>

          <h3 className="subheading">All Claim Requests</h3>

          <ClaimList
            claims={allClaims}
            onSelect={claim => {
              setSelectedClaimId(claim.id)
              nav('claim-detail')
            }}
          />

          <h3 className="subheading">Registered Users</h3>

          <div className="simple-list">
            {users
              .filter(user => user.role !== 'admin')
              .map(user => (
                <div className="simple-row" key={user.email}>
                  <div>
                    <strong>{user.name}</strong>
                    <p>{user.email}</p>
                  </div>

                  <button
                    className="delete-btn"
                    onClick={() => {
                      const confirmed = window.confirm(
                        `Delete ${user.name}'s account?`
                      )

                      if (!confirmed) return

                      setUsers(oldUsers =>
                        oldUsers.filter(
                          entry => entry.email !== user.email
                        )
                      )

                      setItems(oldItems =>
                        oldItems.filter(
                          item => item.ownerId !== user.email
                        )
                      )

                      setClaims(oldClaims =>
                        oldClaims.filter(
                          claim =>
                            claim.claimantEmail !== user.email &&
                            claim.reporterEmail !== user.email
                        )
                      )
                    }}
                  >
                    Delete User
                  </button>
                </div>
              ))}

            {users.filter(user => user.role !== 'admin').length === 0 && (
              <p className="empty-message">No registered users yet.</p>
            )}
          </div>
        </main>
      )}

      {/* REPORT MODAL */}
      {showForm && (
        <div
          className="modal-overlay"
          onClick={() => {
            setShowForm(false)
            setEditingId(null)
          }}
        >
          <div
            className="report-modal"
            onClick={event => event.stopPropagation()}
          >
            <button
              className="close-modal"
              onClick={() => {
                setShowForm(false)
                setEditingId(null)
              }}
            >
              ×
            </button>

            <span className="tag">FINDIT REPORT</span>

            <h2>
              {editingId !== null ? 'Edit Item' : 'Report an Item'}
            </h2>

            <p className="modal-subtitle">
              Provide the details of the lost or found item.
            </p>

            <form onSubmit={handleSubmit}>
              <label>Item Name *</label>
              <input
                name="name"
                value={form.name}
                onChange={event =>
                  setForm({ ...form, name: event.target.value })
                }
                placeholder="Enter item name"
                required
              />

              <label>Report Type *</label>
              <select
                name="type"
                value={form.type}
                onChange={event =>
                  setForm({ ...form, type: event.target.value })
                }
              >
                <option value="Lost">I lost an item</option>
                <option value="Found">I found an item</option>
              </select>

              <label>Category *</label>
              <select
                name="category"
                value={form.category}
                onChange={event =>
                  setForm({ ...form, category: event.target.value })
                }
              >
                <option>Electronics</option>
                <option>Documents</option>
                <option>Bags</option>
                <option>Accessories</option>
                <option>Clothing</option>
                <option>Other</option>
              </select>

              <label>Location *</label>
              <input
                name="location"
                value={form.location}
                onChange={event =>
                  setForm({ ...form, location: event.target.value })
                }
                placeholder="Where was it lost or found?"
                required
              />

              <label>Date *</label>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={event =>
                  setForm({ ...form, date: event.target.value })
                }
                required
              />

              <label>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={event =>
                  setForm({ ...form, description: event.target.value })
                }
                placeholder="Describe the item..."
                rows="3"
              />

              <button className="submit-report" type="submit">
                {editingId !== null
                  ? 'Update Report →'
                  : 'Submit Report →'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* LOGIN AND SIGNUP MODAL */}
      {showAuth && (
        <div
          className="modal-overlay"
          onClick={() => setShowAuth(false)}
        >
          <div
            className="modal"
            onClick={event => event.stopPropagation()}
          >
            <button
              className="close-modal"
              onClick={() => setShowAuth(false)}
            >
              ×
            </button>

            <h2>Welcome to FindIt</h2>
            <p>Login or create your account</p>

            <div className="auth-buttons">
              <button
                className={authMode === 'login' ? 'auth-active' : ''}
                onClick={() => setAuthMode('login')}
              >
                Login
              </button>

              <button
                className={authMode === 'signup' ? 'auth-active' : ''}
                onClick={() => setAuthMode('signup')}
              >
                Sign Up
              </button>
            </div>

            <form
              className="auth-form"
              onSubmit={authMode === 'login' ? handleLogin : handleSignup}
            >
              {authMode === 'signup' && (
                <>
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={authData.name}
                    onChange={handleAuthChange}
                    placeholder="Enter your full name"
                    required
                  />
                </>
              )}

              <label>Email</label>
              <input
                type="email"
                name="email"
                value={authData.email}
                onChange={handleAuthChange}
                placeholder="Enter your email"
                required
              />

              <label>Password</label>

              <div className="password-container">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={authData.password}
                  onChange={handleAuthChange}
                  placeholder="Enter your password"
                  minLength="6"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(value => !value)}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>

              <button className="submit-report" type="submit">
                {authMode === 'login' ? 'Login' : 'Create Account'}
              </button>
            </form>

            <p className="admin-hint">
              Demo Admin login:
              <br />
              Email: admin@findit.com
              <br />
              Password: Admin@123
            </p>
          </div>
        </div>
      )}

      {/* FOOTER */}
      {page === 'home' && (
        <footer>
          <button
            className="logo logo-button footer-logo"
            onClick={() => nav('home')}
          >
            Find<span>It.</span>
          </button>

          <p>Making lost and found simpler, smarter and faster.</p>
          <p>© 2026 FindIt. All rights reserved.</p>
        </footer>
      )}
    </div>
  )
}

// Reusable claim request list
function ClaimList({ claims, onSelect }) {
  if (!claims.length) {
    return (
      <p className="empty-message">
        No claim requests yet.
      </p>
    )
  }

  return (
    <div className="simple-list">
      {claims.map(claim => (
        <div className="simple-row" key={claim.id}>
          <div>
            <strong>{claim.itemName}</strong>
            <p>
              {claim.claimantName} · Status: {claim.status}
            </p>
          </div>

          <button
            className="view-btn"
            onClick={() => onSelect(claim)}
          >
            Open Request →
          </button>
        </div>
      ))}
    </div>
  )
}

// Reporter verification question form
function QuestionForm({ onSend }) {
  const [question, setQuestion] = useState('')

  return (
    <div className="form-panel">
      <h3>Ask a verification question</h3>

      <p>
        Ask for a private detail that was not included in the public report.
      </p>

      <textarea
        rows="3"
        value={question}
        onChange={event => setQuestion(event.target.value)}
        placeholder="Example: Describe a unique mark on the item."
      />

      <button
        className="primary-btn"
        onClick={() => onSend(question)}
      >
        Send Question
      </button>
    </div>
  )
}

// Claimant answer form
function AnswerForm({ onSend }) {
  const [answer, setAnswer] = useState('')

  return (
    <div className="form-panel">
      <h3>Answer the verification question</h3>

      <textarea
        rows="3"
        value={answer}
        onChange={event => setAnswer(event.target.value)}
        placeholder="Enter details that help verify ownership."
      />

      <button
        className="primary-btn"
        onClick={() => onSend(answer)}
      >
        Submit Answer
      </button>
    </div>
  )
}

// Reporter meeting arrangement form
function MeetingForm({ onSave }) {
  const [location, setLocation] = useState('')
  const [time, setTime] = useState('')

  return (
    <div className="form-panel">
      <h3>Arrange item handover</h3>

      <p>
        Choose a safe, public campus location and a date/time.
      </p>

      <label>Meeting location</label>
      <input
        value={location}
        onChange={event => setLocation(event.target.value)}
        placeholder="e.g. College library reception"
      />

      <label>Date and time</label>
      <input
        type="datetime-local"
        value={time}
        onChange={event => setTime(event.target.value)}
      />

      <button
        className="primary-btn"
        onClick={() => onSave(location, time)}
      >
        Propose Meeting
      </button>
    </div>
  )
}

export default App
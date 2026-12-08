import { useContext, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext.jsx'
import './LoginPage.css'

function LoginPage() {
  const { login } = useContext(AuthContext)
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function validateForm() {
    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      return 'Email address is required.'
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return 'Please enter a valid email address.'
    }

    if (!password) {
      return 'Password is required.'
    }

    if (password.length < 6) {
      return 'Password must be at least 6 characters long.'
    }

    return ''
  }

  function handleSubmit(event) {
    event.preventDefault()

    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    setError('')

    // TODO (Task 2): Replace this temporary development mock login with a real
    // POST /api/v1/auth/login API call and store the returned JWT and user profile.
    const emailPrefix = email.trim().split('@')[0]
    const displayName = emailPrefix.charAt(0).toUpperCase() + emailPrefix.slice(1)

    login(
      {
        id: 'temp-customer-1',
        name: displayName,
        email: email.trim(),
      },
      'temp-dev-token-customer',
      'customer'
    )

    navigate('/my-parcels')
  }

  // TEMPORARY DEVELOPMENT-ONLY HELPER (Task 1): Remove in Task 2 when real login API is ready.
  function handleTemporaryRoleLogin(testRole) {
    setError('')

    if (testRole === 'agent') {
      login(
        {
          id: 'temp-agent-1',
          name: 'Riya Sharma (Agent)',
          email: 'agent@swiftparcel.test',
        },
        'temp-dev-token-agent',
        'agent'
      )
      navigate('/agent')
      return
    }

    login(
      {
        id: 'temp-customer-1',
        name: 'Aarav Patel',
        email: 'customer@swiftparcel.test',
      },
      'temp-dev-token-customer',
      'customer'
    )
    navigate('/my-parcels')
  }

  return (
    <section className="page-section auth-section">
      <div className="form-card">
        <h1>Login to SwiftParcel</h1>
        <p className="page-subtitle">
          Sign in to book new parcels and track your deliveries.
        </p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full">
            Login
          </button>
        </form>

        {/* TEMPORARY DEVELOPMENT-ONLY CONTROLS: Remove in Task 2 */}
        <div className="dev-auth-box">
          <p className="dev-auth-title">
            Temporary Development Login (Task 1 Only)
          </p>
          <p className="dev-auth-note">
            Mock controls for testing protected routes before Task 2 JWT API integration.
          </p>
          <div className="dev-auth-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleTemporaryRoleLogin('customer')}
            >
              Test as Customer
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleTemporaryRoleLogin('agent')}
            >
              Test as Agent
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default LoginPage

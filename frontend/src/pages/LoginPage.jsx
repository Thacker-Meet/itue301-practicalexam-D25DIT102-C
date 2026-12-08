import { useContext, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext.jsx'
import api from '../services/api.js'
import './LoginPage.css'

function LoginPage() {
  const { login } = useContext(AuthContext)
  const navigate = useNavigate()

  const [isRegisterMode, setIsRegisterMode] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  function validateForm() {
    if (isRegisterMode && !name.trim()) {
      return 'Full name is required.'
    }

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

    if (isRegisterMode && password.length < 6) {
      return 'Password must be at least 6 characters long.'
    }

    if (isRegisterMode) {
      const trimmedPhone = phone.trim()
      if (!trimmedPhone) {
        return 'Phone number is required.'
      }
      if (!/^[0-9+\-\s]{7,15}$/.test(trimmedPhone)) {
        return 'Please enter a valid phone number.'
      }
    }

    return ''
  }

  function handleModeToggle() {
    setIsRegisterMode((prev) => !prev)
    setError('')
    setSuccessMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      setSuccessMessage('')
      return
    }

    setLoading(true)
    setError('')
    setSuccessMessage('')

    try {
      if (isRegisterMode) {
        const response = await api.post('/auth/register', {
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone.trim(),
        })

        const { token, customer } = response.data || {}
        if (token && customer) {
          const userRole = customer.role || 'customer'
          login(customer, token, userRole)
          navigate(userRole === 'agent' ? '/agent' : '/my-parcels')
          return
        }

        setIsRegisterMode(false)
        setPassword('')
        setSuccessMessage('Registration successful! Please log in.')
        return
      }

      const response = await api.post('/auth/login', {
        email: email.trim(),
        password,
      })

      const { token, customer } = response.data || {}
      if (!token || !customer) {
        setError('Unexpected response from server. Please try again.')
        return
      }

      const userRole = customer.role
      login(customer, token, userRole)
      navigate(userRole === 'agent' ? '/agent' : '/my-parcels')
    } catch (err) {
      const serverMessage = err.response?.data?.message
      setError(
        serverMessage ||
          (isRegisterMode
            ? 'Registration failed. Please check your details and try again.'
            : 'Login failed. Please check your credentials and try again.')
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="page-section auth-section">
      <div className="form-card">
        <h1>
          {isRegisterMode
            ? 'Create a SwiftParcel Account'
            : 'Login to SwiftParcel'}
        </h1>
        <p className="page-subtitle">
          {isRegisterMode
            ? 'Register as a customer to book and track your parcels.'
            : 'Sign in to book new parcels and track your deliveries.'}
        </p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="alert alert-success" role="status">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {isRegisterMode && (
            <div className="form-group">
              <label htmlFor="register-name">Full Name</label>
              <input
                id="register-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Patel"
                autoComplete="name"
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="customer@example.com"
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
              autoComplete={
                isRegisterMode ? 'new-password' : 'current-password'
              }
            />
          </div>

          {isRegisterMode && (
            <div className="form-group">
              <label htmlFor="register-phone">Phone Number</label>
              <input
                id="register-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                autoComplete="tel"
              />
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={loading}
          >
            {loading
              ? isRegisterMode
                ? 'Creating account...'
                : 'Logging in...'
              : isRegisterMode
                ? 'Register'
                : 'Login'}
          </button>
        </form>

        <div className="auth-toggle">
          <span>
            {isRegisterMode
              ? 'Already have an account?'
              : 'New to SwiftParcel?'}
          </span>
          <button
            type="button"
            className="btn-link"
            onClick={handleModeToggle}
            disabled={loading}
          >
            {isRegisterMode ? 'Login here' : 'Create an account'}
          </button>
        </div>
      </div>
    </section>
  )
}

export default LoginPage

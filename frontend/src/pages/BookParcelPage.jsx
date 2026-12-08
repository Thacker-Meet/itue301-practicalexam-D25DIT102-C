import { useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext.jsx'
import api from '../services/api.js'
import './BookParcelPage.css'

function BookParcelPage() {
  const { token, logout } = useContext(AuthContext)
  const navigate = useNavigate()

  const [hubs, setHubs] = useState([])
  const [loadingHubs, setLoadingHubs] = useState(true)
  const [originHubId, setOriginHubId] = useState('')
  const [destinationCity, setDestinationCity] = useState('')
  const [weightKg, setWeightKg] = useState('')
  const [serviceType, setServiceType] = useState('standard')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [bookedParcel, setBookedParcel] = useState(null)

  useEffect(() => {
    let isMounted = true

    async function fetchHubs() {
      setLoadingHubs(true)

      try {
        const response = await api.get('/hubs', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (isMounted) {
          setHubs(response.data?.hubs || [])
        }
      } catch (err) {
        if (err.response?.status === 401) {
          logout()
          navigate('/', { replace: true })
          return
        }

        if (isMounted) {
          setError(
            err.response?.data?.message ||
              'Unable to load courier hubs. Please try again.'
          )
        }
      } finally {
        if (isMounted) {
          setLoadingHubs(false)
        }
      }
    }

    fetchHubs()

    return () => {
      isMounted = false
    }
  }, [token, logout, navigate])

  const operationalHubs = hubs.filter(
    (hub) =>
      hub.isOperational !== false &&
      hub.isActive !== false &&
      (!hub.status ||
        hub.status === 'operational' ||
        hub.status === 'active')
  )

  // Derived directly during render from form states (no extra state or useEffect)
  const parsedWeight = Number(weightKg)
  const hasValidWeight =
    weightKg.trim() !== '' &&
    !Number.isNaN(parsedWeight) &&
    parsedWeight >= 0.1 &&
    parsedWeight <= 30

  const estimate = hasValidWeight
    ? Math.round(
        (50 + 20 * parsedWeight) * (serviceType === 'express' ? 1.5 : 1)
      )
    : null

  function validateBookingForm() {
    if (!originHubId) {
      return 'Please select an operational origin hub.'
    }

    const selectedHub = operationalHubs.find((hub) => hub._id === originHubId)
    if (!selectedHub) {
      return 'Selected origin hub is not operational.'
    }

    if (!destinationCity.trim()) {
      return 'Please enter a destination city.'
    }

    if (weightKg.trim() === '' || Number.isNaN(parsedWeight)) {
      return 'Please enter a numeric parcel weight.'
    }

    if (parsedWeight < 0.1 || parsedWeight > 30) {
      return 'Weight must be between 0.1 kg and 30 kg.'
    }

    if (serviceType !== 'standard' && serviceType !== 'express') {
      return 'Service type must be either standard or express.'
    }

    return ''
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const validationError = validateBookingForm()
    if (validationError) {
      setError(validationError)
      setBookedParcel(null)
      return
    }

    setSubmitting(true)
    setError('')
    setBookedParcel(null)

    try {
      const response = await api.post(
        '/parcels',
        {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: Number(weightKg),
          serviceType,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const createdParcel = response.data?.parcel
      if (!createdParcel) {
        setError('Unexpected response from server. Please try again.')
        return
      }

      setBookedParcel(createdParcel)
      setOriginHubId('')
      setDestinationCity('')
      setWeightKg('')
      setServiceType('standard')
    } catch (err) {
      if (err.response?.status === 401) {
        logout()
        navigate('/', { replace: true })
        return
      }

      setError(
        err.response?.data?.message ||
          'Unable to book parcel. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="page-section">
      <div className="form-card booking-card">
        <h1>Book a Parcel</h1>
        <p className="page-subtitle">
          Enter shipment details below to calculate your rate and book a parcel.
        </p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {bookedParcel && (
          <div className="alert alert-success" role="status">
            <p className="booking-success-title">Parcel booked successfully!</p>
            <p>
              <strong>Tracking ID:</strong> {bookedParcel.trackingId}
            </p>
            <p>
              <strong>Charge:</strong> ₹{bookedParcel.charge}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="origin-hub">Origin Hub</label>
            <select
              id="origin-hub"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={loadingHubs || submitting}
            >
              <option value="">
                {loadingHubs
                  ? 'Loading operational hubs...'
                  : operationalHubs.length === 0
                    ? 'No operational hubs available'
                    : '-- Select Origin Hub --'}
              </option>
              {operationalHubs.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name}
                  {hub.city ? ` (${hub.city})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destination-city">Destination City</label>
            <input
              id="destination-city"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Ahmedabad"
              disabled={submitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="parcel-weight">Weight (kg)</label>
            <input
              id="parcel-weight"
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder="0.1 to 30 kg"
              disabled={submitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="service-type">Service Type</label>
            <select
              id="service-type"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
              disabled={submitting}
            >
              <option value="standard">standard</option>
              <option value="express">express</option>
            </select>
          </div>

          <div className="estimate-box">
            {estimate !== null ? (
              <p className="estimate-value">Estimated charge: ₹{estimate}</p>
            ) : (
              <p className="estimate-placeholder">
                Estimated charge: Enter a weight between 0.1 and 30 kg
              </p>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting || loadingHubs}
          >
            {submitting ? 'Booking parcel...' : 'Submit Booking'}
          </button>
        </form>
      </div>
    </section>
  )
}

export default BookParcelPage

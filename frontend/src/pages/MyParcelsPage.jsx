import { useContext, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import ParcelCard from '../components/ParcelCard.jsx'
import { AuthContext } from '../context/AuthContext.jsx'
import api from '../services/api.js'
import './MyParcelsPage.css'

const STATUS_FILTER_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
]

function MyParcelsPage() {
  const { token, logout } = useContext(AuthContext)
  const location = useLocation()
  const navigate = useNavigate()
  const bookedParcel = location.state?.bookedParcel || null

  const [parcels, setParcels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  useEffect(() => {
    let isMounted = true

    async function fetchMyParcels() {
      setLoading(true)
      setError('')

      try {
        const response = await api.get('/parcels/my', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (isMounted) {
          setParcels(response.data?.parcels || [])
        }
      } catch (err) {
        if (err.response?.status === 401) {
          logout()
          navigate('/', { replace: true })
          return
        }

        if (isMounted) {
          if (err.response?.status === 403) {
            setError(
              'My Parcels is for customer accounts only. Use Agent Panel for agent operations.'
            )
          } else {
            setError('Unable to load your parcels. Please try again.')
          }
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchMyParcels()

    return () => {
      isMounted = false
    }
  }, [token, logout, navigate])

  async function handleCancel(trackingId) {
    const targetParcel = parcels.find(
      (parcel) => parcel.trackingId === trackingId
    )
    if (!targetParcel || !targetParcel._id) {
      setError('Unable to cancel parcel. Parcel record not found.')
      return
    }

    setError('')

    try {
      const response = await api.patch(
        `/parcels/${targetParcel._id}/cancel`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const updatedParcel = response.data?.parcel
      if (updatedParcel) {
        setParcels((prev) =>
          prev.map((parcel) =>
            parcel._id === updatedParcel._id ? updatedParcel : parcel
          )
        )
      }
    } catch (err) {
      if (err.response?.status === 401) {
        logout()
        navigate('/', { replace: true })
        return
      }

      setError(
        err.response?.data?.message ||
          'Unable to cancel parcel. Please try again.'
      )
    }
  }

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter)

  return (
    <section className="page-section">
      <div className="page-header parcels-header">
        <div>
          <h1>My Parcels</h1>
          <p className="page-subtitle">
            Track your booked shipments or cancel pending bookings.
          </p>
        </div>

        <div className="filter-control">
          <label htmlFor="status-filter">Filter by status:</label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_FILTER_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && (
        <div className="alert alert-info" role="status">
          Loading your parcels...
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {bookedParcel && (
        <div className="alert alert-success" role="status">
          <strong>Parcel booked successfully!</strong> Tracking ID:{' '}
          {bookedParcel.trackingId} &middot; Charge: ₹{bookedParcel.charge}
        </div>
      )}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="empty-state">
          <p>No parcels found.</p>
        </div>
      )}

      {!loading && filteredParcels.length > 0 && (
        <div className="parcels-grid">
          {filteredParcels.map((parcel, index) => (
            <ParcelCard
              key={parcel.trackingId}
              parcelNumber={index + 1}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  )
}

export default MyParcelsPage

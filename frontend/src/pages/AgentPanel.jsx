import { useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext.jsx'
import api from '../services/api.js'
import './AgentPanel.css'

const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered']

const STATUS_CLASS_MAP = {
  booked: 'status-blue',
  'in-transit': 'status-orange',
  'out-for-delivery': 'status-purple',
  delivered: 'status-green',
  cancelled: 'status-grey',
}

const STATUS_FILTER_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
]

function getNextStatus(currentStatus) {
  const index = STATUS_FLOW.indexOf(currentStatus)
  if (index === -1 || index >= STATUS_FLOW.length - 1) {
    return null
  }
  return STATUS_FLOW[index + 1]
}

function AgentPanel() {
  const { customer, token, logout } = useContext(AuthContext)
  const navigate = useNavigate()

  const [parcels, setParcels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [updatingId, setUpdatingId] = useState('')

  useEffect(() => {
    let isMounted = true

    async function fetchAllParcels() {
      setLoading(true)
      setError('')

      try {
        const response = await api.get('/parcels', {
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
          setError(
            err.response?.data?.message ||
              'Unable to load parcels. Please try again.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchAllParcels()

    return () => {
      isMounted = false
    }
  }, [token, logout, navigate])

  async function handleAdvanceStatus(parcelId, nextStatus) {
    setUpdatingId(parcelId)
    setError('')

    try {
      const response = await api.patch(
        `/parcels/${parcelId}/status`,
        { status: nextStatus },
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
            parcel._id === updatedParcel._id
              ? {
                  ...parcel,
                  status: updatedParcel.status,
                  updatedAt: updatedParcel.updatedAt,
                }
              : parcel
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
          'Unable to update parcel status. Please try again.'
      )
    } finally {
      setUpdatingId('')
    }
  }

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter)

  return (
    <section className="page-section">
      <div className="page-header agent-header">
        <div>
          <h1>Agent Panel</h1>
          <p className="page-subtitle">
            Welcome, {customer?.name || 'Courier Agent'}. Manage parcel dispatch
            and advance delivery statuses.
          </p>
        </div>

        <div className="agent-filter-control">
          <label htmlFor="agent-status-filter">Filter by status:</label>
          <select
            id="agent-status-filter"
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
          Loading parcels...
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="agent-empty-state">
          <p>No parcels found.</p>
        </div>
      )}

      {!loading && filteredParcels.length > 0 && (
        <div className="agent-parcels-grid">
          {filteredParcels.map((parcel, index) => {
            const nextStatus = getNextStatus(parcel.status)
            const badgeClass =
              STATUS_CLASS_MAP[parcel.status] || 'status-grey'
            const isUpdating = updatingId === parcel._id

            return (
              <article key={parcel._id} className="agent-parcel-card">
                <div className="agent-parcel-header">
                  <h3 className="agent-parcel-number">Parcel #{index + 1}</h3>
                  <span className={`agent-status-badge ${badgeClass}`}>
                    {parcel.status}
                  </span>
                </div>

                <div className="agent-parcel-body">
                  <div className="agent-parcel-row">
                    <span className="agent-label">Customer</span>
                    <span className="agent-value">
                      {parcel.customerId?.name || 'Customer'}
                    </span>
                  </div>
                  <div className="agent-parcel-row">
                    <span className="agent-label">Origin Hub</span>
                    <span className="agent-value">
                      {parcel.originHubId?.name || 'Hub'}
                    </span>
                  </div>
                  <div className="agent-parcel-row">
                    <span className="agent-label">Destination</span>
                    <span className="agent-value">
                      {parcel.destinationCity}
                    </span>
                  </div>
                  <div className="agent-parcel-row">
                    <span className="agent-label">Weight</span>
                    <span className="agent-value">{parcel.weightKg} kg</span>
                  </div>
                  <div className="agent-parcel-row">
                    <span className="agent-label">Service</span>
                    <span className="agent-service-value">
                      <span className="agent-value">{parcel.serviceType}</span>
                      {parcel.serviceType === 'express' && (
                        <span className="agent-express-tag">EXPRESS</span>
                      )}
                    </span>
                  </div>
                  <div className="agent-parcel-row agent-parcel-row-last">
                    <span className="agent-label">Charge</span>
                    <span className="agent-charge">₹{parcel.charge}</span>
                  </div>
                </div>

                {nextStatus && (
                  <div className="agent-parcel-footer">
                    <button
                      type="button"
                      className="btn btn-primary btn-full"
                      disabled={isUpdating}
                      onClick={() =>
                        handleAdvanceStatus(parcel._id, nextStatus)
                      }
                    >
                      {isUpdating
                        ? 'Updating status...'
                        : `Mark as ${nextStatus}`}
                    </button>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default AgentPanel

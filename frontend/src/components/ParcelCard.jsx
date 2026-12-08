import './ParcelCard.css'

const STATUS_CLASS_MAP = {
  booked: 'status-blue',
  'in-transit': 'status-orange',
  'out-for-delivery': 'status-purple',
  delivered: 'status-green',
  cancelled: 'status-grey',
}

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeColorClass = STATUS_CLASS_MAP[status] || 'status-grey'

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <h3 className="parcel-tracking-id">{trackingId}</h3>
        <span className={`status-badge ${badgeColorClass}`}>{status}</span>
      </div>

      <div className="parcel-card-body">
        <p>
          <strong>Destination:</strong> {destinationCity}
        </p>
        <p>
          <strong>Weight:</strong> {weightKg} kg
        </p>
        <p className="parcel-service-row">
          <strong>Service:</strong> {serviceType}
          {serviceType === 'express' && (
            <span className="express-tag">EXPRESS</span>
          )}
        </p>
        <p>
          <strong>Charge:</strong> ₹{charge}
        </p>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-footer">
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  )
}

export default ParcelCard

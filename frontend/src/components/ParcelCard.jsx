import './ParcelCard.css'

const STATUS_CLASS_MAP = {
  booked: 'status-blue',
  'in-transit': 'status-orange',
  'out-for-delivery': 'status-purple',
  delivered: 'status-green',
  cancelled: 'status-grey',
}

function ParcelCard({
  parcelNumber,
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
        <h3 className="parcel-tracking-id">
          {parcelNumber ? `Parcel #${parcelNumber}` : 'Parcel'}
        </h3>
        <span className={`status-badge ${badgeColorClass}`}>{status}</span>
      </div>

      <div className="parcel-card-body">
        <div className="parcel-row">
          <span className="parcel-label">Destination</span>
          <span className="parcel-value">{destinationCity}</span>
        </div>
        <div className="parcel-row">
          <span className="parcel-label">Weight</span>
          <span className="parcel-value">{weightKg} kg</span>
        </div>
        <div className="parcel-row">
          <span className="parcel-label">Service</span>
          <span className="parcel-service-value">
            <span className="parcel-value">{serviceType}</span>
            {serviceType === 'express' && (
              <span className="express-tag">EXPRESS</span>
            )}
          </span>
        </div>
        <div className="parcel-row parcel-row-last">
          <span className="parcel-label">Charge</span>
          <span className="parcel-charge">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-footer">
          <button
            type="button"
            className="btn btn-danger btn-full"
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

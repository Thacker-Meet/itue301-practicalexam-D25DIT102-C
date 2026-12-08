import { useState } from 'react'
import './BookParcelPage.css'

// TEMPORARY DEVELOPMENT DATA (Task 1): Replace with GET /api/v1/hubs API in Task 2
const TEMP_SAMPLE_HUBS = [
  { id: 'hub-amd', name: 'Ahmedabad Central Hub' },
  { id: 'hub-bom', name: 'Mumbai Western Hub' },
  { id: 'hub-del', name: 'Delhi NCR Hub' },
]

function BookParcelPage() {
  const [originHub, setOriginHub] = useState('')
  const [destinationCity, setDestinationCity] = useState('')
  const [weightKg, setWeightKg] = useState('')
  const [serviceType, setServiceType] = useState('standard')
  const [error, setError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')

  // Derived directly during render from form states (no extra state or useEffect)
  const parsedWeight = Number(weightKg)
  const hasValidWeight =
    weightKg.trim() !== '' &&
    !Number.isNaN(parsedWeight) &&
    parsedWeight >= 0.1 &&
    parsedWeight <= 30

  const baseCharge = hasValidWeight ? 50 + 20 * parsedWeight : 0
  const estimatedCharge = hasValidWeight
    ? Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge)
    : null

  function validateBookingForm() {
    if (!originHub) {
      return 'Please select an origin hub.'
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

  function handleSubmit(event) {
    event.preventDefault()

    const validationError = validateBookingForm()
    if (validationError) {
      setError(validationError)
      setStatusMessage('')
      return
    }

    setError('')
    setStatusMessage(
      'Form validation passed. Backend parcel booking integration (POST /api/v1/parcels) is pending for Task 2, so this parcel has not been saved yet.'
    )
  }

  return (
    <section className="page-section">
      <div className="form-card booking-card">
        <h1>Book a Parcel</h1>
        <p className="page-subtitle">
          Enter shipment details below to calculate your rate and prepare a booking.
        </p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {statusMessage && (
          <div className="alert alert-info" role="status">
            {statusMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="origin-hub">Origin Hub</label>
            <select
              id="origin-hub"
              value={originHub}
              onChange={(e) => setOriginHub(e.target.value)}
            >
              <option value="">-- Select Origin Hub --</option>
              {TEMP_SAMPLE_HUBS.map((hub) => (
                <option key={hub.id} value={hub.name}>
                  {hub.name}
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
              placeholder="e.g. Bengaluru"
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
            />
          </div>

          <div className="form-group">
            <label htmlFor="service-type">Service Type</label>
            <select
              id="service-type"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            >
              <option value="standard">standard</option>
              <option value="express">express</option>
            </select>
          </div>

          <div className="estimate-box">
            {estimatedCharge !== null ? (
              <p className="estimate-value">
                Estimated charge: ₹{estimatedCharge}
              </p>
            ) : (
              <p className="estimate-placeholder">
                Estimated charge: Enter a weight between 0.1 and 30 kg
              </p>
            )}
          </div>

          <button type="submit" className="btn btn-primary btn-full">
            Submit Booking
          </button>
        </form>
      </div>
    </section>
  )
}

export default BookParcelPage

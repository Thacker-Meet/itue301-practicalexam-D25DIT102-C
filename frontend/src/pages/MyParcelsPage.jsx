import { useState } from 'react'
import ParcelCard from '../components/ParcelCard.jsx'
import './MyParcelsPage.css'

// TEMPORARY DEVELOPMENT DATA (Task 1): Remove in Task 2 and replace with real API responses.
const TEMP_SAMPLE_PARCELS = [
  {
    trackingId: 'SP-2026-1001',
    destinationCity: 'Mumbai',
    weightKg: 2,
    serviceType: 'express',
    status: 'booked',
    charge: 135,
  },
  {
    trackingId: 'SP-2026-1002',
    destinationCity: 'Bengaluru',
    weightKg: 5,
    serviceType: 'standard',
    status: 'in-transit',
    charge: 150,
  },
  {
    trackingId: 'SP-2026-1003',
    destinationCity: 'Delhi',
    weightKg: 3.5,
    serviceType: 'express',
    status: 'out-for-delivery',
    charge: 180,
  },
  {
    trackingId: 'SP-2026-1004',
    destinationCity: 'Pune',
    weightKg: 1.5,
    serviceType: 'standard',
    status: 'delivered',
    charge: 80,
  },
  {
    trackingId: 'SP-2026-1005',
    destinationCity: 'Jaipur',
    weightKg: 4,
    serviceType: 'standard',
    status: 'cancelled',
    charge: 130,
  },
]

function MyParcelsPage() {
  // Temporary sample parcels state for Task 1 UI demonstration
  const [parcels, setParcels] = useState(TEMP_SAMPLE_PARCELS)

  function handleCancel(trackingId) {
    setParcels((prevParcels) =>
      prevParcels.map((parcel) =>
        parcel.trackingId === trackingId && parcel.status === 'booked'
          ? { ...parcel, status: 'cancelled' }
          : parcel
      )
    )
  }

  return (
    <section className="page-section">
      <div className="page-header">
        <h1>My Parcels</h1>
        <p className="page-subtitle">
          Track your booked shipments or cancel pending bookings.
        </p>
      </div>

      <div className="parcels-grid">
        {parcels.map((parcel) => (
          <ParcelCard
            key={parcel.trackingId}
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
    </section>
  )
}

export default MyParcelsPage

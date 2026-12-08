import parcelEvents from '../events/parcelEvents.js'

parcelEvents.on('parcel-booked', async (payload) => {
  try {
    const { trackingId, destinationCity, customerEmail } = payload || {}

    console.log(
      `[${new Date().toISOString()}] [NOTIFY] start - ${trackingId}`
    )

    await new Promise((resolve) => setTimeout(resolve, 2000))

    console.log(
      `[${new Date().toISOString()}] [NOTIFY] done - ${trackingId} (${destinationCity}, ${customerEmail})`
    )
  } catch (error) {
    console.error(
      `[${new Date().toISOString()}] [NOTIFY] error - ${error.message}`
    )
  }
})

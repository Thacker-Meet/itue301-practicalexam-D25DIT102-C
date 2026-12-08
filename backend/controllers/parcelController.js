import parcelEvents from '../events/parcelEvents.js'
import Customer from '../models/Customer.js'
import Hub from '../models/Hub.js'
import Parcel from '../models/Parcel.js'

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered']

function generateTrackingId() {
  const randomDigits = Math.floor(1000 + Math.random() * 9000)
  return `SP-${Date.now()}-${randomDigits}`
}

export async function bookParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body

    const hub = await Hub.findById(originHubId.trim())
    if (!hub || !hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Selected origin hub does not exist or is not operational',
      })
    }

    let charge = 50 + 20 * weightKg
    if (serviceType === 'express') {
      charge = charge * 1.5
    }
    charge = Math.round(charge)

    let savedParcel = null
    let attempts = 0

    while (!savedParcel && attempts < 3) {
      attempts += 1
      try {
        savedParcel = await Parcel.create({
          trackingId: generateTrackingId(),
          customerId: req.user.id,
          originHubId: hub._id,
          destinationCity: destinationCity.trim(),
          weightKg,
          serviceType,
          charge,
          status: 'booked',
        })
      } catch (err) {
        if (err.code === 11000 && err.keyPattern?.trackingId && attempts < 3) {
          continue
        }
        throw err
      }
    }

    const customer = await Customer.findById(req.user.id).select('email')

    parcelEvents.emit('parcel-booked', {
      trackingId: savedParcel.trackingId,
      destinationCity: savedParcel.destinationCity,
      customerEmail: customer?.email || '',
    })

    return res.status(201).json({
      success: true,
      message: 'Parcel booked successfully',
      parcel: savedParcel,
    })
  } catch (error) {
    return next(error)
  }
}

export async function getAllParcels(req, res, next) {
  try {
    const parcels = await Parcel.find()
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city')
      .populate('customerId', 'name email')

    return res.status(200).json({
      success: true,
      parcels,
    })
  } catch (error) {
    return next(error)
  }
}

export async function getMyParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({
      customerId: req.user.id,
    })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city')

    return res.status(200).json({
      success: true,
      parcels,
    })
  } catch (error) {
    return next(error)
  }
}

export async function cancelParcel(req, res, next) {
  try {
    const parcel = await Parcel.findById(req.params.id)
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      })
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access forbidden',
      })
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only booked parcels can be cancelled',
      })
    }

    const updatedParcel = await Parcel.findOneAndUpdate(
      {
        _id: req.params.id,
        customerId: req.user.id,
        status: 'booked',
      },
      { $set: { status: 'cancelled' } },
      { returnDocument: 'after' }
    )

    if (!updatedParcel) {
      return res.status(409).json({
        success: false,
        message: 'Parcel status was updated concurrently',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Parcel cancelled successfully',
      parcel: updatedParcel,
    })
  } catch (error) {
    return next(error)
  }
}

export async function updateParcelStatus(req, res, next) {
  try {
    const parcel = await Parcel.findById(req.params.id)
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      })
    }

    const currentIndex = FLOW.indexOf(parcel.status)
    const nextIndex = FLOW.indexOf(req.body?.status)

    if (
      currentIndex === -1 ||
      nextIndex === -1 ||
      nextIndex !== currentIndex + 1
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid parcel status transition',
      })
    }

    const updatedParcel = await Parcel.findOneAndUpdate(
      {
        _id: req.params.id,
        status: parcel.status,
      },
      { $set: { status: req.body.status } },
      { returnDocument: 'after' }
    )

    if (!updatedParcel) {
      return res.status(409).json({
        success: false,
        message: 'Parcel status was updated concurrently',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Parcel status updated successfully',
      parcel: updatedParcel,
    })
  } catch (error) {
    return next(error)
  }
}

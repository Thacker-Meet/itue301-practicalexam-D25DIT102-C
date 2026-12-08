import mongoose from 'mongoose'

export default function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body || {}

  if (
    typeof originHubId !== 'string' ||
    !originHubId.trim() ||
    !mongoose.Types.ObjectId.isValid(originHubId.trim())
  ) {
    return res.status(400).json({
      success: false,
      message: 'Valid originHubId is required',
    })
  }

  if (typeof destinationCity !== 'string' || !destinationCity.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Destination city must be a non-empty string',
    })
  }

  if (typeof weightKg !== 'number' || !Number.isFinite(weightKg)) {
    return res.status(400).json({
      success: false,
      message: 'Weight must be a finite number',
    })
  }

  if (weightKg < 0.1 || weightKg > 30) {
    return res.status(400).json({
      success: false,
      message: 'Weight must be between 0.1 and 30 kg',
    })
  }

  if (serviceType !== 'standard' && serviceType !== 'express') {
    return res.status(400).json({
      success: false,
      message: 'Service type must be standard or express',
    })
  }

  next()
}

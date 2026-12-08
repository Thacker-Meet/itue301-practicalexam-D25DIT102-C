import Hub from '../models/Hub.js'

export async function getAllHubs(req, res, next) {
  try {
    const hubs = await Hub.find().sort({ name: 1 })
    return res.status(200).json({
      success: true,
      hubs,
    })
  } catch (error) {
    return next(error)
  }
}

export async function toggleHubStatus(req, res, next) {
  try {
    const hub = await Hub.findById(req.params.id)
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found',
      })
    }

    hub.isOperational = !hub.isOperational
    const updatedHub = await hub.save()

    return res.status(200).json({
      success: true,
      message: 'Hub updated successfully',
      hub: updatedHub,
    })
  } catch (error) {
    return next(error)
  }
}

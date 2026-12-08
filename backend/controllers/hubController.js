import cache from '../config/cache.js'
import Hub from '../models/Hub.js'

const HUBS_CACHE_KEY = 'hubs:all'

export async function getAllHubs(req, res, next) {
  try {
    const cachedHubs = cache.get(HUBS_CACHE_KEY)
    if (cachedHubs !== undefined) {
      res.setHeader('X-Cache', 'HIT')
      return res.status(200).json({
        success: true,
        hubs: cachedHubs,
      })
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean()
    cache.set(HUBS_CACHE_KEY, hubs, 60)
    res.setHeader('X-Cache', 'MISS')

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

    cache.del(HUBS_CACHE_KEY)

    return res.status(200).json({
      success: true,
      message: 'Hub updated successfully',
      hub: updatedHub,
    })
  } catch (error) {
    return next(error)
  }
}
